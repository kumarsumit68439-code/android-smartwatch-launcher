import { NextRequest, NextResponse } from "next/server";
import { lookup } from "dns/promises";
import net from "net";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 2 * 1024 * 1024;
const MAX_REDIRECTS = 5;

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";

function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number);
    return (
      a === 0 || a === 10 || a === 127 || a >= 224 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    );
  }
  const v = ip.toLowerCase();
  return v === "::1" || v === "::" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80") || v.startsWith("::ffff:");
}

async function assertPublic(raw: string): Promise<URL> {
  let u: URL;
  try { u = new URL(raw); } catch { throw new Error("Invalid URL"); }
  if (u.protocol !== "http:" && u.protocol !== "https:") throw new Error("Only http and https URLs are supported");
  if (u.username || u.password) throw new Error("URLs with credentials are not allowed");
  if (u.port && !["80", "443", "8080", "8443"].includes(u.port)) throw new Error("Port not allowed");
  const host = u.hostname.replace(/^\[|\]$/g, "");
  if (net.isIP(host)) {
    if (isPrivateIp(host)) throw new Error("Private addresses are blocked");
    return u;
  }
  const addrs = await lookup(host, { all: true });
  if (!addrs.length || addrs.some((a) => isPrivateIp(a.address))) throw new Error("Private addresses are blocked");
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

function esc(s: string) {
  return s.replace(/&/g, "&" + "amp;").replace(/</g, "&" + "lt;").replace(/>/g, "&" + "gt;").replace(/"/g, "&" + "quot;");
}

function homeHtml() {
  return `<!DOCTYPE html><html><head><title>Own Browser</title></head><body>
<style>
body{font-family:system-ui,sans-serif;margin:0;background:#f8f9fa;color:#202124}
.wrap{max-width:720px;margin:48px auto;padding:24px}
h1{font-size:32px;font-weight:600;margin:0 0 8px}
.sub{color:#5f6368;margin-bottom:24px}
.card{background:#fff;border:1px solid #dadce0;border-radius:12px;padding:16px;margin-bottom:12px}
a{color:#1a0dab}
.grid a{display:block;padding:10px 0;border-bottom:1px solid #eee;text-decoration:none}
.grid a:last-child{border-bottom:0}
.hint{font-size:13px;color:#80868b;margin-top:20px;line-height:1.5}
</style>
<div class="wrap">
<h1>Own Browser</h1>
<p class="sub">All links open inside this browser on your website — no system new tab.</p>
<div class="card grid">
<a href="https://example.com">example.com</a>
<a href="https://info.cern.ch">info.cern.ch</a>
<a href="https://en.wikipedia.org/wiki/Web_browser">Wikipedia — Web browser</a>
<a href="https://en.wikipedia.org/wiki/YouTube">Wikipedia — YouTube</a>
<a href="https://news.ycombinator.com">Hacker News</a>
<a href="https://www.bbc.com/news">BBC News</a>
<a href="own://search?q=JavaScript">Search: JavaScript</a>
<a href="own://search?q=YouTube">Search: YouTube</a>
</div>
<p class="hint">Type any https URL in the address bar. Search uses live Wikipedia OpenSearch. Pages are fetched and parsed by our engine (scripts are not executed).</p>
</div></body></html>`;
}

async function searchHtml(q: string) {
  const query = q.trim() || "web";
  let results: { title: string; url: string; desc: string }[] = [];
  try {
    const api =
      "https://en.wikipedia.org/w/api.php?action=opensearch&limit=12&namespace=0&format=json&origin=*&search=" +
      encodeURIComponent(query);
    const r = await fetch(api, {
      headers: { "User-Agent": UA, Accept: "application/json" },
      signal: AbortSignal.timeout(10000),
    });
    if (r.ok) {
      const data = await r.json();
      const titles: string[] = data[1] || [];
      const descs: string[] = data[2] || [];
      const urls: string[] = data[3] || [];
      results = titles.map((title, i) => ({
        title,
        url: urls[i] || "https://en.wikipedia.org/wiki/" + encodeURIComponent(title),
        desc: descs[i] || "",
      }));
    }
  } catch { /* ignore */ }

  const lower = query.toLowerCase();
  const shortcuts: { title: string; url: string; desc: string }[] = [];
  if (lower.includes("youtube") || lower === "yt") {
    shortcuts.push({ title: "YouTube (in-app)", url: "https://www.youtube.com", desc: "Opens inside this browser" });
    shortcuts.push({ title: "YouTube on Wikipedia", url: "https://en.wikipedia.org/wiki/YouTube", desc: "Article" });
  }
  if (lower.includes("google")) {
    shortcuts.push({ title: "Google Search page", url: "https://www.google.com/search?q=" + encodeURIComponent(query), desc: "Fetched HTML shell" });
  }

  const all = [...shortcuts, ...results];
  const items = all
    .map(
      (r) =>
        `<div class="hit"><a href="${esc(r.url)}"><strong>${esc(r.title)}</strong></a>` +
        `<div class="u">${esc(r.url)}</div>` +
        (r.desc ? `<div class="d">${esc(r.desc)}</div>` : "") +
        `</div>`
    )
    .join("");

  return `<!DOCTYPE html><html><head><title>Search: ${esc(query)}</title></head><body>
<style>
body{font-family:system-ui,sans-serif;margin:0;background:#fff;color:#202124}
.bar{padding:16px 24px;border-bottom:1px solid #eee;background:#f8f9fa}
.hit{padding:14px 24px;border-bottom:1px solid #f0f0f0;max-width:720px}
a{color:#1a0dab;font-size:18px;text-decoration:none}
.u{color:#006621;font-size:13px;margin:2px 0}
.d{color:#4d5156;font-size:14px;line-height:1.4}
h1{font-size:18px;margin:0}
</style>
<div class="bar"><h1>Results for “${esc(query)}”</h1>
<p style="margin:6px 0 0;color:#5f6368;font-size:13px">Click any result — opens inside this browser (same tab)</p></div>
${items || "<p style=\"padding:24px\">No results.</p>"}
</body></html>`;
}

function jsonPage(html: string, finalUrl: string, t0: number, extra?: Partial<Record<string, unknown>>) {
  return NextResponse.json({
    finalUrl,
    status: 200,
    statusText: "OK",
    headers: { "content-type": "text/html; charset=utf-8" },
    requestHeaders: { "user-agent": UA },
    setCookies: [],
    redirects: [],
    contentType: "text/html",
    bytes: html.length,
    ms: Date.now() - t0,
    truncated: false,
    html,
    ...extra,
  });
}

export async function GET(req: NextRequest) {
  const target = req.nextUrl.searchParams.get("url") || "";
  const t0 = Date.now();

  if (!target || target === "about:blank" || target === "own://newtab" || target === "own://home") {
    return jsonPage(homeHtml(), "own://newtab", t0);
  }
  if (target.startsWith("own://search")) {
    let q = "";
    try {
      q = new URL(target.replace("own://", "https://x/")).searchParams.get("q") || "";
    } catch {
      q = target.includes("q=") ? target.slice(target.indexOf("q=") + 2) : "";
    }
    return jsonPage(await searchHtml(decodeURIComponent(q)), "own://search?q=" + encodeURIComponent(q), t0);
  }

  try {
    const u = new URL(target);
    if (u.hostname.includes("duckduckgo.com")) {
      const q = u.searchParams.get("q") || u.searchParams.get("query") || "";
      return jsonPage(await searchHtml(q), "own://search?q=" + encodeURIComponent(q), t0);
    }
  } catch { /* continue */ }

  // YouTube in-app (no system new tab)
  try {
    const yu = new URL(target);
    const host = yu.hostname.replace(/^www\./, "");
    if (host === "youtube.com" || host === "youtu.be" || host.endsWith(".youtube.com")) {
      const vid = yu.searchParams.get("v") || (host === "youtu.be" ? yu.pathname.slice(1).split("/")[0] : "");
      const q = yu.searchParams.get("search_query") || "";
      if (q) {
        return jsonPage(await searchHtml(q + " YouTube"), "own://search?q=" + encodeURIComponent(q), t0);
      }
      let title = "YouTube";
      let author = "";
      if (vid) {
        try {
          const oe = await fetch(
            "https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=" + vid + "&format=json",
            { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(8000) }
          );
          if (oe.ok) {
            const j = await oe.json();
            title = j.title || title;
            author = j.author_name || "";
          }
        } catch { /* ignore */ }
      }
      const html =
        "<!DOCTYPE html><html><head><title>" + esc(title) + "</title></head><body>" +
        "<style>body{font-family:system-ui;margin:24px;max-width:720px}a{color:#1a0dab}.box{padding:12px;border:1px solid #ddd;border-radius:12px;margin:12px 0}</style>" +
        "<h1>" + esc(title) + "</h1>" +
        (author ? "<p>" + esc(author) + "</p>" : "") +
        (vid
          ? "<div class=\"box\"><p>Video ID: " + esc(vid) + "</p>" +
            "<p><a href=\"https://en.wikipedia.org/wiki/YouTube\">YouTube on Wikipedia</a></p>" +
            "<p><a href=\"own://search?q=" + encodeURIComponent(title) + "\">Search related</a></p></div>"
          : "<div class=\"box\"><p>YouTube app is JavaScript-based. Use these in-app links:</p>" +
            "<p><a href=\"own://search?q=YouTube\">Search YouTube</a></p>" +
            "<p><a href=\"https://en.wikipedia.org/wiki/YouTube\">Wikipedia: YouTube</a></p>" +
            "<p><a href=\"own://newtab\">Home</a></p></div>") +
        "</body></html>";
      return jsonPage(html, target, t0);
    }
  } catch { /* continue */ }

  const requestHeaders: Record<string, string> = {
    "user-agent": UA,
    accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
    "accept-language": "en-US,en;q=0.9,hi;q=0.8",
    "cache-control": "no-cache",
    "upgrade-insecure-requests": "1",
    "sec-fetch-dest": "document",
    "sec-fetch-mode": "navigate",
    "sec-fetch-site": "none",
    "sec-fetch-user": "?1",
  };

  try {
    let current = (await assertPublic(target)).href;
    const redirects: { url: string; status: number; location: string }[] = [];
    let res: Response | null = null;

    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      res = await fetch(current, {
        headers: requestHeaders,
        redirect: "manual",
        signal: AbortSignal.timeout(15000),
      });
      if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
        const loc = new URL(res.headers.get("location") as string, current).href;
        redirects.push({ url: current, status: res.status, location: loc });
        if (hop === MAX_REDIRECTS) throw new Error("Too many redirects");
        current = (await assertPublic(loc)).href;
        continue;
      }
      break;
    }
    if (!res) throw new Error("No response");

    const headers: Record<string, string> = {};
    res.headers.forEach((v, k) => { headers[k] = v; });
    const setCookies: string[] =
      (res.headers as unknown as { getSetCookie?: () => string[] }).getSetCookie?.() ?? [];
    const contentType = res.headers.get("content-type") || "";
    const isText =
      /text\/html|application\/xhtml|text\/plain|application\/xml|text\/xml/i.test(contentType) || !contentType;

    let html = "";
    let bytes = 0;
    let truncated = false;
    let note: string | undefined;
    if (isText) {
      const { buf, truncated: tr } = await readLimited(res);
      bytes = buf.length;
      truncated = tr;
      const cs = /charset=([^;]+)/i.exec(contentType)?.[1]?.trim().toLowerCase() || "utf-8";
      let dec: TextDecoder;
      try { dec = new TextDecoder(cs); } catch { dec = new TextDecoder("utf-8"); }
      html = dec.decode(buf);
      if (/text\/plain/i.test(contentType)) {
        html = "<pre>" + html.replace(/&/g, "&").replace(/</g, "<") + "</pre>";
      }
    } else {
      note = "This engine only renders HTML and plain text. Content type: " + contentType;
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
    const msg = e instanceof Error ? e.message : "Fetch failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
