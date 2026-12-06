"use client";
import { BrandConfig } from "@/lib/types";
import ScreenHeader from "./ScreenHeader";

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
    <div className="w-full h-full flex flex-col overflow-hidden bg-black text-white">
      <ScreenHeader title="Health" onBack={onBack} titleColor="#fb7185" />
      <div className="flex-1 overflow-y-auto px-3 space-y-2 pb-5 min-h-0">
        {metrics.map((m) => (
          <div key={m.label} className="glass rounded-2xl px-3 py-2.5 flex items-center gap-2.5">
            <div className="text-xl shrink-0">{m.icon}</div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-baseline gap-1">
                <span className="text-[11px] text-white/70 truncate">{m.label}</span>
                <span className="text-[13px] font-semibold shrink-0">{m.value}<span className="text-[10px] text-white/60 ml-0.5">{m.unit}</span></span>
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
