"use client";
import { BrandConfig } from "@/lib/types";

interface Props { brand: BrandConfig; onBack: () => void; }

const metrics = [
  { label: "Heart Rate", value: "72", unit: "BPM", icon: "❤️", progress: 65 },
  { label: "Steps", value: "6,842", unit: "steps", icon: "👟", progress: 68 },
  { label: "SpO2", value: "98", unit: "%", icon: "🫁", progress: 98 },
  { label: "Sleep", value: "6.5", unit: "hrs", icon: "😴", progress: 81 },
  { label: "Calories", value: "420", unit: "kcal", icon: "🔥", progress: 55 },
  { label: "Stress", value: "Low", unit: "", icon: "🧘", progress: 30 },
];

export default function HealthScreen({ brand, onBack }: Props) {
  return (
    <div className="w-full h-full flex flex-col p-3 overflow-hidden">
      <div className="flex items-center justify-between mb-3">
        <button onClick={onBack} className="text-white/70 text-sm">← Back</button>
        <span className="text-xs text-white/50 uppercase tracking-wider">Health</span>
        <div className="w-10" />
      </div>
      <div className="flex-1 overflow-y-auto space-y-2.5 pb-2">
        {metrics.map((m) => (
          <div key={m.label} className="glass rounded-2xl p-3 flex items-center gap-3">
            <div className="text-2xl">{m.icon}</div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-baseline">
                <span className="text-xs text-white/60">{m.label}</span>
                <span className="text-sm font-semibold">{m.value}<span className="text-[10px] text-white/50 ml-0.5">{m.unit}</span></span>
              </div>
              <div className="mt-1.5 h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${m.progress}%`, background: `linear-gradient(90deg, ${brand.color}, ${brand.accent})` }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
