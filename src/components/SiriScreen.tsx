"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { BrandConfig } from "@/lib/types";
import ScreenHeader from "./ScreenHeader";
import { handleMusicIntent, useMusicPlayer } from "./MusicPlayerContext";

interface Props { brand: BrandConfig; onBack: () => void; }
type Msg = { role: "user" | "assistant"; content: string };

function speak(text: string) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 1;
  window.speechSynthesis.speak(u);
}

export default function SiriScreen({ onBack }: Props) {
  const music = useMusicPlayer();
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", content: "Hi, I'm Siri. Try: play Kesariya from YouTube" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);
  const recogRef = useRef<any>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendText = useCallback(async (text: string) => {
    const t = text.trim();
    if (!t || loading) return;
    setInput("");
    const next: Msg[] = [...messages, { role: "user", content: t }];
    setMessages(next);
    setLoading(true);
    try {
      const musicReply = await handleMusicIntent(t, music);
      if (musicReply) {
        setMessages((m) => [...m, { role: "assistant", content: musicReply }]);
        if (voiceOn) speak(musicReply);
        return;
      }
      const res = await fetch("/api/siri", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: t,
          history: next.slice(0, -1).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      const reply = data.reply || data.error || "Sorry, something went wrong.";
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
      if (voiceOn) speak(reply);
    } catch {
      const reply = "I can't reach the network right now.";
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
      if (voiceOn) speak(reply);
    } finally {
      setLoading(false);
    }
  }, [messages, loading, voiceOn, music]);

  const startListen = () => {
    const SR = typeof window !== "undefined" ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition : undefined;
    if (!SR) {
      setMessages((m) => [...m, { role: "assistant", content: "Voice not supported. Type instead." }]);
      return;
    }
    const r = new SR();
    recogRef.current = r;
    r.lang = "en-IN";
    r.interimResults = false;
    r.onstart = () => setListening(true);
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    r.onresult = (ev: any) => {
      const text = ev.results[0]?.[0]?.transcript;
      if (text) sendText(text);
    };
    try { r.start(); } catch { setListening(false); }
  };

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", overflow: "hidden", background: "#000", color: "#fff" }}>
      <ScreenHeader
        title="Siri"
        icon="🎙️"
        onBack={onBack}
        right={<button type="button" onClick={() => setVoiceOn((v) => !v)} aria-label="Toggle voice" style={{ background: "none", border: "none", fontSize: 14, cursor: "pointer", padding: 0 }}>{voiceOn ? "🔊" : "🔇"}</button>}
      />
      <div style={{ flex: 1, overflowY: "auto", padding: "4px 14px", minHeight: 0 }}>
        {messages.map((m, i) => (
          <div key={i} style={{
            maxWidth: "90%", borderRadius: 12, padding: "6px 9px", marginBottom: 6, fontSize: 11, lineHeight: 1.4, wordBreak: "break-word",
            marginLeft: m.role === "user" ? "auto" : 0, marginRight: m.role === "user" ? 0 : "auto",
            background: m.role === "user" ? "linear-gradient(135deg,#c0c0c8,#e8e8ec)" : "rgba(255,255,255,0.1)",
            color: m.role === "user" ? "#000" : "rgba(255,255,255,0.92)",
          }}>{m.content}</div>
        ))}
        {loading && <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", marginBottom: 6 }}>Siri is thinking…</div>}
        <div ref={bottomRef} />
      </div>
      <div style={{ display: "flex", gap: 4, padding: "6px 34px 16px", alignItems: "center", flexShrink: 0 }}>
        <button type="button" onClick={listening ? () => { try { recogRef.current?.stop(); } catch {} setListening(false); } : startListen} aria-label="Mic"
          style={{ width: 30, height: 30, borderRadius: "50%", border: "none", cursor: "pointer", flexShrink: 0, background: listening ? "#ef4444" : "linear-gradient(135deg,#a8b5c4,#6b7a8f)", color: "#000", fontSize: 13, padding: 0 }}>
          {listening ? "■" : "🎤"}
        </button>
        <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && sendText(input)}
          placeholder={listening ? "Listening…" : "Ask Siri…"}
          style={{ flex: 1, minWidth: 0, background: "rgba(255,255,255,0.12)", border: "none", borderRadius: 999, padding: "6px 10px", fontSize: 11, color: "#fff", outline: "none" }} />
        <button type="button" onClick={() => sendText(input)} disabled={loading || !input.trim()} aria-label="Send"
          style={{ width: 30, height: 30, borderRadius: "50%", border: "none", cursor: "pointer", flexShrink: 0, background: "linear-gradient(135deg,#a8b5c4,#6b7a8f)", color: "#000", padding: 0, opacity: loading || !input.trim() ? 0.4 : 1 }}>↑</button>
      </div>
    </div>
  );
}
