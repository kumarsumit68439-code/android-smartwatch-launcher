import { DomNode } from "./dom";
import { Rule, computeStyles } from "./css";

export type Box = {
  node: DomNode;
  x: number;
  y: number;
  w: number;
  h: number;
  text?: string;
  href?: string;
  isLink?: boolean;
  isImage?: boolean;
  src?: string;
  styles: Record<string, string>;
};

const BLOCK = new Set(["div","p","h1","h2","h3","h4","h5","h6","ul","ol","li","section","article","header","footer","nav","main","body","html","blockquote","pre","hr","table","tr","thead","tbody"]);

function px(val: string | undefined, fallback: number): number {
  if (!val) return fallback;
  const m = val.match(/([\d.]+)/);
  return m ? parseFloat(m[1]) : fallback;
}

export function layoutTree(
  root: DomNode,
  rules: Rule[],
  viewportW: number
): { boxes: Box[]; contentHeight: number } {
  const boxes: Box[] = [];
  let cursorY = 8;

  function walk(node: DomNode, parentStyles: Record<string, string>, x: number, maxW: number) {
    if (node.type === "text") {
      const text = (node.text || "").replace(/\s+/g, " ").trim();
      if (!text) return;
      const fontSize = px(parentStyles["font-size"], 14);
      const lineH = fontSize * 1.35;
      const avgChar = fontSize * 0.55;
      const charsPerLine = Math.max(8, Math.floor(maxW / avgChar));
      let remaining = text;
      while (remaining.length) {
        const line = remaining.slice(0, charsPerLine);
        remaining = remaining.slice(charsPerLine);
        boxes.push({ node, x, y: cursorY, w: maxW, h: lineH, text: line, styles: parentStyles });
        cursorY += lineH;
      }
      return;
    }

    if (node.type !== "element" || !node.tag) return;
    const tag = node.tag;
    if (tag === "script" || tag === "style" || tag === "meta" || tag === "link" || tag === "head") return;

    const styles = computeStyles(tag, node.attrs, rules, parentStyles);
    node.styles = styles;
    const display = styles.display || "block";
    const marginT = px(styles["margin-top"] || styles.margin, 0);
    const marginB = px(styles["margin-bottom"] || styles.margin, 0);
    const pad = px(styles.padding, tag.match(/^h[1-6]$/) ? 4 : 2);

    if (tag === "br") {
      cursorY += px(styles["font-size"], 14) * 1.2;
      return;
    }

    if (tag === "hr") {
      cursorY += 8;
      boxes.push({ node, x, y: cursorY, w: maxW, h: 1, styles: { ...styles, "background-color": "#ccc" } });
      cursorY += 8;
      return;
    }

    if (tag === "img") {
      const w = Math.min(maxW, px(node.attrs.width, 120));
      const h = px(node.attrs.height, 80);
      boxes.push({ node, x, y: cursorY, w, h, isImage: true, src: node.attrs.src, styles });
      cursorY += h + 6;
      return;
    }

    const isBlock = display === "block" || display === "list-item" || BLOCK.has(tag);
    if (isBlock) cursorY += marginT + pad;

    const startY = cursorY;
    const href = tag === "a" ? node.attrs.href : undefined;

    if (tag === "a" || display === "inline") {
      const text = node.children.map((c) => (c.type === "text" ? c.text : "")).join("").replace(/\s+/g, " ").trim();
      if (text) {
        const fontSize = px(styles["font-size"], 14);
        const lineH = fontSize * 1.35;
        boxes.push({ node, x, y: cursorY, w: maxW, h: lineH, text, href, isLink: !!href, styles });
        cursorY += lineH;
      }
      node.children.forEach((c) => {
        if (c.type === "element") walk(c, styles, x, maxW);
      });
    } else {
      node.children.forEach((c) => walk(c, styles, x + pad, maxW - pad * 2));
    }

    if (isBlock) {
      cursorY += pad + marginB;
      if (styles["background-color"] && styles["background-color"] !== "transparent") {
        boxes.unshift({
          node,
          x,
          y: startY - pad,
          w: maxW,
          h: Math.max(4, cursorY - startY + pad),
          styles,
        });
      }
    }
  }

  const find = (n: DomNode, tag: string): DomNode | null => {
    if (n.tag === tag) return n;
    for (const c of n.children) {
      const f = find(c, tag);
      if (f) return f;
    }
    return null;
  };
  const body = find(root, "body") || find(root, "html") || root;

  walk(body, { color: "#111", "font-size": "14px" }, 12, viewportW - 24);

  return { boxes, contentHeight: cursorY + 40 };
}
