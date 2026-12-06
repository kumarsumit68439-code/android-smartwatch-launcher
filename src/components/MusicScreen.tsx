"use client";

import { useEffect, useRef, useState } from "react";
import { BrandConfig } from "@/lib/types";
import ScreenHeader from "./ScreenHeader";

interface Props { brand: BrandConfig; onBack: () => void; }

type Track = {
  id: string; name: string; artist: string; album?: string;
  image?: string | null; preview?: string | null; url?: string;
};

export default function MusicScreen({ onBack }: Props) {
  const [q, setQ] = useState("Arijit Singh");
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [playing, setPlaying] = useState<Track | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const search = async (query: string) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/spotify?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Spotify unavailable");
        setTracks([]);
      } else setTracks(data.tracks || []);
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { search(q); }, []);

  const playPreview = (t: Track) => {
    audioRef.current?.pause();
    audioRef.current = null;
    if (!t.preview) { setPlaying(t); return; }
    const a = new Audio(t.preview);
    audioRef.current = a;
    a.play().catch(() => {});
    setPlaying(t);
    a.onended = () => setPlaying(null);
  };

  const stop = () => {
    audioRef.current?.pause();
    audioRef.current = null;
    setPlaying(null);
  };

  return (
    <div className="w-full h-full flex flex-col overflow-hidden bg-black text-white">
      <ScreenHeader title="Spotify" icon="♪" onBack={onBack} titleColor="#4ade80" />
      <form className="px-4 pb-2 shrink-0" onSubmit={(e) => { e.preventDefault(); search(q); }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search songs…" className="w-full bg-white/10 rounded-full px-3 py-1.5 text-[11px] outline-none placeholder:text-white/40" />
      </form>
      {playing && (
        <div className="mx-3 mb-2 rounded-xl px-2 py-1.5 flex items-center gap-2 shrink-0 bg-green-500/20 border border-green-500/30">
          {playing.image && <img src={playing.image} alt="" className="w-8 h-8 rounded object-cover" />}
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-medium truncate">{playing.name}</div>
            <div className="text-[9px] text-white/60 truncate">{playing.artist}</div>
          </div>
          <button onClick={stop} aria-label="Stop" className="text-[12px] text-green-300 shrink-0 px-1">■</button>
        </div>
      )}
      <div className="flex-1 overflow-y-auto px-3 space-y-1.5 pb-5 min-h-0">
        {loading && <div className="text-[11px] text-white/50 text-center py-4">Loading…</div>}
        {error && (
          <div className="text-center py-3 px-2">
            <div className="text-[11px] text-red-300 mb-2">{error}</div>
            <button onClick={() => search(q)} className="text-[10px] px-3 py-1 rounded-full bg-white/10 text-white/80">Retry</button>
          </div>
        )}
        {!loading && !error && tracks.length === 0 && <div className="text-[11px] text-white/40 text-center py-4">No songs found</div>}
        {!loading && tracks.map((t) => (
          <button key={t.id} onClick={() => playPreview(t)} className="w-full rounded-xl bg-white/5 px-2 py-2 flex items-center gap-2 text-left active:scale-[0.98]">
            {t.image ? <img src={t.image} alt="" className="w-9 h-9 rounded object-cover shrink-0" /> : <div className="w-9 h-9 rounded bg-green-600/40 flex items-center justify-center text-sm shrink-0">♪</div>}
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-medium truncate">{t.name}</div>
              <div className="text-[9px] text-white/50 truncate">{t.artist}</div>
            </div>
            <span className="text-[11px] text-green-400 shrink-0">{t.preview ? "▶" : "↗"}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
