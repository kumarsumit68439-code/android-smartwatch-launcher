export { tokenize } from "./tokenizer";
export { buildDom, extractStyleSheets, collectText, type DomNode } from "./dom";
export { parseCss, type Rule } from "./css";
export { layoutTree, type Box } from "./layout";
export { paintBoxes, hitTest } from "./paint";

import { buildDom, extractStyleSheets } from "./dom";
import { parseCss } from "./css";
import { layoutTree, Box } from "./layout";

export type RenderModel = {
  boxes: Box[];
  contentHeight: number;
  title: string;
  domSummary: string;
};

export function renderHtmlToModel(html: string, viewportW: number): RenderModel {
  const root = buildDom(html);
  const cssText = extractStyleSheets(root);
  const rules = parseCss(cssText);
  const { boxes, contentHeight } = layoutTree(root, rules, viewportW);

  let title = "Untitled";
  const findTitle = (n: typeof root): void => {
    if (n.tag === "title") {
      title = n.children.map((c) => c.text || "").join("").trim() || title;
    }
    n.children.forEach(findTitle);
  };
  findTitle(root);

  const domSummary = summarize(root, 0, 40);
  return { boxes, contentHeight, title, domSummary };
}

function summarize(
  n: { type: string; tag?: string; children: any[]; text?: string },
  depth: number,
  max: number
): string {
  if (max <= 0) return "";
  if (n.type === "text") {
    const t = (n.text || "").trim().slice(0, 40);
    return t ? `${"  ".repeat(depth)}"${t}"\n` : "";
  }
  if (!n.tag || n.tag === "script" || n.tag === "style") return "";
  let out = `${"  ".repeat(depth)}<${n.tag}>\n`;
  let left = max - 1;
  for (const c of n.children) {
    if (left <= 0) break;
    const s = summarize(c, depth + 1, left);
    out += s;
    left -= s ? 1 : 0;
  }
  return out;
}
