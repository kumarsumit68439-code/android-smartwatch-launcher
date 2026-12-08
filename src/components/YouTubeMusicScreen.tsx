'use client';

import { useEffect, useState } from 'react';
import { BrandConfig } from '@/lib/types';
import ScreenHeader from './ScreenHeader';
import { useMusicPlayer, type YtTrack } from './MusicPlayerContext';

interface Props {
  brand: BrandConfig;
  onBack: () => void;
}

export default function YouTubeMusicScreen({ onBack }: Props) {
  const music = useMusicPlayer();
  const [q, setQ] = useState('Arijit Singh');
  const [tracks, setTracks] = useState<YtTrack[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const search = async (query: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/youtube?q=' + encodeURIComponent(query));
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'YouTube unavailable');
        setTracks([]);
      } else {
        setTracks(
          (data.videos || []).map((v: any) => ({
            id: v.id,
            title: v.title,
            channel: v.channel,
            thumb: v.thumb,
          }))
        );
      }
    } catch {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    search(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        background: '#000',
        color: '#fff',
      }}
    >
      <ScreenHeader title="YT Music" icon="🎵" onBack={onBack} titleColor="#ff4444" />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          search(q);
        }}
        style={{ padding: '0 12px 6px', flexShrink: 0 }}
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search music…"
          style={{
            width: '100%',
            boxSizing: 'border-box',
            background: 'rgba(255,255,255,0.1)',
            border: 'none',
            borderRadius: 999,
            padding: '6px 10px',
            fontSize: 11,
            color: '#fff',
            outline: 'none',
          }}
        />
      </form>

      {music.current && (
        <div
          style={{
            margin: '0 10px 6px',
            padding: '6px 8px',
            borderRadius: 10,
            background: 'rgba(255,0,0,0.15)',
            border: '1px solid rgba(255,0,0,0.25)',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            flexShrink: 0,
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 10, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {music.current.title}
            </div>
            <div style={{ fontSize: 8, opacity: 0.6 }}>{music.playing ? 'Playing' : 'Paused'}</div>
          </div>
          <button type="button" onClick={music.toggle} style={miniBtn}>
            {music.playing ? '⏸' : '▶'}
          </button>
        </div>
      )}

      <div style={{ flex: 1, overflowY: 'auto', padding: '0 10px 12px', minHeight: 0 }}>
        {loading && (
          <div style={{ fontSize: 11, textAlign: 'center', opacity: 0.5, padding: 16 }}>Loading…</div>
        )}
        {error && (
          <div style={{ fontSize: 11, textAlign: 'center', color: '#f88', padding: 12 }}>{error}</div>
        )}
        {!loading &&
          tracks.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => music.playTrack(t, tracks)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 4px',
                background: 'transparent',
                border: 'none',
                borderBottom: '1px solid rgba(255,255,255,0.06)',
                color: '#fff',
                textAlign: 'left',
                cursor: 'pointer',
              }}
            >
              {t.thumb ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={t.thumb} alt="" width={36} height={36} style={{ borderRadius: 6, objectFit: 'cover' }} />
              ) : (
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 6,
                    background: '#333',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  ♪
                </div>
              )}
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: 11, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {t.title}
                </div>
                <div style={{ fontSize: 9, opacity: 0.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {t.channel}
                </div>
              </div>
              <span style={{ color: '#f44', fontSize: 12 }}>▶</span>
            </button>
          ))}
      </div>
    </div>
  );
}

const miniBtn: React.CSSProperties = {
  width: 28,
  height: 28,
  borderRadius: '50%',
  border: 'none',
  background: 'rgba(255,255,255,0.12)',
  color: '#fff',
  cursor: 'pointer',
};
