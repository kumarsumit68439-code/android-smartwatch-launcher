"use client";
import { useState } from "react";
import { BrandConfig } from "@/lib/types";

interface Props { brand: BrandConfig; onBack: () => void; }

export default function MusicScreen({ brand, onBack }: Props) {
  const [playing, setPlaying] = useState(true);
  return (
    <div className="w-full h-full flex flex-col p-3 overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <button onClick={onBack} className="text-white/70 text-sm">← Back</button>
        <span className="text-xs text-white/50 uppercase tracking-wider">Music</span>
        <div className="w-10" />
      </div>
      <div className="flex-1 flex flex-col items-center justify-center gap-4">
        <div className="w-24 h-24 rounded-2xl flex items-center justify-center text-4xl shadow-xl" style={{ background: `linear-gradient(145deg, ${brand.color}, ${brand.accent})` }}>🎵</div>
        <div className="text-center">
          <div className="text-sm font-semibold">Blinding Lights</div>
          <div className="text-xs text-white/50 mt-0.5">The Weeknd</div>
        </div>
        <div className="w-full px-4">
          <div className="h-1 bg-white/15 rounded-full overflow-hidden">
            <div className="h-full rounded-full w-[45%]" style={{ background: brand.color }} />
          </div>
          <div className="flex justify-between text-[9px] text-white/40 mt-1"><span>1:42</span><span>3:20</span></div>
        </div>
        <div className="flex items-center gap-6 mt-2">
          <button className="text-2xl opacity-70">⏮</button>
          <button onClick={() => setPlaying(!playing)} className="w-12 h-12 rounded-full flex items-center justify-center text-2xl shadow-lg" style={{ background: brand.color }}>{playing ? "⏸" : "▶️"}</button>
          <button className="text-2xl opacity-70">⏭</button>
        </div>
      </div>
    </div>
  );
}
