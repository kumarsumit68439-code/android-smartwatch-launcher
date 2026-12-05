"use client";

import { useState } from "react";
import { BrandConfig, PLAYSTORE_APPS } from "@/lib/types";

interface Props {
  brand: BrandConfig;
  onBack: () => void;
}

export default function PlayStoreScreen({ brand, onBack }: Props) {
  const [query, setQuery] = useState("");
  const [installed, setInstalled] = useState<Set<string>>(new Set(["WhatsApp", "YouTube", "Chrome"]));

  const filtered = PLAYSTORE_APPS.filter(
    (a) => a.name.toLowerCase().includes(query.toLowerCase()) || a.category.toLowerCase().includes(query.toLowerCase())
  );

  const toggleInstall = (name: string) => {
    setInstalled((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  return (
    <div className="w-full h-full flex flex-col p-2 overflow-hidden">
      <div className="flex items-center gap-2 mb-2 px-1">
        <button onClick={onBack} className="text-white/70 text-sm shrink-0">←</button>
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search apps..." className="flex-1 bg-white/10 rounded-full px-3 py-1.5 text-[11px] outline-none placeholder:text-white/30" />
      </div>
      <div className="flex items-center gap-1.5 px-1 mb-2">
        <span className="text-sm">▶️</span>
        <span className="text-[11px] font-semibold text-green-400">Play Store</span>
      </div>
      <div className="flex-1 overflow-y-auto space-y-1.5 pb-2">
        {filtered.map((app) => {
          const isInstalled = installed.has(app.name);
          return (
            <div key={app.name} className="glass rounded-xl px-2.5 py-2 flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-lg shrink-0">{app.icon}</div>
              <div className="flex-1 min-w-0">
                <div className="text-[11px] font-medium truncate">{app.name}</div>
                <div className="text-[9px] text-white/40">{app.category} • ★ {app.rating}</div>
              </div>
              <button onClick={() => toggleInstall(app.name)} className="text-[10px] font-medium px-2.5 py-1 rounded-full shrink-0" style={{ background: isInstalled ? "#333" : brand.color, color: isInstalled ? "#aaa" : "#000" }}>
                {isInstalled ? "Open" : "Install"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
