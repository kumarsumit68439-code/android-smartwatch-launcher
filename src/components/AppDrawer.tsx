"use client";

import { APPS, BrandConfig, Screen } from "@/lib/types";

interface Props {
  brand: BrandConfig;
  onSelect: (screen: Screen | string) => void;
  onBack: () => void;
}

const LAUNCHABLE = new Set([
  "health",
  "weather",
  "music",
  "notifications",
  "settings",
  "playstore",
  "chrome",
  "youtube",
  "whatsapp",
  "dialer",
]);

export default function AppDrawer({ brand, onSelect, onBack }: Props) {
  return (
    <div className="w-full h-full flex flex-col p-3 overflow-hidden">
      <div className="flex items-center justify-between mb-3 px-1">
        <button onClick={onBack} className="text-white/70 text-sm active:opacity-60">
          ← Back
        </button>
        <span className="text-xs text-white/50 uppercase tracking-wider">Apps</span>
        <div className="w-10" />
      </div>
      <div className="flex-1 overflow-y-auto grid grid-cols-3 gap-3 content-start pb-4">
        {APPS.map((app) => (
          <button
            key={app.id}
            onClick={() => {
              if (LAUNCHABLE.has(app.id)) onSelect(app.id as Screen);
              else onSelect("face");
            }}
            className="flex flex-col items-center gap-1.5 active:scale-90 transition-transform"
          >
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-lg"
              style={{ background: `linear-gradient(145deg, ${app.color}cc, ${app.color}66)` }}
            >
              {app.icon}
            </div>
            <span className="text-[10px] text-white/80 font-medium">{app.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
