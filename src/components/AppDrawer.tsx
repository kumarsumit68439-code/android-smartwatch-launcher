'use client';

import { useEffect, useState } from 'react';
import { APPS, BrandConfig, Screen } from '@/lib/types';
import { getInstalledFeatures, type WatchFeatures } from '@/lib/watchVersion';

interface Props {
  brand: BrandConfig;
  onSelect: (screen: Screen | string) => void;
  onBack: () => void;
}

const LAUNCHABLE = new Set([
  'health', 'weather', 'music', 'notifications', 'settings',
  'playstore', 'chrome', 'youtube', 'youtubemusic', 'whatsapp', 'dialer', 'siri', 'gemini', 'maps',
  'instagram', 'facebook', 'google',
]);

const ICON_OVERRIDE: Record<string, string> = { playstore: '▶', youtube: '▶' };

export default function AppDrawer({ onSelect, onBack }: Props) {
  const [features, setFeatures] = useState<WatchFeatures | null>(null);

  useEffect(() => {
    const sync = () => setFeatures(getInstalledFeatures());
    sync();
    window.addEventListener('watch-os-updated', sync);
    return () => window.removeEventListener('watch-os-updated', sync);
  }, []);

  const enhanced = !!features?.enhancedAppsGrid;

  const handle = (id: string) => {
    if (id === 'spotify') onSelect('music');
    else if (LAUNCHABLE.has(id)) onSelect(id as Screen);
    else if (['zomato', 'uber', 'blinkit', 'myntra', 'flipkart', 'ola', 'paytm', 'netflix'].includes(id))
      onSelect('playstore');
    else onSelect('face');
  };

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#000', overflow: 'hidden', color: '#fff' }}>
      <div style={{ flex: 1, overflowY: 'auto', padding: enhanced ? '24px 10px 8px' : '26px 12px 8px', minHeight: 0 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: enhanced ? '14px 8px' : '12px 6px', justifyItems: 'center' }}>
          {APPS.map((app) => {
            let bg = `linear-gradient(145deg, ${app.color}, ${app.color}99)`;
            let color = '#fff';
            if (app.id === 'uber' || app.id === 'ola') bg = '#1a1a1a';
            else if (app.id === 'blinkit') { bg = 'linear-gradient(145deg,#f8e71c,#e6c200)'; color = '#111'; }
            else if (app.id === 'playstore') { bg = '#ffffff'; color = '#00a152'; }
            const size = enhanced ? 48 : 46;
            return (
              <button key={app.id} type='button' onClick={() => handle(app.id)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'transparent', border: 'none', padding: 0, cursor: 'pointer', width: '100%', maxWidth: 64 }}>
                <div style={{ width: size, height: size, borderRadius: enhanced ? 14 : '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700, lineHeight: 1, background: bg, color, boxShadow: enhanced ? '0 4px 12px rgba(0,0,0,0.45)' : '0 2px 6px rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.12)' }}>
                  {ICON_OVERRIDE[app.id] || app.icon}
                </div>
                <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.9)', fontWeight: enhanced ? 600 : 500, maxWidth: 62, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', lineHeight: 1.2 }}>
                  {app.label || app.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <button type='button' onClick={onBack} aria-label='Home' style={{ width: '100%', display: 'flex', justifyContent: 'center', padding: '8px 0 10px', background: 'transparent', border: 'none', cursor: 'pointer', flexShrink: 0 }}>
        <div style={{ width: 28, height: 4, borderRadius: 999, background: 'rgba(255,255,255,0.3)' }} />
      </button>
    </div>
  );
}
