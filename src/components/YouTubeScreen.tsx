"use client";

import { useEffect, useState } from "react";
import { BrandConfig } from "@/lib/types";
import ScreenHeader from "./ScreenHeader";

interface Props { brand: BrandConfig; onBack: () => void; }
type Video = { id: string; title: string; channel: string; thumb?: string };

export default function YouTubeScreen({ onBack }: Props) {
  const [q, setQ] = useState("smartwatch review");
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [active, setActive] = useState<Video | null>(null);

  const search = async (query: string) => {
    setLoading(true);
    setError("");
    setActive(null);
    try {
      const res = await fetch(`/api/youtube?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "YouTube unavailable");
        setVideos([]);
      } else setVideos(data.videos || []);
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { search(q); }, []);

  if (active) {
    return (
      <div className="w-full h-full flex flex-col overflow-hidden bg-black text-white">
        <ScreenHeader title="YouTube" icon="▶" onBack={() => setActive(null)} titleColor="#f87171" />
        <div className="flex-1 min-h-0 bg-black">
          <iframe title={active.title} src={`https://www.youtube.com/embed/${active.id}?autoplay=1&playsinline=1`} className="w-full h-full border-0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
        </div>
        <div className="px-5 pt-1.5 pb-3 shrink-0">
          <div className="text-[11px] font-medium line-clamp-2 leading-tight">{active.title}</div>
          <div className="text-[9px] text-white/50 truncate">{active.channel}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col overflow-hidden bg-black text-white">
      <ScreenHeader title="YouTube" icon="▶" onBack={onBack} titleColor="#f87171" />
      <form className="px-4 pb-2 shrink-0" onSubmit={(e) => { e.preventDefault(); search(q); }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search videos…" className="w-full bg-white/10 rounded-full px-3 py-1.5 text-[11px] outline-none placeholder:text-white/40" />
      </form>
      <div className="flex-1 overflow-y-auto px-3 space-y-1.5 pb-5 min-h-0">
        {loading && <div className="text-[11px] text-white/50 text-center py-4">Loading…</div>}
        {error && (
          <div className="text-center py-3 px-2">
            <div className="text-[11px] text-red-300 mb-2">{error}</div>
            <button onClick={() => search(q)} className="text-[10px] px-3 py-1 rounded-full bg-white/10 text-white/80">Retry</button>
          </div>
        )}
        {!loading && !error && videos.length === 0 && <div className="text-[11px] text-white/40 text-center py-4">No videos found</div>}
        {!loading && videos.map((v) => (
          <button key={v.id} onClick={() => setActive(v)} className="w-full rounded-xl bg-white/5 px-2 py-2 flex items-center gap-2 text-left">
            {v.thumb ? <img src={v.thumb} alt="" className="w-14 h-9 rounded object-cover shrink-0" /> : <div className="w-14 h-9 rounded bg-red-600/30 flex items-center justify-center text-xs shrink-0">▶</div>}
            <div className="min-w-0">
              <div className="text-[11px] font-medium line-clamp-2 leading-tight">{v.title}</div>
              <div className="text-[9px] text-white/50 truncate">{v.channel}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
