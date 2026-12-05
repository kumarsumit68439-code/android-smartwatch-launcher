"use client";

import { useState } from "react";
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
  const screenW = isRound ? 280 : 268;
  const screenH = isRound ? 280 : 300;
  const radius = isRound ? "50%" : "22%";
  const outerRadius = isRound ? "50%" : "24%";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-b from-stone-200 via-stone-100 to-stone-300 p-4 animate-slide-up">
      <button onClick={onClose} className="absolute top-4 right-4 z-50 w-10 h-10 rounded-full bg-black/40 flex items-center justify-center text-white/90">✕</button>
      <div className="absolute top-4 left-4 z-50 text-black/60">
        <div className="text-xs font-medium uppercase tracking-widest">{brand.fullName}</div>
        {sim && <div className="text-[10px] text-green-700 mt-0.5 font-medium">📶 {sim.carrier} • {sim.type}</div>}
      </div>

      <div className="relative flex flex-col items-center scale-[0.95] sm:scale-100">
        <div className="w-[72px] h-14 rounded-t-lg relative z-0" style={{ background: `linear-gradient(180deg, ${brand.strap}ee, ${brand.strap})` }}>
          <div className="absolute inset-x-2 top-2 flex flex-col gap-1.5 items-center opacity-40">
            {[0,1,2].map(i => <div key={i} className="w-8 h-1.5 rounded-full bg-black/30" />)}
          </div>
        </div>

        <div className="relative z-10 flex items-center">
          <div className="absolute -left-[3.5rem] top-1/2 z-0" style={{ transform: "translateY(-50%) rotate(-8deg)" }}>
            <div className="w-12 h-8 rounded-sm bg-gradient-to-r from-amber-600 to-amber-500 border border-amber-700/50 shadow-md flex items-center justify-center relative overflow-hidden">
              <div className="absolute left-0.5 top-0.5 bottom-0.5 w-3 bg-amber-300/40 rounded-sm" />
              <span className="text-[7px] font-bold text-white leading-tight text-center pl-2">4G<br/>LTE</span>
            </div>
          </div>

          <div className="relative p-[10px] shadow-2xl" style={{
            borderRadius: outerRadius,
            background: `linear-gradient(145deg, ${brand.bezel}, #8a8a8a 40%, #5a5a5a)`,
            boxShadow: "0 0 0 1px rgba(255,255,255,0.35), 0 0 0 3px rgba(0,0,0,0.25), 0 20px 40px rgba(0,0,0,0.45), inset 0 1px 2px rgba(255,255,255,0.5)",
          }}>
            <div className="p-[3px] bg-black" style={{ borderRadius: radius }}>
              <div className="relative overflow-hidden bg-black" style={{ width: screenW, height: screenH, borderRadius: radius }}>
                {renderScreen()}
              </div>
            </div>
            <button type="button" className="absolute right-0 top-[32%] translate-x-[55%] w-4 h-9 rounded-full cursor-pointer" style={{ background: "linear-gradient(90deg, #bbb, #eee 40%, #999)", boxShadow: "2px 0 4px rgba(0,0,0,0.35)" }} onClick={() => setScreen("apps")} aria-label="Crown" />
            <div className="absolute right-0 top-[55%] translate-x-[40%] w-3 h-6 rounded-sm" style={{ background: "linear-gradient(90deg, #888, #ccc)" }} />
          </div>
        </div>

        <div className="w-[72px] h-16 rounded-b-lg relative z-0 -mt-0.5" style={{ background: `linear-gradient(0deg, ${brand.strap}cc, ${brand.strap})` }}>
          <div className="absolute inset-x-2 bottom-3 flex flex-col gap-1.5 items-center opacity-40">
            {[0,1,2,3].map(i => <div key={i} className="w-8 h-1.5 rounded-full bg-black/30" />)}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap justify-center gap-2 max-w-sm">
          {["apps","face","siri","gemini","playstore","dialer"].map((id) => (
            <button key={id} onClick={() => setScreen(id as Screen)} className={`px-2.5 py-1.5 rounded-full text-[10px] shadow ${screen === id ? "text-white font-medium" : "bg-white/80 text-black/70"}`} style={screen === id ? { background: brand.color } : undefined}>
              {id === "apps" ? "Apps" : id === "face" ? "Face" : id === "siri" ? "Siri" : id === "gemini" ? "Gemini" : id === "playstore" ? "Play" : "Phone"}
            </button>
          ))}
          <button onClick={() => setShape(shape === "round" ? "square" : "round")} className="px-2.5 py-1.5 rounded-full text-[10px] bg-white/80 text-black/70">{shape === "round" ? "◯ Round" : "▢ Square"}</button>
        </div>
      </div>
    </div>
  );
}
