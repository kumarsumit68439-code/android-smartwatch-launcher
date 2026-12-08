'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export type YtTrack = {
  id: string;
  title: string;
  channel: string;
  thumb?: string;
};

type MusicCtx = {
  queue: YtTrack[];
  index: number;
  current: YtTrack | null;
  playing: boolean;
  progress: number; // 0-100 estimated
  panelOpen: boolean;
  fabVisible: boolean;
  searchOpen: boolean;
  setPanelOpen: (v: boolean) => void;
  setFabVisible: (v: boolean) => void;
  setSearchOpen: (v: boolean) => void;
  playTrack: (t: YtTrack, queue?: YtTrack[]) => void;
  playQuery: (q: string) => Promise<{ ok: boolean; message: string }>;
  pause: () => void;
  resume: () => void;
  toggle: () => void;
  stop: () => void;
  next: () => void;
  prev: () => void;
  seekPct: (pct: number) => void;
};

const Ctx = createContext<MusicCtx | null>(null);

export function useMusicPlayer() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useMusicPlayer outside provider');
  return c;
}

export function useMusicPlayerOptional() {
  return useContext(Ctx);
}

export function MusicPlayerProvider({ children }: { children: ReactNode }) {
  const [queue, setQueue] = useState<YtTrack[]>([]);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [panelOpen, setPanelOpen] = useState(false);
  const [fabVisible, setFabVisible] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const playerRef = useRef<any>(null);
  const containerId = useRef('yt-watch-player-' + Math.random().toString(36).slice(2));
  const readyRef = useRef(false);
  const pendingId = useRef<string | null>(null);

  const current = queue[index] || null;

  // Load YouTube IFrame API once
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const w = window as any;
    const boot = () => {
      if (!document.getElementById(containerId.current)) return;
      if (playerRef.current) return;
      playerRef.current = new w.YT.Player(containerId.current, {
        height: '1',
        width: '1',
        playerVars: {
          autoplay: 0,
          controls: 0,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
        },
        events: {
          onReady: () => {
            readyRef.current = true;
            if (pendingId.current) {
              playerRef.current.loadVideoById(pendingId.current);
              playerRef.current.playVideo();
              pendingId.current = null;
              setPlaying(true);
            }
          },
          onStateChange: (e: any) => {
            // 1 playing, 2 paused, 0 ended
            if (e.data === 1) setPlaying(true);
            if (e.data === 2) setPlaying(false);
            if (e.data === 0) {
              // auto next
              setIndex((i) => {
                const n = i + 1;
                return n;
              });
            }
          },
        },
      });
    };

    if (w.YT?.Player) {
      boot();
    } else {
      const prev = w.onYouTubeIframeAPIReady;
      w.onYouTubeIframeAPIReady = () => {
        if (typeof prev === 'function') prev();
        boot();
      };
      if (!document.querySelector('script[data-ytapi]')) {
        const s = document.createElement('script');
        s.src = 'https://www.youtube.com/iframe_api';
        s.setAttribute('data-ytapi', '1');
        document.head.appendChild(s);
      }
    }
  }, []);

  // When index changes while queue has items, load that video
  useEffect(() => {
    const t = queue[index];
    if (!t) return;
    setProgress(0);
    const p = playerRef.current;
    if (readyRef.current && p?.loadVideoById) {
      p.loadVideoById(t.id);
      p.playVideo();
      setPlaying(true);
    } else {
      pendingId.current = t.id;
    }
  }, [index, queue]);

  // Progress ticker
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      try {
        const p = playerRef.current;
        if (!p?.getCurrentTime || !p?.getDuration) return;
        const cur = p.getCurrentTime();
        const dur = p.getDuration();
        if (dur > 0) setProgress(Math.min(100, (cur / dur) * 100));
      } catch {
        /* ignore */
      }
    }, 500);
    return () => clearInterval(id);
  }, [playing]);

  // Auto-next when index goes past end handled in onStateChange via setIndex — fix end of queue
  useEffect(() => {
    if (queue.length && index >= queue.length) {
      setPlaying(false);
      setIndex(Math.max(0, queue.length - 1));
    }
  }, [index, queue.length]);

  const playTrack = useCallback((t: YtTrack, q?: YtTrack[]) => {
    if (q && q.length) {
      const i = Math.max(0, q.findIndex((x) => x.id === t.id));
      setQueue(q);
      setIndex(i >= 0 ? i : 0);
    } else {
      setQueue([t]);
      setIndex(0);
    }
    setPanelOpen(true);
  }, []);

  const playQuery = useCallback(async (q: string) => {
    const query = q.trim();
    if (!query) return { ok: false, message: 'No song name' };
    try {
      const r = await fetch('/api/youtube?q=' + encodeURIComponent(query + ' official audio'));
      const data = await r.json();
      if (!r.ok || !data.videos?.length) {
        return { ok: false, message: data.error || 'No results on YouTube' };
      }
      const list: YtTrack[] = data.videos.map((v: any) => ({
        id: v.id,
        title: v.title,
        channel: v.channel,
        thumb: v.thumb,
      }));
      playTrack(list[0], list);
      return { ok: true, message: 'Playing ' + list[0].title };
    } catch {
      return { ok: false, message: 'Music search failed' };
    }
  }, [playTrack]);

  const pause = useCallback(() => {
    try {
      playerRef.current?.pauseVideo?.();
    } catch {
      /* */
    }
    setPlaying(false);
  }, []);

  const resume = useCallback(() => {
    try {
      playerRef.current?.playVideo?.();
    } catch {
      /* */
    }
    setPlaying(true);
  }, []);

  const toggle = useCallback(() => {
    if (playing) pause();
    else resume();
  }, [playing, pause, resume]);

  const stop = useCallback(() => {
    try {
      playerRef.current?.stopVideo?.();
    } catch {
      /* */
    }
    setPlaying(false);
    setProgress(0);
  }, []);

  const next = useCallback(() => {
    setIndex((i) => {
      if (i + 1 < queue.length) return i + 1;
      return i;
    });
  }, [queue.length]);

  const prev = useCallback(() => {
    setIndex((i) => Math.max(0, i - 1));
  }, []);

  const seekPct = useCallback((pct: number) => {
    try {
      const p = playerRef.current;
      if (!p?.getDuration) return;
      const dur = p.getDuration();
      p.seekTo((pct / 100) * dur, true);
      setProgress(pct);
    } catch {
      /* */
    }
  }, []);

  const value = useMemo(
    () => ({
      queue,
      index,
      current,
      playing,
      progress,
      panelOpen,
      fabVisible,
      searchOpen,
      setPanelOpen,
      setFabVisible,
      setSearchOpen,
      playTrack,
      playQuery,
      pause,
      resume,
      toggle,
      stop,
      next,
      prev,
      seekPct,
    }),
    [
      queue,
      index,
      current,
      playing,
      progress,
      panelOpen,
      fabVisible,
      searchOpen,
      playTrack,
      playQuery,
      pause,
      resume,
      toggle,
      stop,
      next,
      prev,
      seekPct,
    ]
  );

  return (
    <Ctx.Provider value={value}>
      {/* Hidden YT player host — keeps audio while navigating apps */}
      <div
        id={containerId.current}
        style={{
          position: 'fixed',
          width: 1,
          height: 1,
          opacity: 0,
          pointerEvents: 'none',
          left: -9999,
          top: 0,
          zIndex: 0,
        }}
      />
      {children}
    </Ctx.Provider>
  );
}

