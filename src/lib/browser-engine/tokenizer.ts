/** Minimal HTML tokenizer (from scratch, no DOMParser). */
export type Token =
  | { type: "doctype"; value: string }
  | { type: "comment"; value: string }
  | { type: "tag-open"; name: string; attrs: Record<string, string>; selfClosing: boolean }
  | { type: "tag-close"; name: string }
  | { type: "text"; value: string };

const VOID = new Set(
  "area,base,br,col,embed,hr,img,input,link,meta,param,source,track,wbr".split(",")
);

export function tokenize(html: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const n = html.length;

  while (i < n) {
    if (html.startsWith("<!--", i)) {
      const end = html.indexOf("-->", i + 4);
      const value = end === -1 ? html.slice(i + 4) : html.slice(i + 4, end);
      tokens.push({ type: "comment", value });
      i = end === -1 ? n : end + 3;
      continue;
    }
    if (html.startsWith("<!DOCTYPE", i) || html.startsWith("<!doctype", i)) {
      const end = html.indexOf(">", i);
      tokens.push({ type: "doctype", value: html.slice(i, end === -1 ? n : end + 1) });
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
        tokens.push({ type: "tag-close", name: raw.slice(1).trim().toLowerCase().split(/\s/)[0] });
        continue;
      }
      const selfClosing = raw.endsWith("/");
      const body = selfClosing ? raw.slice(0, -1).trim() : raw;
      const nameMatch = body.match(/^([a-zA-Z][\w:-]*)/);
      if (!nameMatch) continue;
      const name = nameMatch[1].toLowerCase();
      const attrs: Record<string, string> = {};
      const attrRe = /([a-zA-Z_:][\w:.-]*)\s*(?=:=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
      let m: RegExpExecArray | null;
      const rest = body.slice(nameMatch[0].length);
      while ((m = attrRe.exec(rest))) {
        attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? "";
      }
      tokens.push({
        type: "tag-open",
        name,
        attrs,
        selfClosing: selfClosing || VOID.has(name),
      });
      continue;
    }
    const next = html.indexOf("<", i);
    const text = html.slice(i, next === -1 ? n : next);
    i = next === -1 ? n : next;
    if (text.replace(/\s+/g, "").length) {
      tokens.push({ type: "text", value: decodeEntities(text) });
    }
  }
  return tokens;
}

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
