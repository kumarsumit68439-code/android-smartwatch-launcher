"use client";

import { useState } from "react";
import { Brand, BRANDS } from "@/lib/types";
import WatchSimulator from "@/components/WatchSimulator";

export default function Home() {
  const [activeBrand, setActiveBrand] = useState<Brand | null>(null);

  return (
    <div className="min-h-screen bg-black text-white">
      <main className="max-w-lg mx-auto px-4 py-10">
        <header className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-white/50 mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Live Simulator
          </div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">
            Android Smartwatch
            <span className="block bg-gradient-to-r from-cyan-400 via-white to-orange-400 bg-clip-text text-transparent">
              Launcher
            </span>
          </h1>
          <p className="text-white/45 text-sm">
            Samsung · boAt · Fire-Boltt — click to launch with SIM setup
          </p>
        </header>

        <div className="flex flex-col gap-4 mb-12">
          {(Object.keys(BRANDS) as Brand[]).map((id) => {
            const brand = BRANDS[id];
            return (
              <button
                key={id}
                onClick={() => setActiveBrand(id)}
                className="w-full rounded-2xl p-4 text-left border border-white/10 active:scale-[0.98] transition"
                style={{ background: `linear-gradient(135deg, ${brand.color}22 0%, #111 70%)` }}
              >
                <div className="flex items-center gap-4">
                  <div className="w-16 h-[72px] rounded-[18px] p-[3px] shrink-0" style={{ background: `linear-gradient(145deg, ${brand.bezel}, #666)` }}>
                    <div className="w-full h-full rounded-[15px] bg-black flex flex-col items-center justify-center">
                      <div className="text-sm font-light tracking-tight">14:32</div>
                      <div className="text-[8px] text-white/40">SAT 5</div>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-lg font-semibold">{brand.name}</div>
                    <div className="text-xs text-white/45 truncate">{brand.description}</div>
                    <div className="inline-block mt-2 text-[11px] font-semibold px-3 py-1 rounded-full text-black" style={{ background: brand.color }}>
                      Launch Watch →
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <footer className="text-center text-white/25 text-xs pb-8">
          <p>Next.js · Supabase · Vercel</p>
          <a href="https://github.com/kumarsumit68439-code/android-smartwatch-launcher" className="underline text-white/40" target="_blank" rel="noreferrer">
            android-smartwatch-launcher
          </a>
        </footer>
      </main>

      {activeBrand && (
        <WatchSimulator brandId={activeBrand} onClose={() => setActiveBrand(null)} />
      )}
    </div>
  );
}
