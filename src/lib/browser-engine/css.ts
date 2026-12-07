export type Rule = { selectors: string[]; declarations: Record<string, string> };

export function parseCss(css: string): Rule[] {
  const rules: Rule[] = [];
  css = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const blocks = css.split("}");
  for (const block of blocks) {
    const idx = block.indexOf("{");
    if (idx === -1) continue;
    const selPart = block.slice(0, idx).trim();
    const declPart = block.slice(idx + 1).trim();
    if (!selPart || !declPart) continue;
    const selectors = selPart.split(",").map((s) => s.trim()).filter(Boolean);
    const declarations: Record<string, string> = {};
    for (const line of declPart.split(";")) {
      const c = line.indexOf(":");
      if (c === -1) continue;
      const prop = line.slice(0, c).trim().toLowerCase();
      const val = line.slice(c + 1).trim();
      if (prop) declarations[prop] = val;
    }
    rules.push({ selectors, declarations });
  }
  return rules;
}

function specificity(selector: string): number {
  let s = 0;
  if (selector.includes("#")) s += 100 * (selector.match(/#/g) || []).length;
  if (selector.includes(".")) s += 10 * (selector.match(/\./g) || []).length;
  if (/[a-zA-Z]/.test(selector)) s += 1;
  return s;
}

export function matches(selector: string, tag: string, attrs: Record<string, string>): boolean {
  const sel = selector.trim();
  if (!sel) return false;
  const id = attrs.id || "";
  const className = attrs.class || attrs.className || "";
  const classes = className.split(/\s+/).filter(Boolean);

  if (sel.startsWith("#")) return id === sel.slice(1);
  if (sel.startsWith(".")) return classes.includes(sel.slice(1));
  if (sel.includes("#")) {
    const [t, i] = sel.split("#");
    return (!t || t === tag) && id === i;
  }
  if (sel.includes(".")) {
    const [t, ...cs] = sel.split(".");
    if (t && t !== tag) return false;
    return cs.every((c) => classes.includes(c));
  }
  return sel === tag || sel === "*";
}

export function computeStyles(
  tag: string,
  attrs: Record<string, string>,
  rules: Rule[],
  parentStyles: Record<string, string>
): Record<string, string> {
  const computed: Record<string, string> = {
    color: parentStyles.color || "#111",
    "background-color": "transparent",
    "font-size": parentStyles["font-size"] || "14px",
    "font-weight": parentStyles["font-weight"] || "normal",
    display: "block",
    margin: "0",
    padding: "0",
    "text-align": parentStyles["text-align"] || "left",
  };

  if (tag === "a") computed.color = "#0563c1";
  if (tag === "h1") { computed["font-size"] = "28px"; computed["font-weight"] = "700"; }
  if (tag === "h2") { computed["font-size"] = "22px"; computed["font-weight"] = "700"; }
  if (tag === "h3") { computed["font-size"] = "18px"; computed["font-weight"] = "600"; }
  if (tag === "span" || tag === "a" || tag === "strong" || tag === "em" || tag === "b")
    computed.display = "inline";
  if (tag === "li") computed.display = "list-item";
  if (tag === "img") computed.display = "inline-block";

  const matched: { spec: number; decl: Record<string, string> }[] = [];
  for (const rule of rules) {
    for (const sel of rule.selectors) {
      if (matches(sel, tag, attrs)) {
        matched.push({ spec: specificity(sel), decl: rule.declarations });
      }
    }
  }
  matched.sort((a, b) => a.spec - b.spec);
  for (const m of matched) Object.assign(computed, m.decl);

  if (attrs.style) {
    for (const part of attrs.style.split(";")) {
      const c = part.indexOf(":");
      if (c === -1) continue;
      computed[part.slice(0, c).trim().toLowerCase()] = part.slice(c + 1).trim();
    }
  }
  return computed;
}
