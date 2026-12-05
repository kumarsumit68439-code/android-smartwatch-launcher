"use client";

import { APPS, BrandConfig, Screen } from "@/lib/types";

interface Props {
  brand: BrandConfig;
  onSelect: (screen: Screen | string) => void;
  onBack: () => void;
}

const LAUNCHABLE = new Set([
  "health", "weather", "music", "notifications", "settings",
  "playstore", "chrome", "youtube", "whatsapp", "dialer", "siri", "gemini",
]);

export default function AppDrawer({ onSelect, onBack }: Props) {
  return (
    <div className="w-full h-full flex flex-col bg-black overflow-hidden">
      <div className="flex-1 overflow-y-auto px-2 pt-2 pb-1 min-h-0">
        <div className="grid grid-cols-3 gap-x-1.5 gap-y-2.5 content-start">
          {APPS.map((app) => (
            <button
              key={app.id}
              onClick={() => {
                if (app.id === "spotify") onSelect("music");
                else if (LAUNCHABLE.has(app.id)) onSelect(app.id as Screen);
                else if (app.id === "instagram" || app.id === "facebook") onSelect("whatsapp");
                else if (["zomato","uber","blinkit","myntra","flipkart","ola","paytm","netflix","maps","google"].includes(app.id)) onSelect("playstore");
                else onSelect("face");
              }}
              className="flex flex-col items-center gap-0.5 active:scale-90 transition-transform"
            >
              <div
                className="w-11 h-11 rounded-full flex items-center justify-center text-[18px] font-bold shadow border border-white/10"
                style={{
                  background: app.id === "uber" || app.id === "ola" ? "#1a1a1a" : app.id === "blinkit" ? "linear-gradient(145deg,#f8e71c,#e6c200)" : `linear-gradient(145deg, ${app.color}, ${app.color}aa)`,
                  color: app.id === "blinkit" ? "#111" : "#fff",
                }}
              >
                {app.icon}
              </div>
              <span className="text-[8px] text-white/80 font-medium truncate max-w-[52px] leading-tight">{app.label || app.name}</span>
            </button>
          ))}
        </div>
      </div>
      <button onClick={onBack} className="w-full flex justify-center py-1.5 shrink-0">
        <div className="w-7 h-1 rounded-full bg-white/30" />
      </button>
    </div>
  );
}
