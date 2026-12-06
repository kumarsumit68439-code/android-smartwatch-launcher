'use client';

import { useState } from 'react';
import { BrandConfig } from '@/lib/types';
import ScreenHeader from './ScreenHeader';

interface Props { brand: BrandConfig; onBack: () => void; }
type Result = { title: string; snippet: string };

const WIKI = 'https://en.m.wikipedia.org';

// Most big sites (DuckDuckGo, Google, YouTube) refuse to load inside an iframe,
// so web search is shown as native results and those sites open in a real browser tab.
const SHORTCUTS = [
  { name: 'Wikipedia', url: WIKI, external: false },
  { name: 'News', url: WIKI + '/wiki/Portal:Current_events', external: false },
  { name: 'Google ↗', url: 'https://www.google.com', external: true },
  { name: 'YouTube ↗', url: 'https://m.youtube.com', external: true },
];

function toUrl(raw: string): string | null {
  const t = raw.trim();
  if (!t || t.includes(' ')) return null;
  const low = t.toLowerCase();
  if (low.startsWith('http://') || low.startsWith('https://')) return t;
  if (t.includes('.') && !t.endsWith('.')) return 'https://' + t;
  return null;
}

function clean(s: string): string {
  return s.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#039;/g, ' ');
}

const openTab = (url: string) => window.open(url, '_blank', 'noopener,noreferrer');

export default function ChromeScreen({ onBack }: Props) {
  const [q, setQ] = useState('');
  const [src, setSrc] = useState<string | null>(null);
  const [results, setResults] = useState<Result[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  const search = async (query: string) => {
    setLoading(true);
    setErr('');
    setSrc(null);
    try {
      const res = await fetch(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&srlimit=8&format=json&origin=*`);
      const data = await res.json();
      const list = (data?.query?.search || []) as { title: string; snippet: string }[];
      setResults(list.map((r) => ({ title: r.title, snippet: clean(r.snippet) })));
    } catch {
      setErr('Search failed. Check your connection.');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const go = (raw: string) => {
    const url = toUrl(raw);
    if (url) { setResults(null); setSrc(url); }
    else if (raw.trim()) search(raw.trim());
  };

  const back = () => {
    if (src) setSrc(null);
    else if (results) setResults(null);
    else onBack();
  };

  const rowStyle = { width: '100%', textAlign: 'left' as const, background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: 12, padding: '10px 12px', color: '#fff', fontSize: 12, cursor: 'pointer', marginBottom: 6 };

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#000', color: '#fff', overflow: 'hidden' }}>
      <ScreenHeader
        title='Chrome'
        onBack={back}
        titleColor='#93c5fd'
        right={src ? <button type='button' aria-label='Open in browser' onClick={() => openTab(src)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: 15, cursor: 'pointer', padding: 0 }}>↗</button> : undefined}
      />
      <form style={{ display: 'flex', gap: 4, padding: '0 16px 6px', flexShrink: 0 }} onSubmit={(e) => { e.preventDefault(); go(q); }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder='Search or URL' style={{ flex: 1, minWidth: 0, background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: 999, padding: '6px 10px', fontSize: 11, color: '#fff', outline: 'none' }} />
        <button type='submit' style={{ background: '#4285f4', border: 'none', borderRadius: 999, padding: '5px 11px', fontSize: 11, fontWeight: 600, color: '#fff', cursor: 'pointer', flexShrink: 0 }}>Go</button>
      </form>

      {!src && results === null && !loading && (
        <div style={{ flex: 1, overflowY: 'auto', padding: '4px 16px 20px', minHeight: 0 }}>
          <div style={{ textAlign: 'center', fontSize: 26, margin: '4px 0 2px' }}>🌐</div>
          <div style={{ textAlign: 'center', fontSize: 11, color: 'rgba(255,255,255,0.5)', marginBottom: 10 }}>Search or open a site</div>
          {SHORTCUTS.map((s) => (
            <button key={s.name} type='button' onClick={() => (s.external ? openTab(s.url) : setSrc(s.url))} style={rowStyle}>{s.name}</button>
          ))}
        </div>
      )}

      {!src && loading && <div style={{ textAlign: 'center', fontSize: 11, color: 'rgba(255,255,255,0.5)', padding: 16 }}>Searching…</div>}

      {!src && results !== null && !loading && (
        <div style={{ flex: 1, overflowY: 'auto', padding: '4px 16px 20px', minHeight: 0 }}>
          <button type='button' onClick={() => openTab('https://www.google.com/search?q=' + encodeURIComponent(q))} style={{ ...rowStyle, background: '#4285f4' }}>🔍 Search Google ↗</button>
          {err && <div style={{ fontSize: 10, color: '#fbbf24', textAlign: 'center', marginBottom: 6 }}>{err}</div>}
          {!err && results.length === 0 && <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', textAlign: 'center', padding: 8 }}>No results</div>}
          {results.map((r) => (
            <button key={r.title} type='button' onClick={() => setSrc(`${WIKI}/wiki/${encodeURIComponent(r.title.split(' ').join('_'))}`)} style={rowStyle}>
              <div style={{ fontSize: 12, fontWeight: 600 }}>{r.title}</div>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.6)', marginTop: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{r.snippet}</div>
            </button>
          ))}
        </div>
      )}

      {src && (
        <>
          <div style={{ fontSize: 10, textAlign: 'center', color: 'rgba(255,255,255,0.5)', padding: '0 36px 4px', flexShrink: 0 }}>Blank page? Tap ↗ to open in browser</div>
          <div style={{ flex: 1, minHeight: 0, position: 'relative', background: '#111' }}>
            <iframe title='browser' src={src} sandbox='allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox' style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0, background: '#fff' }} />
          </div>
        </>
      )}
    </div>
  );
}
