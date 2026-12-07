import { Token, tokenize } from "./tokenizer";

export type DomNode = {
  type: "element" | "text" | "comment";
  tag?: string;
  attrs: Record<string, string>;
  children: DomNode[];
  text?: string;
  parent?: DomNode | null;
  styles?: Record<string, string>;
};

const SKIP = new Set(["script", "style", "noscript", "template", "svg", "head"]);

export function buildDom(html: string): DomNode {
  const tokens = tokenize(html);
  const root: DomNode = { type: "element", tag: "document", attrs: {}, children: [], parent: null };
  const stack: DomNode[] = [root];

  for (const t of tokens) {
    const parent = stack[stack.length - 1];
    if (t.type === "text") {
      if (SKIP.has(parent.tag || "")) continue;
      parent.children.push({ type: "text", attrs: {}, children: [], text: t.value, parent });
      continue;
    }
    if (t.type === "comment") continue;
    if (t.type === "tag-open") {
      const el: DomNode = {
        type: "element",
        tag: t.name,
        attrs: t.attrs,
        children: [],
        parent,
        styles: {},
      };
      parent.children.push(el);
      if (!t.selfClosing && !SKIP.has(t.name)) {
        stack.push(el);
      } else if (t.name === "style") {
        stack.push(el);
      }
      continue;
    }
    if (t.type === "tag-close") {
      for (let i = stack.length - 1; i >= 1; i--) {
        if (stack[i].tag === t.name) {
          stack.length = i;
          break;
        }
      }
    }
  }
  return root;
}

export function collectText(node: DomNode): string {
  if (node.type === "text") return node.text || "";
  return node.children.map(collectText).join("");
}

export function extractStyleSheets(root: DomNode): string {
  let css = "";
  const walk = (n: DomNode) => {
    if (n.tag === "style") {
      css += collectText(n) + "\n";
    }
    n.children.forEach(walk);
  };
  walk(root);
  return css;
}
