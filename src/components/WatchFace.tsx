"use client";

import { useEffect, useState } from "react";
import { BrandConfig } from "@/lib/types";

interface Props {
  brand: BrandConfig;
  shape: "round" | "square";
  onOpenApps: () => void;
  onOpenNotifications: () => void;
  onOpenQuick: () => void;
}

export default function WatchFace({ brand, shape, onOpenApps, onOpenNotifications, onOpenQuick }: Props) {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const hours = time.getHours().toString().padStart(2, "0");
  const minutes = time.getMinutes().toString().padStart(2, "0");
  const day = time.toLocaleDateString("en-IN", { weekday: "short" });
  const date = time.getDate();
  const month = time.toLocaleDateString("en-IN", { month: "short" });
  const isRound = shape === "round";

  return (
    <div className={`relative w-full h-full flex flex-col items-center justify-between p-4 select-none overflow-hidden ${isRound ? "rounded-full" : "rounded-[28%]"}`} style={{ background: `radial-gradient(circle at 30% 20%, ${brand.color}22 0%, #0a0a0a 60%)` }}>
      <div className="w-full flex justify-between items-center text-[10px] text-white/70 px-1 pt-1">
        <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />78%</span>
        <span>{day}</span>
        <span>📶 🔵</span>
      </div>
      <div className="flex flex-col items-center cursor-pointer" onClick={onOpenQuick}>
        <div className="text-[52px] font-light tracking-tighter leading-none text-white drop-shadow-lg">{hours}<span className="opacity-60">:</span>{minutes}</div>
        <div className="text-sm text-white/60 mt-1 tracking-widest uppercase">{month} {date}</div>
      </div>
      <div className="w-full grid grid-cols-3 gap-2 px-1 pb-2">
        <div className="glass rounded-2xl p-2 flex flex-col items-center justify-center cursor-pointer active:scale-95 transition" onClick={onOpenApps}>
          <span className="text-lg">❤️</span><span className="text-xs font-semibold mt-0.5">72</span><span className="text-[9px] text-white/50">BPM</span>
        </div>
        <div className="glass rounded-2xl p-2 flex flex-col items-center justify-center cursor-pointer active:scale-95 transition" onClick={onOpenApps}>
          <span className="text-lg">👟</span><span className="text-xs font-semibold mt-0.5">6.8k</span><span className="text-[9px] text-white/50">Steps</span>
        </div>
        <div className="glass rounded-2xl p-2 flex flex-col items-center justify-center cursor-pointer active:scale-95 transition relative" onClick={onOpenNotifications}>
          <span className="text-lg">🔔</span><span className="text-xs font-semibold mt-0.5">3</span><span className="text-[9px] text-white/50">Alerts</span>
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
        </div>
      </div>
      <div className="w-10 h-1 rounded-full bg-white/30 mb-1 cursor-pointer" onClick={onOpenApps} />
    </div>
  );
}
