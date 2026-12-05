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

export default function AppDrawer({ brand, onSelect, onBack }: Props) {
  return (
    <div className="w-full h-full flex flex-col bg-black overflow-hidden relative">
      <div className="flex-1 overflow-y-auto px-2.5 pt-3 pb-2">
        <div className="grid grid-cols-3 gap-x-2 gap-y-3 content-start">
          {APPS.map((app) => (
            <button
              key={app.id}
              onClick={() => {
                if (LAUNCHABLE.has(app.id)) onSelect(app.id as Screen);
                else if (app.id === "instagram" || app.id === "facebook")
                  onSelect("whatsapp");
                else if (
                  ["zomato","uber","blinkit","myntra","flipkart","ola","paytm","netflix","spotify","maps","google"].includes(app.id)
                )
                  onSelect("playstore");
                else onSelect("face");
              }}
              className="flex flex-col items-center gap-1 active:scale-90 transition-transform"
            >
              <div
                className="w-[52px] h-[52px] rounded-full flex items-center justify-center text-[22px] font-bold shadow-lg border border-white/10"
                style={{
                  background:
                    app.id === "uber" || app.id === "ola"
                      ? "#111"
                      : app.id === "blinkit"
                        ? "linear-gradient(145deg, #f8e71c, #e6c200)"
                        : `linear-gradient(145deg, ${app.color}, ${app.color}cc)`,
                  color: app.id === "blinkit" ? "#111" : "#fff",
                  textShadow: "0 1px 2px rgba(0,0,0,0.35)",
                }}
              >
                {app.icon}
              </div>
              <span className="text-[9px] text-white/85 font-medium truncate max-w-[56px] leading-tight">
                {app.label || app.name}
              </span>
            </button>
          ))}
        </div>
      </div>
      <button onClick={onBack} className="w-full flex justify-center pb-2 pt-1">
        <div className="w-8 h-1 rounded-full bg-white/35" />
      </button>
    </div>
  );
}
