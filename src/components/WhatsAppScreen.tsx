"use client";

import { useState } from "react";
import { BrandConfig, CONTACTS } from "@/lib/types";
import ScreenHeader from "./ScreenHeader";

interface Props { brand: BrandConfig; onBack: () => void; }
type Msg = { from: "me" | "them"; text: string; time: string };

const SEED: Record<string, Msg[]> = {
  Mom: [
    { from: "them", text: "Beta, khana kha liya?", time: "9:12" },
    { from: "me", text: "Haan maa, abhi khaya", time: "9:14" },
  ],
  "Rahul Sharma": [
    { from: "them", text: "Meeting kab hai?", time: "Yesterday" },
    { from: "me", text: "3 baje office", time: "Yesterday" },
  ],
  "Priya Patel": [
    { from: "them", text: "Watch pe WhatsApp chal raha", time: "10:02" },
  ],
};

export default function WhatsAppScreen({ onBack }: Props) {
  const [chatWith, setChatWith] = useState<string | null>(null);
  const [messages, setMessages] = useState<Record<string, Msg[]>>(SEED);
  const [input, setInput] = useState("");

  const chats = CONTACTS.map((c) => {
    const list = messages[c.name] || [];
    const last = list[list.length - 1];
    return { name: c.name, avatar: c.avatar, last: last?.text || "Tap to chat", time: last?.time || "" };
  });

  const send = () => {
    if (!chatWith || !input.trim()) return;
    const now = new Date();
    const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, "0")}`;
    const msg: Msg = { from: "me", text: input.trim(), time };
    setMessages((m) => ({ ...m, [chatWith]: [...(m[chatWith] || []), msg] }));
    setInput("");
    setTimeout(() => {
      setMessages((m) => ({
        ...m,
        [chatWith]: [
          ...(m[chatWith] || []),
          { from: "them", text: "Got it on the watch!", time },
        ],
      }));
    }, 1200);
  };

  if (chatWith) {
    const list = messages[chatWith] || [];
    return (
      <div className="w-full h-full flex flex-col overflow-hidden bg-[#0b141a] text-white">
        <div className="flex items-center gap-2 bg-[#1f2c34] shrink-0" style={{ padding: "14px 36px 6px" }}>
          <button onClick={() => setChatWith(null)} aria-label="Back" className="w-7 h-7 rounded-full bg-white/10 text-white text-sm flex items-center justify-center shrink-0">←</button>
          <div className="w-7 h-7 rounded-full bg-emerald-600 flex items-center justify-center text-[10px] font-bold shrink-0">{chatWith.slice(0, 2).toUpperCase()}</div>
          <div className="min-w-0 flex-1">
            <div className="text-[12px] font-semibold truncate">{chatWith}</div>
            <div className="text-[9px] text-emerald-300/70">online</div>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1.5 min-h-0">
          {list.map((m, i) => (
            <div key={i} className={`max-w-[85%] rounded-lg px-2.5 py-1.5 text-[11px] leading-snug ${m.from === "me" ? "ml-auto bg-[#005c4b]" : "mr-auto bg-[#1f2c34]"}`}>
              {m.text}
              <div className="text-[8px] text-white/50 text-right mt-0.5">{m.time}</div>
            </div>
          ))}
        </div>
        <div className="flex gap-1.5 bg-[#1f2c34] shrink-0 items-center" style={{ padding: "6px 34px 16px" }}>
          <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Message" className="flex-1 bg-[#2a3942] rounded-full px-3 py-1.5 text-[11px] outline-none min-w-0 placeholder:text-white/40" />
          <button onClick={send} aria-label="Send" className="w-7 h-7 rounded-full bg-emerald-500 text-black text-xs font-bold shrink-0">➤</button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col overflow-hidden bg-[#0b141a] text-white">
      <div className="bg-[#1f2c34] shrink-0">
        <ScreenHeader title="WhatsApp" onBack={onBack} titleColor="#34d399" />
      </div>
      <div className="flex-1 overflow-y-auto min-h-0 pb-4">
        {chats.map((c) => (
          <button key={c.name} onClick={() => setChatWith(c.name)} className="w-full flex items-center gap-2 px-4 py-2 border-b border-white/5 text-left active:bg-white/5">
            <div className="w-9 h-9 rounded-full bg-emerald-700 flex items-center justify-center text-[11px] font-bold shrink-0">{c.avatar}</div>
            <div className="min-w-0 flex-1">
              <div className="flex justify-between gap-1">
                <span className="text-[12px] font-medium truncate">{c.name}</span>
                <span className="text-[9px] text-white/45 shrink-0">{c.time}</span>
              </div>
              <div className="text-[10px] text-white/55 truncate">{c.last}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
