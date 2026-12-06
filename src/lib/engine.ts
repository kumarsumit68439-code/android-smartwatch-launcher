// Own mini browser engine: HTML tokenizer + tree builder + helpers.
// It never uses DOMParser, iframes or any browser page loader.

export type VNode = { tag: string; attrs: Record<string, string>; children: VNode[]; text?: string };
export type ParseStats = { nodes: number; scripts: number; styles: number; truncated: boolean };

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style']);
const STRUCT = new Set(['ul', 'ol', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'select', 'html', 'head', 'dl']);
const BLOCK_CLOSES_P = ['div', 'ul', 'ol', 'table', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'pre', 'blockquote', 'hr', 'form', 'section', 'article', 'header', 'footer', 'nav', 'aside', 'p'];
const AUTO_CLOSE: Record<string, string[]> = { li: ['li'], dt: ['dt', 'dd'], dd: ['dt', 'dd'], tr: ['tr', 'td', 'th'], td: ['td', 'th'], th: ['td', 'th'], option: ['option'] };
for (const b of BLOCK_CLOSES_P) AUTO_CLOSE[b] = ['p'];
const MAX_NODES = 25000;

const NAMED: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', copy: '\u00a9', reg: '\u00ae', hellip: '\u2026',
  mdash: '\u2014', ndash: '\u2013', laquo: '\u00ab', raquo: '\u00bb', rsquo: '\u2019', lsquo: '\u2018', rdquo: '\u201d',
  ldquo: '\u201c', bull: '\u2022', middot: '\u00b7', trade: '\u2122', times: '\u00d7',
};

export function decodeEntities(s: string): string {
  if (!s.includes('&')) return s;
  return s.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === '#') {
      const code = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      try { return String.fromCodePoint(code); } catch { return m; }
    }
    return NAMED[e.toLowerCase()] ?? m;
  });
}

const WS = ' \n\t\r\f';

function readTag(src: string, start: number) {
  let i = start + 1;
  let name = '';
  while (i < src.length && /[a-zA-Z0-9:-]/.test(src[i])) name += src[i++];
  if (!name) return null;
  const attrs: Record<string, string> = {};
  let selfClose = false;
  while (i < src.length) {
    while (i < src.length && WS.includes(src[i])) i++;
    const c = src[i];
    if (c === undefined) break;
    if (c === '>') { i++; break; }
    if (c === '/') {
      if (src[i + 1] === '>') { selfClose = true; i += 2; break; }
      i++;
      continue;
    }
    let an = '';
    while (i < src.length && !(WS + '=/>').includes(src[i])) an += src[i++];
    if (!an) { i++; continue; }
    while (i < src.length && WS.includes(src[i])) i++;
    let val = '';
    if (src[i] === '=') {
      i++;
      while (i < src.length && WS.includes(src[i])) i++;
      const q = src[i];
      if (q === '"' || q === "'") {
        const e = src.indexOf(q, i + 1);
        val = src.slice(i + 1, e === -1 ? src.length : e);
        i = e === -1 ? src.length : e + 1;
      } else {
        while (i < src.length && !(WS + '>').includes(src[i])) val += src[i++];
      }
    }
    attrs[an.toLowerCase()] = decodeEntities(val);
  }
  return { name: name.toLowerCase(), attrs, selfClose, end: i };
}

export function parseHTML(src: string): { root: VNode; stats: ParseStats } {
  const root: VNode = { tag: '#document', attrs: {}, children: [] };
  const stats: ParseStats = { nodes: 0, scripts: 0, styles: 0, truncated: false };
  const stack: VNode[] = [root];
  const top = () => stack[stack.length - 1];
  const lower = src.toLowerCase();
  const n = src.length;
  let i = 0;

  const attach = (node: VNode) => {
    if (stats.nodes >= MAX_NODES) { stats.truncated = true; return false; }
    stats.nodes++;
    top().children.push(node);
    return true;
  };
  const pushText = (t: string) => {
    if (!t) return;
    if (!t.trim() && STRUCT.has(top().tag)) return;
    attach({ tag: '#text', attrs: {}, children: [], text: decodeEntities(t) });
  };
  const close = (name: string) => {
    for (let k = stack.length - 1; k > 0; k--) {
      if (stack[k].tag === name) { stack.length = k; return; }
    }
  };

  while (i < n) {
    const lt = src.indexOf('<', i);
    if (lt === -1) { pushText(src.slice(i)); break; }
    if (lt > i) pushText(src.slice(i, lt));
    if (src.startsWith('<!--', lt)) {
      const end = src.indexOf('-->', lt + 4);
      i = end === -1 ? n : end + 3;
      continue;
    }
    const nx = src[lt + 1];
    if (nx === '!' || nx === '?') {
      const end = src.indexOf('>', lt);
      i = end === -1 ? n : end + 1;
      continue;
    }
    if (nx === '/') {
      const end = src.indexOf('>', lt);
      const name = src.slice(lt + 2, end === -1 ? n : end).trim().toLowerCase().split(' ')[0];
      close(name);
      i = end === -1 ? n : end + 1;
      continue;
    }
    const tag = readTag(src, lt);
    if (!tag) { pushText('<'); i = lt + 1; continue; }
    i = tag.end;
    const closers = AUTO_CLOSE[tag.name];
    if (closers && closers.includes(top().tag)) stack.pop();
    const node: VNode = { tag: tag.name, attrs: tag.attrs, children: [] };
    if (!attach(node)) { if (stats.truncated) break; }
    if (tag.name === 'script') stats.scripts++;
    if (tag.name === 'style') stats.styles++;
    if (RAW.has(tag.name) && !tag.selfClose) {
      const end = lower.indexOf('</' + tag.name, i);
      const body = src.slice(i, end === -1 ? n : end);
      if (body) node.children.push({ tag: '#text', attrs: {}, children: [], text: body.slice(0, 20000) });
      const gt = end === -1 ? -1 : src.indexOf('>', end);
      i = gt === -1 ? n : gt + 1;
      continue;
    }
    if (!VOID.has(tag.name) && !tag.selfClose) stack.push(node);
  }
  return { root, stats };
}

export function findTitle(root: VNode): string {
  const walk = (n: VNode): string => {
    if (n.tag === 'title') return n.children.map((c) => c.text || '').join('').replace(/\s+/g, ' ').trim();
    for (const c of n.children) {
      const r = walk(c);
      if (r) return r;
    }
    return '';
  };
  return walk(root);
}

export function resolveHttp(href: string, base: string): string | null {
  if (!href) return null;
  try {
    const u = new URL(href, base);
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : null;
  } catch {
    return null;
  }
}

export type Resource = { type: string; url: string };

export function collectResources(root: VNode, base: string): Resource[] {
  const out: Resource[] = [];
  const walk = (n: VNode) => {
    let type = '';
    let raw = '';
    if (n.tag === 'img') { type = 'image'; raw = n.attrs.src || n.attrs['data-src'] || ''; }
    else if (n.tag === 'script' && n.attrs.src) { type = 'script'; raw = n.attrs.src; }
    else if (n.tag === 'link' && (n.attrs.rel || '').includes('stylesheet')) { type = 'stylesheet'; raw = n.attrs.href || ''; }
    else if (n.tag === 'iframe' && n.attrs.src) { type = 'iframe'; raw = n.attrs.src; }
    if (type) {
      const url = resolveHttp(raw, base);
      if (url) out.push({ type, url });
    }
    for (const c of n.children) walk(c);
  };
  walk(root);
  return out.slice(0, 300);
}
