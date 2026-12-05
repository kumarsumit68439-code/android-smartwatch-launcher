"use client";

import { useState } from "react";
import { BrandConfig, SIM_OPTIONS, SimInfo } from "@/lib/types";

interface Props {
  brand: BrandConfig;
  onComplete: (sim: SimInfo | null) => void;
}

export default function SimSetup({ brand, onComplete }: Props) {
  const [selected, setSelected] = useState<number | null>(null);
  const [step, setStep] = useState<"select" | "inserting" | "done">("select");

  const handleInsert = () => {
    if (selected === null) return;
    setStep("inserting");
    setTimeout(() => {
      setStep("done");
      const opt = SIM_OPTIONS[selected];
      const sim: SimInfo = {
        id: `sim-${Date.now()}`,
        carrier: opt.carrier,
        type: opt.type,
        number: `+91 ${Math.floor(9000000000 + Math.random() * 999999999)}`,
        color: opt.color,
      };
      setTimeout(() => onComplete(sim), 1200);
    }, 1800);
  };

  if (step === "inserting") {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-4">
        <div className="text-4xl mb-4 animate-pulse">📶</div>
        <div className="text-sm font-medium mb-2">Inserting SIM...</div>
        <div className="w-32 h-1.5 bg-white/15 rounded-full overflow-hidden">
          <div className="h-full rounded-full w-full" style={{ background: `linear-gradient(90deg, ${brand.color}, ${brand.accent})` }} />
        </div>
        <div className="text-[10px] text-white/40 mt-3">
          {selected !== null ? SIM_OPTIONS[selected].carrier : ""} • {selected !== null ? SIM_OPTIONS[selected].type : ""}
        </div>
      </div>
    );
  }

  if (step === "done") {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-4">
        <div className="text-4xl mb-3">✅</div>
        <div className="text-sm font-medium">SIM Ready</div>
        <div className="text-[10px] text-white/50 mt-1">Network connected</div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col p-3 overflow-hidden">
      <div className="text-center mb-3">
        <div className="text-2xl mb-1">📶</div>
        <div className="text-xs font-semibold">Insert SIM Card</div>
        <div className="text-[10px] text-white/50 mt-0.5">Choose network for your watch</div>
      </div>
      <div className="flex-1 overflow-y-auto space-y-1.5 pb-2">
        {SIM_OPTIONS.map((sim, i) => (
          <button
            key={i}
            onClick={() => setSelected(i)}
            className={`w-full rounded-xl px-3 py-2.5 flex items-center gap-3 transition ${selected === i ? "ring-2" : "glass"}`}
            style={selected === i ? { background: `${sim.color}33` } : undefined}
          >
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0" style={{ background: sim.color }}>
              {sim.carrier.slice(0, 2).toUpperCase()}
            </div>
            <div className="flex-1 text-left min-w-0">
              <div className="text-xs font-medium truncate">{sim.carrier}</div>
              <div className="text-[10px] text-white/45">{sim.type}</div>
            </div>
            {selected === i && <span className="text-sm" style={{ color: brand.color }}>✓</span>}
          </button>
        ))}
      </div>
      <div className="flex gap-2 pt-2">
        <button onClick={() => onComplete(null)} className="flex-1 py-2 rounded-xl text-xs bg-white/10 text-white/70">Skip</button>
        <button
          onClick={handleInsert}
          disabled={selected === null}
          className="flex-1 py-2 rounded-xl text-xs font-medium disabled:opacity-40"
          style={{ background: selected !== null ? brand.color : "#333", color: selected !== null ? "#000" : "#888" }}
        >
          Insert SIM
        </button>
      </div>
    </div>
  );
}
