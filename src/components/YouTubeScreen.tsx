"use client";

import { BrandConfig } from "@/lib/types";

interface Props { brand: BrandConfig; onBack: () => void; }

const VIDEOS = [
  { title: "Tech Review 2026", channel: "TechZone", views: "1.2M", time: "12:45" },
  { title: "Smartwatch Unboxing", channel: "GadgetLab", views: "890K", time: "8:20" },
  { title: "Fitness Tips", channel: "FitLife", views: "450K", time: "15:10" },
  { title: "Music Mix", channel: "Beats", views: "2.1M", time: "1:02:00" },
];

export default function YouTubeScreen({ brand, onBack }: Props) {
  return (
    <div className="w-full h-full flex flex-col overflow-hidden bg-black text-white">
      <div className="flex items-center justify-between px-2 py-1.5 shrink-0">
        <button onClick={onBack} className="text-white/70 text-sm px-1">←</button>
        <div className="flex items-center gap-1">
          <span className="text-red-500 text-xs font-bold">▶</span>
          <span className="text-[11px] font-semibold">YouTube</span>
        </div>
        <div className="w-6" />
      </div>
      <div className="mx-2 mb-2 rounded-lg p-2 flex items-center gap-2 shrink-0" style={{ background: `linear-gradient(135deg, ${brand.color}33, #1a1a1a)` }}>
        <div className="w-10 h-8 rounded bg-white/10 flex items-center justify-center text-sm shrink-0">▶</div>
        <div className="min-w-0">
          <div className="text-[10px] font-medium truncate">Now Playing: Smartwatch Tips</div>
          <div className="text-[9px] text-white/40">WatchOS Channel</div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-2 space-y-1.5 pb-2 min-h-0">
        {VIDEOS.map((v, i) => (
          <div key={i} className="rounded-lg bg-white/5 px-2 py-1.5 flex items-center gap-2">
            <div className="w-12 h-8 rounded bg-white/10 flex items-center justify-center text-[10px] text-white/50 shrink-0 relative">
              ▶
              <span className="absolute bottom-0.5 right-0.5 text-[6px] bg-black/80 px-0.5 rounded">{v.time}</span>
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-medium truncate">{v.title}</div>
              <div className="text-[8px] text-white/40 truncate">{v.channel} · {v.views}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
