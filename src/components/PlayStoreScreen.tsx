"use client";

import { useState } from "react";
import { BrandConfig, PLAYSTORE_APPS } from "@/lib/types";
import ScreenHeader from "./ScreenHeader";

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
      <ScreenHeader title="Play Store" onBack={onBack} titleColor="#4ade80" />
      <div className="px-4 pb-1.5 shrink-0">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search apps" className="w-full bg-white/10 rounded-full px-3 py-1.5 text-[11px] outline-none placeholder:text-white/40" />
      </div>
      <div className="flex gap-2 px-4 pb-2 shrink-0">
        {(["apps", "games"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className="px-3 py-1 rounded-full text-[10px] font-medium capitalize" style={tab === t ? { background: brand.color, color: "#000" } : { background: "rgba(255,255,255,0.08)", color: "#bbb" }}>{t}</button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto px-3 space-y-1.5 pb-5 min-h-0">
        {list.length === 0 && (
          <div className="text-[11px] text-white/40 text-center py-6">{tab === "games" ? "No games yet" : "No apps found"}</div>
        )}
        {list.map((app) => {
          const isOn = installed.has(app.name);
          return (
            <div key={app.name} className="flex items-center gap-2 rounded-xl bg-white/5 px-2 py-2">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0" style={{ background: `linear-gradient(145deg, ${brand.color}55, #222)` }}>{app.icon}</div>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-medium truncate">{app.name}</div>
                <div className="text-[9px] text-white/50 truncate">{app.category} · ★ {app.rating}</div>
              </div>
              <button onClick={() => toggle(app.name)} className="text-[10px] font-semibold px-2.5 py-1 rounded-full shrink-0" style={isOn ? { background: "rgba(255,255,255,0.12)", color: "#bbb" } : { background: brand.color, color: "#000" }}>{isOn ? "Open" : "Install"}</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
