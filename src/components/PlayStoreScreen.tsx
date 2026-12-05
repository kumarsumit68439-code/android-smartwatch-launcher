"use client";

import { useState } from "react";
import { BrandConfig, PLAYSTORE_APPS } from "@/lib/types";

interface Props { brand: BrandConfig; onBack: () => void; }

export default function PlayStoreScreen({ brand, onBack }: Props) {
  const [installed, setInstalled] = useState<Set<string>>(() => new Set(["WhatsApp", "YouTube", "Chrome", "Spotify"]));
  const [tab, setTab] = useState<"apps" | "games">("apps");
  const [q, setQ] = useState("");

  const list = PLAYSTORE_APPS.filter(
    (a) => (!q || a.name.toLowerCase().includes(q.toLowerCase())) &&
      (tab === "apps" ? a.category !== "Games" : a.category === "Games")
  );

  const toggle = (name: string) => {
    setInstalled((prev) => {
      const n = new Set(prev);
      if (n.has(name)) n.delete(name);
      else n.add(name);
      return n;
    });
  };

  return (
    <div className="w-full h-full flex flex-col overflow-hidden bg-black text-white">
      <div className="flex items-center justify-between px-2 py-1.5 shrink-0">
        <button onClick={onBack} className="text-white/70 text-sm px-1">←</button>
        <span className="text-[11px] font-semibold text-green-400">Play Store</span>
        <div className="w-6" />
      </div>
      <div className="px-2 pb-1 shrink-0">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search apps" className="w-full bg-white/10 rounded-full px-3 py-1 text-[10px] outline-none placeholder:text-white/30" />
      </div>
      <div className="flex gap-2 px-2 pb-1.5 shrink-0">
        {(["apps", "games"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className="px-2.5 py-0.5 rounded-full text-[9px] capitalize" style={tab === t ? { background: brand.color, color: "#000" } : { background: "rgba(255,255,255,0.08)", color: "#aaa" }}>{t}</button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto px-2 space-y-1.5 pb-2 min-h-0">
        {(list.length ? list : PLAYSTORE_APPS).map((app) => {
          const isOn = installed.has(app.name);
          return (
            <div key={app.name} className="flex items-center gap-2 rounded-lg bg-white/5 px-2 py-1.5">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0" style={{ background: `linear-gradient(145deg, ${brand.color}55, #222)` }}>{app.icon}</div>
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-medium truncate">{app.name}</div>
                <div className="text-[8px] text-white/40">{app.category} · ★ {app.rating}</div>
              </div>
              <button onClick={() => toggle(app.name)} className="text-[9px] font-semibold px-2 py-1 rounded-full shrink-0" style={isOn ? { background: "rgba(255,255,255,0.12)", color: "#aaa" } : { background: brand.color, color: "#000" }}>{isOn ? "Open" : "Install"}</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
