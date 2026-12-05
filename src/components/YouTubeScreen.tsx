"use client";

import { useEffect, useState } from "react";
import { BrandConfig } from "@/lib/types";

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
        <div className="flex items-center justify-between px-2 py-1 shrink-0">
          <button onClick={() => setActive(null)} className="text-white/70 text-sm px-1">←</button>
          <span className="text-[10px] font-semibold text-red-400">YouTube</span>
          <div className="w-6" />
        </div>
        <div className="flex-1 min-h-0 bg-black">
          <iframe title={active.title} src={`https://www.youtube.com/embed/${active.id}?autoplay=1&playsinline=1`} className="w-full h-full border-0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
        </div>
        <div className="px-2 py-1.5 shrink-0">
          <div className="text-[10px] font-medium line-clamp-2">{active.title}</div>
          <div className="text-[8px] text-white/40">{active.channel}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col overflow-hidden bg-black text-white">
      <div className="flex items-center justify-between px-2 py-1.5 shrink-0">
        <button onClick={onBack} className="text-white/70 text-sm px-1">←</button>
        <div className="flex items-center gap-1">
          <span className="text-red-500 text-xs font-bold">▶</span>
          <span className="text-[11px] font-semibold">YouTube</span>
        </div>
        <div className="w-6" />
      </div>
      <form className="px-2 pb-1.5 shrink-0" onSubmit={(e) => { e.preventDefault(); search(q); }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search videos…" className="w-full bg-white/10 rounded-full px-3 py-1 text-[10px] outline-none placeholder:text-white/30" />
      </form>
      <div className="flex-1 overflow-y-auto px-2 space-y-1.5 pb-2 min-h-0">
        {loading && <div className="text-[10px] text-white/40 text-center py-4">Loading…</div>}
        {error && <div className="text-[10px] text-red-300 text-center py-2">{error}</div>}
        {!loading && videos.map((v) => (
          <button key={v.id} onClick={() => setActive(v)} className="w-full rounded-lg bg-white/5 px-1.5 py-1.5 flex items-center gap-2 text-left">
            {v.thumb ? <img src={v.thumb} alt="" className="w-14 h-9 rounded object-cover shrink-0" /> : <div className="w-14 h-9 rounded bg-red-600/30 flex items-center justify-center text-xs shrink-0">▶</div>}
            <div className="min-w-0">
              <div className="text-[10px] font-medium line-clamp-2 leading-tight">{v.title}</div>
              <div className="text-[8px] text-white/40 truncate">{v.channel}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
