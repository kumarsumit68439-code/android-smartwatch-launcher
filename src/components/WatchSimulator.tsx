"use client";

import { useState, useEffect } from "react";
import { Brand, BRANDS, Screen, WatchShape, SimInfo } from "@/lib/types";
import WatchFace from "./WatchFace";
import AppDrawer from "./AppDrawer";
import HealthScreen from "./HealthScreen";
import NotificationsScreen from "./NotificationsScreen";
import WeatherScreen from "./WeatherScreen";
import MusicScreen from "./MusicScreen";
import SettingsScreen from "./SettingsScreen";
import SimSetup from "./SimSetup";
import PlayStoreScreen from "./PlayStoreScreen";
import ChromeScreen from "./ChromeScreen";
import YouTubeScreen from "./YouTubeScreen";
import WhatsAppScreen from "./WhatsAppScreen";
import DialerScreen from "./DialerScreen";
import SiriScreen from "./SiriScreen";
import GeminiScreen from "./GeminiScreen";

interface Props { brandId: Brand; onClose: () => void; }

export default function WatchSimulator({ brandId, onClose }: Props) {
  const brand = BRANDS[brandId];
  const [shape, setShape] = useState<WatchShape>("square");
  const [screen, setScreen] = useState<Screen>("sim");
  const [sim, setSim] = useState<SimInfo | null>(null);
  const [simDone, setSimDone] = useState(false);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  const goHome = () => setScreen("apps");

  const handleSimComplete = (s: SimInfo | null) => {
    setSim(s);
    setSimDone(true);
    setScreen("apps");
  };

  const renderScreen = () => {
    if (!simDone && screen === "sim") return <SimSetup brand={brand} onComplete={handleSimComplete} />;
    switch (screen) {
      case "apps": return <AppDrawer brand={brand} onSelect={(s) => setScreen(s as Screen)} onBack={() => setScreen("face")} />;
      case "health": return <HealthScreen brand={brand} onBack={goHome} />;
      case "notifications": return <NotificationsScreen brand={brand} onBack={goHome} />;
      case "weather": return <WeatherScreen brand={brand} onBack={goHome} />;
      case "music": return <MusicScreen brand={brand} onBack={goHome} />;
      case "settings": return <SettingsScreen brand={brand} shape={shape} onShapeChange={setShape} onBack={goHome} />;
      case "playstore": return <PlayStoreScreen brand={brand} onBack={goHome} />;
      case "chrome": return <ChromeScreen brand={brand} onBack={goHome} />;
      case "youtube": return <YouTubeScreen brand={brand} onBack={goHome} />;
      case "whatsapp": return <WhatsAppScreen brand={brand} onBack={goHome} />;
      case "dialer": return <DialerScreen brand={brand} onBack={goHome} simCarrier={sim?.carrier} />;
      case "siri": return <SiriScreen brand={brand} onBack={goHome} />;
      case "gemini": return <GeminiScreen brand={brand} onBack={goHome} />;
      case "sim": return <SimSetup brand={brand} onComplete={handleSimComplete} />;
      default:
        return <WatchFace brand={brand} shape={shape} onOpenApps={() => setScreen("apps")} onOpenNotifications={() => setScreen("notifications")} onOpenQuick={() => setScreen("apps")} />;
    }
  };

  const isRound = shape === "round";
  const dispW = isRound ? 240 : 228;
  const dispH = isRound ? 240 : 260;
  const innerR = isRound ? 9999 : 36;
  const outerR = isRound ? 9999 : 42;

  return (
    <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-black" style={{ isolation: "isolate" }}>
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-4 py-3">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold text-white/80 truncate">{brand.fullName}</div>
          {sim && <div className="text-[10px] text-emerald-400 truncate">📶 {sim.carrier} · {sim.type}</div>}
        </div>
        <button onClick={onClose} className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white text-lg shrink-0" aria-label="Close">×</button>
      </div>

      <div className="relative flex flex-col items-center mt-8">
        <div className="w-14 h-10 rounded-t-md" style={{ background: brand.strap }} />

        <div className="relative flex items-center justify-center">
          <div className="absolute left-0 z-0 pointer-events-none" style={{ transform: "translateX(-100%) translateX(-6px) rotate(-6deg)" }}>
            <div className="w-10 h-7 rounded-[3px] bg-gradient-to-br from-amber-500 to-amber-700 border border-amber-800/60 flex items-center justify-center shadow-md">
              <span className="text-[6px] font-bold text-white leading-none text-center">4G<br/>LTE</span>
            </div>
          </div>

          <div className="relative z-10 p-2" style={{
            borderRadius: outerR,
            background: "linear-gradient(145deg, #e8e8e8 0%, #9a9a9a 45%, #5c5c5c 100%)",
            boxShadow: "0 12px 28px rgba(0,0,0,0.55), inset 0 1px 1px rgba(255,255,255,0.55)",
          }}>
            <div className="p-[2px] bg-black" style={{ borderRadius: innerR }}>
              <div className="relative bg-black overflow-hidden" style={{ width: dispW, height: dispH, borderRadius: Math.max(innerR - 4, 0), contain: "strict" }}>
                <div className="absolute inset-0 overflow-hidden text-white">{renderScreen()}</div>
              </div>
            </div>
            <button type="button" onClick={() => setScreen("apps")} className="absolute right-0 top-[30%] w-3.5 h-8 rounded-full -mr-[7px]" style={{ background: "linear-gradient(90deg,#ccc,#f0f0f0 50%,#999)", boxShadow: "2px 0 4px rgba(0,0,0,0.4)" }} aria-label="Crown" />
          </div>
        </div>

        <div className="w-14 h-12 rounded-b-md" style={{ background: brand.strap }} />
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-1.5 px-3 max-w-sm">
        {([["apps","Apps"],["face","Face"],["siri","Siri"],["gemini","Gemini"],["playstore","Play"],["dialer","Phone"]] as const).map(([id, label]) => (
          <button key={id} onClick={() => setScreen(id as Screen)} className="px-2.5 py-1.5 rounded-full text-[10px] font-medium" style={screen === id ? { background: brand.color, color: "#000" } : { background: "rgba(255,255,255,0.12)", color: "#ddd" }}>{label}</button>
        ))}
        <button onClick={() => setShape(shape === "round" ? "square" : "round")} className="px-2.5 py-1.5 rounded-full text-[10px] bg-white/10 text-white/70">{shape === "round" ? "◯ Round" : "▢ Square"}</button>
      </div>
    </div>
  );
}
