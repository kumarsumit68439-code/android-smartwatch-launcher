"use client";
import { BrandConfig, WatchShape } from "@/lib/types";

interface Props {
  brand: BrandConfig;
  shape: WatchShape;
  onShapeChange: (s: WatchShape) => void;
  onBack: () => void;
}

export default function SettingsScreen({ brand, shape, onShapeChange, onBack }: Props) {
  const items = [
    { label: "Display", value: "Always On", icon: "🖥️" },
    { label: "Sound & Vibration", value: "On", icon: "🔊" },
    { label: "Battery", value: "78%", icon: "🔋" },
    { label: "Connectivity", value: "Bluetooth On", icon: "📶" },
    { label: "About Watch", value: brand.fullName, icon: "ℹ️" },
  ];
  return (
    <div className="w-full h-full flex flex-col p-3 overflow-hidden">
      <div className="flex items-center justify-between mb-3">
        <button onClick={onBack} className="text-white/70 text-sm">← Back</button>
        <span className="text-xs text-white/50 uppercase tracking-wider">Settings</span>
        <div className="w-10" />
      </div>
      <div className="glass rounded-2xl p-3 mb-3">
        <div className="text-xs text-white/60 mb-2">Watch Shape</div>
        <div className="flex gap-2">
          <button onClick={() => onShapeChange("round")} className={`flex-1 py-2 rounded-xl text-xs font-medium ${shape === "round" ? "text-black" : "bg-white/10 text-white/70"}`} style={shape === "round" ? { background: brand.color } : undefined}>Round</button>
          <button onClick={() => onShapeChange("square")} className={`flex-1 py-2 rounded-xl text-xs font-medium ${shape === "square" ? "text-black" : "bg-white/10 text-white/70"}`} style={shape === "square" ? { background: brand.color } : undefined}>Square</button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto space-y-1.5 pb-2">
        {items.map((item) => (
          <div key={item.label} className="glass rounded-xl px-3 py-2.5 flex items-center gap-3">
            <span className="text-lg">{item.icon}</span>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium">{item.label}</div>
              <div className="text-[10px] text-white/40 truncate">{item.value}</div>
            </div>
            <span className="text-white/30 text-sm">›</span>
          </div>
        ))}
      </div>
    </div>
  );
}
