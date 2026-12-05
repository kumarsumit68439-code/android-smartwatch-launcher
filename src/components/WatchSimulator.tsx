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
  const [shape, setShape] = useState<WatchShape>("round");
  const [screen, setScreen] = useState<Screen>("sim");
  const [sim, setSim] = useState<SimInfo | null>(null);
  const [simDone, setSimDone] = useState(false);
  const isRound = shape === "round";
  const goHome = () => setScreen("face");

  const handleSimComplete = (s: SimInfo | null) => {
    setSim(s);
    setSimDone(true);
    setScreen("face");
  };

  const renderScreen = () => {
    if (!simDone && screen === "sim") return <SimSetup brand={brand} onComplete={handleSimComplete} />;
    switch (screen) {
      case "apps": return <AppDrawer brand={brand} onSelect={(s) => setScreen(s as Screen)} onBack={goHome} />;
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-slide-up">
      <button onClick={onClose} className="absolute top-4 right-4 z-50 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white/80 hover:bg-white/20 transition">✕</button>
      <div className="absolute top-4 left-4 z-50">
        <div className="text-xs text-white/50 uppercase tracking-widest">{brand.fullName}</div>
        {sim && <div className="text-[10px] text-green-400/80 mt-0.5">📶 {sim.carrier} • {sim.type}</div>}
      </div>
      <div className="relative flex flex-col items-center">
        <div className="w-16 h-10 rounded-t-lg" style={{ background: `linear-gradient(180deg, ${brand.bezel}, #111)` }} />
        <div className={`relative p-3 shadow-2xl ${isRound ? "rounded-full" : "rounded-[32%]"}`} style={{ background: `linear-gradient(145deg, ${brand.bezel}, #0d0d0d)`, boxShadow: `0 0 0 4px ${brand.color}33, 0 25px 50px -12px rgba(0,0,0,0.8)` }}>
          <div className={`relative overflow-hidden bg-black ${isRound ? "rounded-full" : "rounded-[28%]"}`} style={{ width: isRound ? 280 : 260, height: isRound ? 280 : 300 }}>
            {renderScreen()}
          </div>
          <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-3 h-8 rounded-r-md cursor-pointer" style={{ background: brand.bezel }} onClick={() => setScreen(screen === "face" || screen === "sim" ? "apps" : "face")} />
        </div>
        <div className="w-16 h-10 rounded-b-lg" style={{ background: `linear-gradient(0deg, ${brand.bezel}, #111)` }} />
        <div className="mt-6 flex flex-wrap justify-center gap-2 max-w-sm">
          {["face", "apps", "siri", "gemini", "playstore", "dialer"].map((id) => (
            <button key={id} onClick={() => setScreen(id as Screen)} className={`px-2.5 py-1.5 rounded-full text-[10px] transition ${screen === id ? "text-black font-medium" : "bg-white/10 text-white/70"}`} style={screen === id ? { background: brand.color } : undefined}>
              {id === "face" ? "Face" : id === "apps" ? "Apps" : id === "siri" ? "Siri" : id === "gemini" ? "Gemini" : id === "playstore" ? "Play" : "Phone"}
            </button>
          ))}
          <button onClick={() => setShape(shape === "round" ? "square" : "round")} className="px-2.5 py-1.5 rounded-full text-[10px] bg-white/10 text-white/70">{shape === "round" ? "◯" : "▢"}</button>
        </div>
      </div>
    </div>
  );
}
