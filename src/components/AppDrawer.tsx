"use client";

import { APPS, BrandConfig, Screen } from "@/lib/types";

interface Props {
  brand: BrandConfig;
  onSelect: (screen: Screen | string) => void;
  onBack: () => void;
}

const LAUNCHABLE = new Set([
  "health", "weather", "music", "notifications", "settings",
  "playstore", "chrome", "youtube", "whatsapp", "dialer", "siri", "gemini", "maps",
]);

export default function AppDrawer({ onSelect, onBack }: Props) {
  const handle = (id: string) => {
    if (id === "spotify") onSelect("music");
    else if (LAUNCHABLE.has(id)) onSelect(id as Screen);
    else if (id === "instagram" || id === "facebook") onSelect("whatsapp");
    else if (["zomato", "uber", "blinkit", "myntra", "flipkart", "ola", "paytm", "netflix", "google"].includes(id))
      onSelect("playstore");
    else onSelect("face");
  };

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#000", overflow: "hidden", color: "#fff" }}>
      <div style={{ flex: 1, overflowY: "auto", padding: "8px 6px 4px", minHeight: 0 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px 4px", justifyItems: "center" }}>
          {APPS.map((app) => {
            let bg = `linear-gradient(145deg, ${app.color}, ${app.color}99)`;
            let color = "#fff";
            if (app.id === "uber" || app.id === "ola") bg = "#1a1a1a";
            else if (app.id === "blinkit") { bg = "linear-gradient(145deg,#f8e71c,#e6c200)"; color = "#111"; }
            return (
              <button key={app.id} type="button" onClick={() => handle(app.id)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3, background: "transparent", border: "none", padding: 0, cursor: "pointer", width: "100%", maxWidth: 64 }}>
                <div style={{ width: 44, height: 44, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 700, background: bg, color, boxShadow: "0 2px 6px rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.12)" }}>
                  {app.icon}
                </div>
                <span style={{ fontSize: 8, color: "rgba(255,255,255,0.85)", fontWeight: 500, maxWidth: 52, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", lineHeight: 1.1 }}>
                  {app.label || app.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <button type="button" onClick={onBack} style={{ width: "100%", display: "flex", justifyContent: "center", padding: "8px 0", background: "transparent", border: "none", cursor: "pointer", flexShrink: 0 }}>
        <div style={{ width: 28, height: 4, borderRadius: 999, background: "rgba(255,255,255,0.3)" }} />
      </button>
    </div>
  );
}
