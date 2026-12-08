'use client';

import { useState } from 'react';
import { useMusicPlayer } from './MusicPlayerContext';

export default function MiniMusicControls() {
  const m = useMusicPlayer();
  const [q, setQ] = useState('');
  const [searching, setSearching] = useState(false);

  if (!m.fabVisible && !m.panelOpen) return null;

  const runSearch = async () => {
    if (!q.trim()) return;
    setSearching(true);
    await m.playQuery(q.trim());
    setSearching(false);
    m.setSearchOpen(false);
    m.setPanelOpen(true);
  };

  return (
    <>
      {/* 🎙️ FAB — always available unless user hid it; does not stop music */}
      {m.fabVisible && (
        <button
          type="button"
          onClick={() => m.setPanelOpen(!m.panelOpen)}
          aria-label="Music controls"
          style={{
            position: 'absolute',
            right: 6,
            bottom: 28,
            zIndex: 40,
            width: 28,
            height: 28,
            borderRadius: '50%',
            border: 'none',
            cursor: 'pointer',
            background: m.playing ? 'linear-gradient(135deg,#ff0000,#cc0000)' : 'rgba(40,40,40,0.95)',
            color: '#fff',
            fontSize: 12,
            boxShadow: '0 2px 8px rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 0,
          }}
        >
          🎙️
        </button>
      )}

      {m.panelOpen && (
        <div
          style={{
            position: 'absolute',
            left: 6,
            right: 6,
            bottom: 58,
            zIndex: 41,
            background: 'rgba(20,20,24,0.96)',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: 12,
            padding: 8,
            color: '#fff',
            boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
            {m.current?.thumb ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={m.current.thumb}
                alt=""
                width={32}
                height={32}
                style={{ borderRadius: 6, objectFit: 'cover' }}
              />
            ) : (
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 6,
                  background: '#333',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                }}
              >
                ♪
              </div>
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {m.current?.title || 'No track'}
              </div>
              <div
                style={{
                  fontSize: 8,
                  opacity: 0.55,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {m.current?.channel || 'YouTube Music'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => m.setPanelOpen(false)}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#aaa',
                fontSize: 14,
                cursor: 'pointer',
                padding: 2,
              }}
              aria-label="Close panel"
            >
              ×
            </button>
          </div>

          {/* Seekbar */}
          <input
            type="range"
            min={0}
            max={100}
            value={m.progress}
            onChange={(e) => m.seekPct(Number(e.target.value))}
            style={{ width: '100%', height: 4, marginBottom: 8, cursor: 'pointer' }}
          />

          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10 }}>
            <button type="button" onClick={m.prev} style={ctrlBtn}>
              ⏮
            </button>
            <button type="button" onClick={m.toggle} style={{ ...ctrlBtn, width: 36, height: 36, fontSize: 14 }}>
              {m.playing ? '⏸' : '▶'}
            </button>
            <button type="button" onClick={m.next} style={ctrlBtn}>
              ⏭
            </button>
            <button type="button" onClick={m.stop} style={ctrlBtn}>
              ■
            </button>
            <button
              type="button"
              onClick={() => m.setSearchOpen(!m.searchOpen)}
              style={ctrlBtn}
              title="Search"
            >
              🔍
            </button>
          </div>

          {m.searchOpen && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runSearch();
              }}
              style={{ display: 'flex', gap: 4, marginTop: 8 }}
            >
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search YouTube…"
                style={{
                  flex: 1,
                  minWidth: 0,
                  fontSize: 10,
                  padding: '5px 8px',
                  borderRadius: 8,
                  border: '1px solid rgba(255,255,255,0.15)',
                  background: 'rgba(255,255,255,0.08)',
                  color: '#fff',
                  outline: 'none',
                }}
              />
              <button
                type="submit"
                disabled={searching}
                style={{
                  fontSize: 10,
                  padding: '5px 8px',
                  borderRadius: 8,
                  border: 'none',
                  background: '#ff0000',
                  color: '#fff',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {searching ? '…' : 'Go'}
              </button>
            </form>
          )}

          <button
            type="button"
            onClick={() => {
              m.setFabVisible(false);
              m.setPanelOpen(false);
            }}
            style={{
              marginTop: 8,
              width: '100%',
              fontSize: 9,
              padding: '4px',
              borderRadius: 6,
              border: 'none',
              background: 'rgba(255,255,255,0.08)',
              color: 'rgba(255,255,255,0.55)',
              cursor: 'pointer',
            }}
          >
            Hide 🎙️ (music keeps playing)
          </button>
        </div>
      )}

      {/* Restore FAB when hidden but music active */}
      {!m.fabVisible && (
        <button
          type="button"
          onClick={() => m.setFabVisible(true)}
          style={{
            position: 'absolute',
            right: 6,
            bottom: 8,
            zIndex: 40,
            fontSize: 8,
            padding: '2px 6px',
            borderRadius: 6,
            border: 'none',
            background: 'rgba(0,0,0,0.5)',
            color: 'rgba(255,255,255,0.5)',
            cursor: 'pointer',
          }}
        >
          Show 🎙️
        </button>
      )}
    </>
  );
}

const ctrlBtn: React.CSSProperties = {
  width: 28,
  height: 28,
  borderRadius: '50%',
  border: 'none',
  background: 'rgba(255,255,255,0.12)',
  color: '#fff',
  fontSize: 11,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 0,
};
