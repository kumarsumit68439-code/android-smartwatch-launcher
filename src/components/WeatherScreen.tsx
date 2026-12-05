"use client";
import { BrandConfig } from "@/lib/types";

interface Props { brand: BrandConfig; onBack: () => void; }

const hourly = [
  { time: "Now", temp: 28, icon: "☀️" },
  { time: "1PM", temp: 29, icon: "☀️" },
  { time: "2PM", temp: 30, icon: "⛅" },
  { time: "3PM", temp: 29, icon: "⛅" },
  { time: "4PM", temp: 27, icon: "🌤️" },
];

export default function WeatherScreen({ brand, onBack }: Props) {
  return (
    <div className="w-full h-full flex flex-col p-3 overflow-hidden">
      <div className="flex items-center justify-between mb-2">
        <button onClick={onBack} className="text-white/70 text-sm">← Back</button>
        <span className="text-xs text-white/50 uppercase tracking-wider">Weather</span>
        <div className="w-10" />
      </div>
      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="text-5xl mb-1">☀️</div>
        <div className="text-4xl font-light">28°</div>
        <div className="text-sm text-white/60 mt-1">New Delhi</div>
        <div className="text-xs text-white/40 mt-0.5">Sunny • Feels 31°</div>
        <div className="w-full mt-6 flex justify-between px-1">
          {hourly.map((h) => (
            <div key={h.time} className="flex flex-col items-center gap-1">
              <span className="text-[10px] text-white/50">{h.time}</span>
              <span className="text-lg">{h.icon}</span>
              <span className="text-xs font-medium">{h.temp}°</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
