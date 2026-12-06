import { NextRequest, NextResponse } from 'next/server';
import { lookup } from 'dns/promises';
import net from 'net';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BYTES = 2 * 1024 * 1024;
const MAX_REDIRECTS = 5;
const UA = 'Mozilla/5.0 (compatible; OwnBrowser/1.0)';

function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return (
      a === 0 || a === 10 || a === 127 || a >= 224 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    );
  }
  const v = ip.toLowerCase();
  return v === '::1' || v === '::' || v.startsWith('fc') || v.startsWith('fd') || v.startsWith('fe80') || v.startsWith('::ffff:');
}

// Only public http(s) hosts are allowed so the server cannot be used to reach internal services.
async function assertPublic(raw: string): Promise<URL> {
  let u: URL;
  try { u = new URL(raw); } catch { throw new Error('Invalid URL'); }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new Error('Only http and https URLs are supported');
  if (u.username || u.password) throw new Error('URLs with credentials are not allowed');
  if (u.port && !['80', '443', '8080', '8443'].includes(u.port)) throw new Error('Port not allowed');
  const host = u.hostname.replace(/^\[|\]$/g, '');
  if (net.isIP(host)) {
    if (isPrivateIp(host)) throw new Error('Private addresses are blocked');
    return u;
  }
  const addrs = await lookup(host, { all: true });
  if (!addrs.length || addrs.some((a) => isPrivateIp(a.address))) throw new Error('Private addresses are blocked');
  return u;
}

async function readLimited(res: Response): Promise<{ buf: Uint8Array; truncated: boolean }> {
  if (!res.body) return { buf: new Uint8Array(0), truncated: false };
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  let truncated = false;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > MAX_BYTES) {
      chunks.push(value.slice(0, value.length - (total - MAX_BYTES)));
      truncated = true;
      await reader.cancel();
      break;
    }
    chunks.push(value);
  }
  const buf = new Uint8Array(Math.min(total, MAX_BYTES));
  let off = 0;
  for (const c of chunks) { buf.set(c, off); off += c.length; }
  return { buf, truncated };
}

export async function GET(req: NextRequest) {
  const target = req.nextUrl.searchParams.get('url') || '';
  const t0 = Date.now();
  const requestHeaders: Record<string, string> = {
    'user-agent': UA,
    accept: 'text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.5',
    'accept-language': 'en-US,en;q=0.9,hi;q=0.8',
  };
  try {
    let current = (await assertPublic(target)).href;
    const redirects: { url: string; status: number; location: string }[] = [];
    let res: Response | null = null;

    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      res = await fetch(current, {
        headers: requestHeaders,
        redirect: 'manual',
        signal: AbortSignal.timeout(8000),
      });
      if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
        const loc = new URL(res.headers.get('location') as string, current).href;
        redirects.push({ url: current, status: res.status, location: loc });
        if (hop === MAX_REDIRECTS) throw new Error('Too many redirects');
        current = (await assertPublic(loc)).href;
        continue;
      }
      break;
    }
    if (!res) throw new Error('No response');

    const headers: Record<string, string> = {};
    res.headers.forEach((v, k) => { headers[k] = v; });
    const setCookies: string[] = (res.headers as unknown as { getSetCookie?: () => string[] }).getSetCookie?.() ?? [];
    const contentType = res.headers.get('content-type') || '';
    const isText = /text\/html|application\/xhtml|text\/plain/i.test(contentType) || !contentType;

    let html = '';
    let bytes = 0;
    let truncated = false;
    let note: string | undefined;
    if (isText) {
      const { buf, truncated: tr } = await readLimited(res);
      bytes = buf.length;
      truncated = tr;
      const cs = /charset=([^;]+)/i.exec(contentType)?.[1]?.trim().toLowerCase() || 'utf-8';
      let dec: TextDecoder;
      try { dec = new TextDecoder(cs); } catch { dec = new TextDecoder('utf-8'); }
      html = dec.decode(buf);
      if (/text\/plain/i.test(contentType)) {
        html = '<pre>' + html.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</pre>';
      }
    } else {
      note = 'This engine only renders HTML and plain text. Content type: ' + contentType;
      await res.body?.cancel();
    }

    return NextResponse.json({
      finalUrl: current,
      status: res.status,
      statusText: res.statusText,
      headers,
      requestHeaders,
      setCookies,
      redirects,
      contentType,
      bytes,
      ms: Date.now() - t0,
      truncated,
      html,
      note,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Fetch failed';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
