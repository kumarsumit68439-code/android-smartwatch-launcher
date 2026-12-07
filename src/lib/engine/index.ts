/** Own HTML engine — no DOMParser, no iframe, no browser layout engine APIs. */

export type VNode = {
  tag: string;
  attrs: Record<string, string>;
  children: VNode[];
  text?: string;
};

export type ParseStats = {
  nodes: number;
  scripts: number;
  truncated: boolean;
};

const VOID = new Set(
  "area,base,br,col,embed,hr,img,input,link,meta,param,source,track,wbr".split(",")
);

const MAX_NODES = 12000;

function decodeEntities(s: string): string {
  return s
    .replace(/&nbsp;/g, " ")
    .replace(/&/g, "&")
    .replace(/</g, "<")
    .replace(/>/g, ">")
    .replace(/"/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
}

function parseAttrs(body: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrRe = /([a-zA-Z_:][\w:.-]*)\s*(=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let m: RegExpExecArray | null;
  while ((m = attrRe.exec(body))) {
    attrs[m[1].toLowerCase()] = decodeEntities(m[3] ?? m[4] ?? m[5] ?? "");
  }
  return attrs;
}

export function parseHTML(html: string): { root: VNode; stats: ParseStats } {
  const root: VNode = { tag: "#document", attrs: {}, children: [] };
  const stack: VNode[] = [root];
  let nodes = 0;
  let scripts = 0;
  let truncated = false;
  let i = 0;
  const n = html.length;

  const push = (node: VNode) => {
    if (nodes >= MAX_NODES) {
      truncated = true;
      return false;
    }
    nodes++;
    stack[stack.length - 1].children.push(node);
    return true;
  };

  while (i < n && !truncated) {
    if (html.startsWith("<!--", i)) {
      const end = html.indexOf("-->", i + 4);
      i = end === -1 ? n : end + 3;
      continue;
    }
    if (html.startsWith("<!DOCTYPE", i) || html.startsWith("<!doctype", i) || html.startsWith("<![", i)) {
      const end = html.indexOf(">", i);
      i = end === -1 ? n : end + 1;
      continue;
    }
    if (html[i] === "<") {
      const end = html.indexOf(">", i + 1);
      if (end === -1) break;
      const raw = html.slice(i + 1, end).trim();
      i = end + 1;
      if (!raw) continue;

      if (raw[0] === "/") {
        const name = raw.slice(1).trim().toLowerCase().split(/\s/)[0];
        for (let s = stack.length - 1; s >= 1; s--) {
          if (stack[s].tag === name) {
            stack.length = s;
            break;
          }
        }
        continue;
      }

      const selfClosing = raw.endsWith("/");
      const body = selfClosing ? raw.slice(0, -1).trim() : raw;
      const nameMatch = body.match(/^([a-zA-Z][\w:-]*)/);
      if (!nameMatch) continue;
      const name = nameMatch[1].toLowerCase();
      const attrs = parseAttrs(body.slice(nameMatch[0].length));
      const el: VNode = { tag: name, attrs, children: [] };

      if (name === "script") scripts++;

      if (!push(el)) break;

      const isVoid = selfClosing || VOID.has(name);
      if (!isVoid) {
        if (name === "script" || name === "style" || name === "textarea" || name === "title") {
          const close = "</" + name;
          const closeIdx = html.toLowerCase().indexOf(close, i);
          if (closeIdx !== -1) {
            const text = html.slice(i, closeIdx);
            if (text) {
              nodes++;
              el.children.push({ tag: "#text", attrs: {}, children: [], text: decodeEntities(text) });
            }
            const gt = html.indexOf(">", closeIdx);
            i = gt === -1 ? n : gt + 1;
          } else {
            stack.push(el);
          }
        } else {
          stack.push(el);
        }
      }
      continue;
    }

    const next = html.indexOf("<", i);
    const text = html.slice(i, next === -1 ? n : next);
    i = next === -1 ? n : next;
    if (text.length) {
      const parentTag = stack[stack.length - 1].tag;
      if (parentTag === "script" || parentTag === "style") continue;
      if (!push({ tag: "#text", attrs: {}, children: [], text: decodeEntities(text) })) break;
    }
  }

  return { root, stats: { nodes, scripts, truncated } };
}

export function findTitle(root: VNode): string {
  const walk = (n: VNode): string | null => {
    if (n.tag === "title") {
      return n.children.map((c) => c.text || "").join("").replace(/\s+/g, " ").trim() || null;
    }
    for (const c of n.children) {
      const t = walk(c);
      if (t) return t;
    }
    return null;
  };
  return walk(root) || "";
}

export function resolveHttp(href: string, base: string): string | null {
  if (!href || href.startsWith("javascript:") || href.startsWith("data:text")) return null;
  if (href.startsWith("#")) return null;
  if (href.startsWith("own://") || href.startsWith("about:")) return href;
  try {
    return new URL(href, base.startsWith("own://") ? "https://example.com/" : base).href;
  } catch {
    return null;
  }
}

export function collectResources(
  root: VNode,
  base: string
): { type: string; url: string }[] {
  const out: { type: string; url: string }[] = [];
  const seen = new Set<string>();
  const walk = (n: VNode) => {
    if (n.tag === "img" && n.attrs.src) {
      const u = resolveHttp(n.attrs.src, base);
      if (u && !seen.has(u)) {
        seen.add(u);
        out.push({ type: "img", url: u });
      }
    }
    if (n.tag === "script" && n.attrs.src) {
      const u = resolveHttp(n.attrs.src, base);
      if (u && !seen.has(u)) {
        seen.add(u);
        out.push({ type: "script", url: u });
      }
    }
    if (n.tag === "link" && n.attrs.href) {
      const u = resolveHttp(n.attrs.href, base);
      if (u && !seen.has(u)) {
        seen.add(u);
        out.push({ type: n.attrs.rel || "link", url: u });
      }
    }
    if (n.tag === "a" && n.attrs.href) {
      const u = resolveHttp(n.attrs.href, base);
      if (u && !seen.has(u)) {
        seen.add(u);
        out.push({ type: "a", url: u });
      }
    }
    n.children.forEach(walk);
  };
  walk(root);
  return out.slice(0, 200);
}
