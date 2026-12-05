"use client";

import { useState } from "react";
import { BrandConfig } from "@/lib/types";

interface Props { brand: BrandConfig; onBack: () => void; }

function toBrowseUrl(raw: string): string {
  let url = raw.trim();
  if (!url) return "https://html.duckduckgo.com/html/";
  if (/^(https?:\/\/)?(www\.)?google\.com\/?$/i.test(url)) {
    return "https://html.duckduckgo.com/html/";
  }
  if (!/^https?:\/\//i.test(url)) {
    if (/\.[a-z]{2,}/i.test(url) && !/\s/.test(url)) url = "https://" + url;
    else return "https://html.duckduckgo.com/html/?q=" + encodeURIComponent(url);
  }
  if (/google\.[^/]+\/search/i.test(url) && !/[?&]igu=1/.test(url)) {
    url += (url.includes("?") ? "&" : "?") + "igu=1";
  }
  return url;
}

const SHORTCUTS = [
  { name: "Search", q: "" },
  { name: "YouTube", q: "https://m.youtube.com" },
  { name: "Wikipedia", q: "https://en.m.wikipedia.org" },
  { name: "News", q: "world news" },
];

export default function ChromeScreen({ onBack }: Props) {
  const [q, setQ] = useState("");
  const [src, setSrc] = useState<string | null>(null);

  const go = (raw: string) => setSrc(toBrowseUrl(raw || "web"));

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#000", color: "#fff", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 4, padding: "4px 6px", flexShrink: 0 }}>
        <button type="button" onClick={() => (src ? setSrc(null) : onBack())} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.7)", fontSize: 14, cursor: "pointer" }}>←</button>
        <form style={{ flex: 1, display: "flex", gap: 4, minWidth: 0 }} onSubmit={(e) => { e.preventDefault(); go(q); }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search or URL" style={{ flex: 1, minWidth: 0, background: "rgba(255,255,255,0.12)", border: "none", borderRadius: 999, padding: "5px 10px", fontSize: 10, color: "#fff", outline: "none" }} />
          <button type="submit" style={{ background: "#4285f4", border: "none", borderRadius: 999, padding: "4px 10px", fontSize: 10, color: "#fff", cursor: "pointer", flexShrink: 0 }}>Go</button>
        </form>
      </div>
      {!src && (
        <div style={{ flex: 1, overflowY: "auto", padding: 8, minHeight: 0, WebkitOverflowScrolling: "touch" }}>
          <div style={{ textAlign: "center", fontSize: 28, margin: "12px 0 8px" }}>🌐</div>
          <div style={{ textAlign: "center", fontSize: 12, fontWeight: 600, marginBottom: 12 }}>Chrome</div>
          {SHORTCUTS.map((s) => (
            <button key={s.name} type="button" onClick={() => { setQ(s.q || s.name); go(s.q || s.name); }} style={{ width: "100%", textAlign: "left", background: "rgba(255,255,255,0.07)", border: "none", borderRadius: 12, padding: "10px 12px", color: "#fff", fontSize: 11, cursor: "pointer", marginBottom: 6 }}>
              {s.name}
            </button>
          ))}
        </div>
      )}
      {src && (
        <div style={{ flex: 1, minHeight: 0, position: "relative", background: "#111" }}>
          <iframe title="browser" src={src} sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0, background: "#fff" }} />
        </div>
      )}
    </div>
  );
}
