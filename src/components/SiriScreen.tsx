"use client";

import { useState, useRef, useEffect } from "react";
import { BrandConfig } from "@/lib/types";

interface Props { brand: BrandConfig; onBack: () => void; }
type Msg = { role: "user" | "assistant"; content: string };

export default function SiriScreen({ brand, onBack }: Props) {
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", content: "Hi, I'm Siri. How can I help you?" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    const next: Msg[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setLoading(true);
    try {
      const res = await fetch("/api/siri", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: next.slice(0, -1).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      setMessages((m) => [...m, { role: "assistant", content: data.reply || data.error || "Sorry, something went wrong." }]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", content: "I can't reach the network right now." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full h-full flex flex-col p-2 overflow-hidden">
      <div className="flex items-center justify-between mb-2 px-1">
        <button onClick={onBack} className="text-white/70 text-sm">←</button>
        <div className="flex items-center gap-1.5">
          <span className="text-sm">🎙️</span>
          <span className="text-[11px] font-semibold text-white/90">Siri</span>
        </div>
        <div className="w-6" />
      </div>
      <div className="flex-1 overflow-y-auto space-y-2 px-1 pb-2">
        {messages.map((m, i) => (
          <div key={i} className={`max-w-[90%] rounded-2xl px-2.5 py-1.5 text-[11px] leading-snug ${m.role === "user" ? "ml-auto text-black" : "mr-auto glass text-white/90"}`} style={m.role === "user" ? { background: "linear-gradient(135deg, #c0c0c8, #e8e8ec)" } : undefined}>
            {m.content}
          </div>
        ))}
        {loading && <div className="mr-auto glass rounded-2xl px-3 py-2 text-[11px] text-white/50 animate-pulse">Siri is thinking…</div>}
        <div ref={bottomRef} />
      </div>
      <div className="flex gap-1.5 items-center pt-1">
        <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Ask Siri…" className="flex-1 bg-white/10 rounded-full px-3 py-1.5 text-[11px] outline-none placeholder:text-white/30 min-w-0" />
        <button onClick={send} disabled={loading || !input.trim()} className="w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0 disabled:opacity-40" style={{ background: "linear-gradient(135deg, #a8b5c4, #6b7a8f)", color: "#000" }}>↑</button>
      </div>
    </div>
  );
}