/** Parse Siri/Gemini text into music actions */
export async function handleMusicIntent(
  text: string,
  music: MusicCtx
): Promise<string | null> {
  const t = text.trim().toLowerCase();

  if (/\b(stop|band karo|band kar)\b.*\b(music|song|gaana|youtube)\b|\b(music|song|gaana)\b.*\b(stop|band)\b|\bstop music\b|\bstop playing\b/.test(t)) {
    music.stop();
    return 'Music stopped.';
  }
  if (/\bpause\b|\bpause music\b|\broko\b/.test(t)) {
    music.pause();
    return 'Paused.';
  }
  if (/\b(resume|continue|play again|chalu)\b/.test(t) && !/play .+/.test(t)) {
    music.resume();
    return 'Resumed.';
  }
  if (/\b(next|skip|agl[ai])\b/.test(t)) {
    music.next();
    return 'Next track.';
  }
  if (/\b(previous|prev|pichl[ai]|back)\b/.test(t) && !/play/.test(t)) {
    music.prev();
    return 'Previous track.';
  }

  // play X from youtube / youtube se X play / play song X
  const patterns = [
    /(?:youtube\s*(?:se|par|pe|from|on)?\s*)?(?:play|baja[o]?|chal[ao]?)\s+(.+?)(?:\s+from\s+youtube|\s+on\s+youtube|\s+youtube)?$/i,
    /(?:play|baja[o]?)\s+(?:music|song|gaana)?\s*(.+)/i,
    /(.+)\s+(?:youtube\s*se\s*)?(?:play|baja\s*do|baja[o]?)/i,
  ];
  for (const re of patterns) {
    const m = text.trim().match(re);
    if (m?.[1]) {
      let q = m[1].replace(/\bfrom youtube\b/gi, '').replace(/\bon youtube\b/gi, '').replace(/\byoutube\b/gi, '').trim();
      q = q.replace(/^(the\s+)?(song|music|gaana)\s+/i, '').trim();
      if (q.length < 2) continue;
      const res = await music.playQuery(q);
      return res.message;
    }
  }

  return null;
}
