"use client";

import { useState } from "react";
import { BrandConfig, CONTACTS } from "@/lib/types";

interface Props {
  brand: BrandConfig;
  onBack: () => void;
  simCarrier?: string | null;
}

export default function DialerScreen({ brand, onBack, simCarrier }: Props) {
  const [tab, setTab] = useState<"contacts" | "keypad">("contacts");
  const [digits, setDigits] = useState("");
  const [calling, setCalling] = useState<string | null>(null);

  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];

  const startCall = (name: string, num: string) => {
    setCalling(`${name} • ${num}`);
    setTimeout(() => setCalling(null), 3000);
  };

  if (calling) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-4">
        <div className="text-3xl mb-3 animate-pulse">📞</div>
        <div className="text-xs font-medium text-center">{calling}</div>
        <div className="text-[10px] text-white/40 mt-1">{simCarrier ? `via ${simCarrier}` : "Calling..."}</div>
        <button onClick={() => setCalling(null)} className="mt-6 w-12 h-12 rounded-full bg-red-500 flex items-center justify-center text-lg">📵</button>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col p-2 overflow-hidden">
      <div className="flex items-center justify-between mb-2 px-1">
        <button onClick={onBack} className="text-white/70 text-sm">←</button>
        <span className="text-[11px] font-semibold">Phone</span>
        <div className="w-6" />
      </div>
      <div className="flex gap-1 mb-2 px-1">
        <button onClick={() => setTab("contacts")} className={`flex-1 py-1 rounded-lg text-[10px] ${tab === "contacts" ? "text-black font-medium" : "bg-white/10 text-white/60"}`} style={tab === "contacts" ? { background: brand.color } : undefined}>Contacts</button>
        <button onClick={() => setTab("keypad")} className={`flex-1 py-1 rounded-lg text-[10px] ${tab === "keypad" ? "text-black font-medium" : "bg-white/10 text-white/60"}`} style={tab === "keypad" ? { background: brand.color } : undefined}>Keypad</button>
      </div>
      {tab === "contacts" ? (
        <div className="flex-1 overflow-y-auto space-y-1 pb-2">
          {CONTACTS.map((c, i) => (
            <button key={i} onClick={() => startCall(c.name, c.number)} className="w-full glass rounded-xl px-2.5 py-2 flex items-center gap-2.5 active:scale-[0.98] transition text-left">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0" style={{ background: brand.color }}>{c.avatar}</div>
              <div className="flex-1 min-w-0">
                <div className="text-[11px] font-medium truncate">{c.name}</div>
                <div className="text-[9px] text-white/40">{c.number}</div>
              </div>
              <span className="text-green-400 text-sm">📞</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="flex-1 flex flex-col">
          <div className="text-center text-lg font-light tracking-widest py-2 min-h-[36px]">{digits || " "}</div>
          <div className="grid grid-cols-3 gap-1.5 px-2 flex-1 content-center">
            {keys.map((k) => (
              <button key={k} onClick={() => setDigits((d) => d + k)} className="aspect-square rounded-full bg-white/10 flex items-center justify-center text-sm font-medium active:bg-white/20">{k}</button>
            ))}
          </div>
          <div className="flex justify-center gap-4 py-2">
            <button onClick={() => setDigits((d) => d.slice(0, -1))} className="text-xs text-white/50">⌫</button>
            <button onClick={() => digits && startCall("Unknown", digits)} className="w-11 h-11 rounded-full bg-green-500 flex items-center justify-center text-lg">📞</button>
          </div>
        </div>
      )}
    </div>
  );
}
