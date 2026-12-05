"use client";

import { useState } from "react";
import { BrandConfig } from "@/lib/types";

interface Props { brand: BrandConfig; onBack: () => void; }

const SUGGEST = [
  { name: "Google", url: "https://www.google.com/search?igu=1&q=smartwatch" },
  { name: "Wikipedia", url: "https://en.wikipedia.org/wiki/Smartwatch" },
  { name: "News", url: "https://news.google.com" },
];

export default function ChromeScreen({ onBack }: Props) {
  const [q, setQ] = useState("");
  const [src, setSrc] = useState<string | null>(null);

  const go = (raw: string) => {
    let url = raw.trim();
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) {
      if (url.includes(".") && !url.includes(" ")) url = "https://" + url;
      else url = "https://www.google.com/search?igu=1&q=" + encodeURIComponent(url);
    }
    setSrc(url);
  };

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#000", color: "#fff", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 4, padding: "4px 6px", flexShrink: 0 }}>
        <button type="button" onClick={onBack} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.7)", fontSize: 14, cursor: "pointer" }}>←</button>
        <form style={{ flex: 1, display: "flex", gap: 4 }} onSubmit={(e) => { e.preventDefault(); go(q); }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search or URL" style={{ flex: 1, minWidth: 0, background: "rgba(255,255,255,0.1)", border: "none", borderRadius: 999, padding: "4px 10px", fontSize: 10, color: "#fff", outline: "none" }} />
          <button type="submit" style={{ background: "#4285f4", border: "none", borderRadius: 999, padding: "4px 8px", fontSize: 10, color: "#fff", cursor: "pointer" }}>Go</button>
        </form>
      </div>
      {!src && (
        <div style={{ padding: 8, display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ fontSize: 10, color: "rgba(255,255,255,0.45)" }}>Quick open</div>
          {SUGGEST.map((s) => (
            <button key={s.name} type="button" onClick={() => { setQ(s.name); go(s.url); }} style={{ textAlign: "left", background: "rgba(255,255,255,0.06)", border: "none", borderRadius: 10, padding: "8px 10px", color: "#fff", fontSize: 11, cursor: "pointer" }}>
              🌐 {s.name}
            </button>
          ))}
        </div>
      )}
      {src && (
        <div style={{ flex: 1, minHeight: 0, position: "relative", background: "#111" }}>
          <iframe title="chrome" src={src} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }} />
        </div>
      )}
    </div>
  );
}
