"use client";

import { useState } from "react";
import { BrandConfig } from "@/lib/types";

interface Props {
  brand: BrandConfig;
  onBack: () => void;
}

const SHORTCUTS = [
  { name: "Google", url: "google.com", icon: "🔍" },
  { name: "YouTube", url: "youtube.com", icon: "▶️" },
  { name: "Gmail", url: "gmail.com", icon: "📧" },
  { name: "Maps", url: "maps.google.com", icon: "🗺️" },
];

export default function ChromeScreen({ brand, onBack }: Props) {
  const [url, setUrl] = useState("");
  const [page, setPage] = useState<"home" | "browse">("home");

  const go = (u: string) => {
    setUrl(u);
    setPage("browse");
  };

  return (
    <div className="w-full h-full flex flex-col p-2 overflow-hidden">
      <div className="flex items-center gap-2 mb-2">
        <button onClick={onBack} className="text-white/70 text-sm">←</button>
        <div className="flex-1 flex items-center gap-1 bg-white/10 rounded-full px-2.5 py-1.5">
          <span className="text-[10px]">🔒</span>
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && go(url || "google.com")}
            placeholder="Search or type URL"
            className="flex-1 bg-transparent text-[10px] outline-none placeholder:text-white/30 min-w-0"
          />
        </div>
      </div>
      {page === "home" ? (
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="text-3xl mb-2">🌐</div>
          <div className="text-xs font-medium mb-4">Chrome</div>
          <div className="grid grid-cols-2 gap-2 w-full px-2">
            {SHORTCUTS.map((s) => (
              <button key={s.name} onClick={() => go(s.url)} className="glass rounded-xl p-3 flex flex-col items-center gap-1 active:scale-95 transition">
                <span className="text-xl">{s.icon}</span>
                <span className="text-[10px] text-white/70">{s.name}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col">
          <div className="glass rounded-xl p-3 flex-1 overflow-y-auto">
            <div className="text-[10px] text-white/40 mb-2 truncate">https://{url}</div>
            <div className="text-center py-6">
              <div className="text-2xl mb-2">📄</div>
              <div className="text-xs font-medium">{url}</div>
              <div className="text-[10px] text-white/40 mt-1">Page loaded on watch browser</div>
              <button onClick={() => setPage("home")} className="mt-4 text-[10px] px-3 py-1.5 rounded-full" style={{ background: brand.color, color: "#000" }}>
                Back to Home
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
