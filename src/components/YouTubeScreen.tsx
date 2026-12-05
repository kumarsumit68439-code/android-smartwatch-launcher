"use client";

import { BrandConfig } from "@/lib/types";

interface Props {
  brand: BrandConfig;
  onBack: () => void;
}

const VIDEOS = [
  { title: "Tech Review 2026", channel: "TechZone", views: "1.2M", time: "12:45" },
  { title: "Smartwatch Unboxing", channel: "GadgetLab", views: "890K", time: "8:20" },
  { title: "Fitness Tips", channel: "FitLife", views: "450K", time: "15:10" },
  { title: "Music Mix", channel: "Beats", views: "2.1M", time: "1:02:00" },
  { title: "News Update", channel: "DailyNews", views: "320K", time: "5:30" },
];

export default function YouTubeScreen({ brand, onBack }: Props) {
  return (
    <div className="w-full h-full flex flex-col p-2 overflow-hidden">
      <div className="flex items-center justify-between mb-2 px-1">
        <button onClick={onBack} className="text-white/70 text-sm">←</button>
        <div className="flex items-center gap-1">
          <span className="text-red-500 text-sm font-bold">▶</span>
          <span className="text-[11px] font-semibold">YouTube</span>
        </div>
        <div className="w-6" />
      </div>
      <div className="rounded-xl p-3 mb-2 flex items-center gap-3" style={{ background: `linear-gradient(135deg, ${brand.color}33, #111)` }}>
        <div className="w-12 h-10 rounded-lg bg-white/10 flex items-center justify-center text-lg">▶️</div>
        <div className="flex-1 min-w-0">
          <div className="text-[11px] font-medium truncate">Now Playing: Smartwatch Tips</div>
          <div className="text-[9px] text-white/40">WatchOS Channel</div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto space-y-1.5 pb-2">
        {VIDEOS.map((v, i) => (
          <div key={i} className="glass rounded-xl px-2.5 py-2 flex items-center gap-2.5 active:scale-[0.98] transition">
            <div className="w-14 h-9 rounded-lg bg-white/10 flex items-center justify-center text-xs text-white/50 shrink-0 relative">
              ▶
              <span className="absolute bottom-0.5 right-0.5 text-[7px] bg-black/70 px-0.5 rounded">{v.time}</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[11px] font-medium truncate">{v.title}</div>
              <div className="text-[9px] text-white/40">{v.channel} • {v.views} views</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
