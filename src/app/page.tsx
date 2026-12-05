"use client";

import { useState } from "react";
import { Brand, BRANDS } from "@/lib/types";
import WatchSimulator from "@/components/WatchSimulator";

export default function Home() {
  const [activeBrand, setActiveBrand] = useState<Brand | null>(null);

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-600/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-red-600/10 blur-[100px]" />
        <div className="absolute top-[40%] right-[20%] w-[30%] h-[30%] rounded-full bg-orange-500/10 blur-[80px]" />
      </div>
      <main className="relative z-10 max-w-5xl mx-auto px-4 py-12 md:py-20">
        <header className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-white/60 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            Live Simulator • Supabase Ready
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            Android Smartwatch<br />
            <span className="bg-gradient-to-r from-cyan-400 via-white to-orange-400 bg-clip-text text-transparent">Launcher</span>
          </h1>
          <p className="text-white/50 max-w-xl mx-auto text-lg">
            Experience realistic Samsung, boAt & Fire-Boltt smartwatch UI. Click any brand to launch with SIM setup.
          </p>
        </header>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {(Object.keys(BRANDS) as Brand[]).map((id) => {
            const brand = BRANDS[id];
            return (
              <button key={id} onClick={() => setActiveBrand(id)} className="group relative overflow-hidden rounded-3xl p-6 text-left transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] border border-white/10 hover:border-white/20" style={{ background: `linear-gradient(160deg, ${brand.color}18 0%, #0a0a0a 60%)` }}>
                <div className="relative z-10">
                  <div className="flex justify-center mb-6">
                    <div className="w-28 h-28 rounded-full p-2 shadow-xl" style={{ background: `linear-gradient(145deg, ${brand.bezel}, #111)`, boxShadow: `0 0 0 2px ${brand.color}44` }}>
                      <div className="w-full h-full rounded-full bg-black flex flex-col items-center justify-center">
                        <div className="text-2xl font-light tracking-tighter">14:32</div>
                        <div className="text-[9px] text-white/40 mt-0.5">SAT 5</div>
                      </div>
                    </div>
                  </div>
                  <h2 className="text-xl font-semibold mb-1">{brand.name}</h2>
                  <p className="text-sm text-white/50 mb-4 line-clamp-2">{brand.description}</p>
                  <div className="inline-flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-full" style={{ background: brand.color, color: "#000" }}>
                    Launch Watch →
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        <footer className="text-center text-white/30 text-sm">
          <p>Built with Next.js • Supabase • Vercel ready</p>
          <p className="mt-1 text-xs">
            <a href="https://github.com/kumarsumit68439-code/android-smartwatch-launcher" target="_blank" rel="noopener noreferrer" className="underline hover:text-white/60">android-smartwatch-launcher</a>
          </p>
        </footer>
      </main>
      {activeBrand && <WatchSimulator brandId={activeBrand} onClose={() => setActiveBrand(null)} />}
    </div>
  );
}
