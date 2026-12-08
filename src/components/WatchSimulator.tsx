'use client';

import { useState, useEffect } from 'react';
import { Brand, BRANDS, Screen, WatchShape, SimInfo } from '@/lib/types';
import WatchFace from './WatchFace';
import AppDrawer from './AppDrawer';
import HealthScreen from './HealthScreen';
import NotificationsScreen from './NotificationsScreen';
import WeatherScreen from './WeatherScreen';
import MusicScreen from './MusicScreen';
import SettingsScreen, { HardwareSpecs } from './SettingsScreen';
import SimSetup from './SimSetup';
import PlayStoreScreen from './PlayStoreScreen';
import ChromeScreen from './ChromeScreen';
import YouTubeScreen from './YouTubeScreen';
import WhatsAppScreen from './WhatsAppScreen';
import DialerScreen from './DialerScreen';
import SiriScreen from './SiriScreen';
import GeminiScreen from './GeminiScreen';
import MapsScreen from './MapsScreen';
import InstagramScreen from './InstagramScreen';
import FacebookScreen from './FacebookScreen';
import GoogleServicesScreen from './GoogleServicesScreen';
import YouTubeMusicScreen from './YouTubeMusicScreen';
import { MusicPlayerProvider } from './MusicPlayerContext';
import MiniMusicControls from './MiniMusicControls';

interface Props { brandId: Brand; onClose: () => void; }

export default function WatchSimulator({ brandId, onClose }: Props) {
  const brand = BRANDS[brandId];
  const [shape, setShape] = useState<WatchShape>('square');
  const [screen, setScreen] = useState<Screen>('sim');
  const [sim, setSim] = useState<SimInfo | null>(null);
  const [simDone, setSimDone] = useState(false);
  const [hardware, setHardware] = useState<HardwareSpecs>({
    ramGb: 4,
    storage: '64 GB',
    network: 'LTE',
  });

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const goHome = () => setScreen('apps');
  const handleSimComplete = (s: SimInfo | null) => {
    setSim(s); setSimDone(true); setScreen('apps');
  };

  const renderScreen = () => {
    if (!simDone && screen === 'sim') return <SimSetup brand={brand} onComplete={handleSimComplete} />;
    switch (screen as string) {
      case 'apps': return <AppDrawer brand={brand} onSelect={(s) => setScreen(s as Screen)} onBack={() => setScreen('face')} />;
      case 'health': return <HealthScreen brand={brand} onBack={goHome} />;
      case 'notifications': return <NotificationsScreen brand={brand} onBack={goHome} />;
      case 'weather': return <WeatherScreen brand={brand} onBack={goHome} />;
      case 'music': return <MusicScreen brand={brand} onBack={goHome} />;
      case 'youtubemusic': return <YouTubeMusicScreen brand={brand} onBack={goHome} />;
      case 'settings': return (
        <SettingsScreen
          brand={brand}
          shape={shape}
          onShapeChange={setShape}
          onBack={goHome}
          hardware={hardware}
          onHardwareChange={setHardware}
        />
      );
      case 'playstore': return <PlayStoreScreen brand={brand} onBack={goHome} />;
      case 'chrome': return <ChromeScreen brand={brand} onBack={goHome} />;
      case 'youtube': return <YouTubeScreen brand={brand} onBack={goHome} />;
      case 'whatsapp': return <WhatsAppScreen brand={brand} onBack={goHome} />;
      case 'instagram': return <InstagramScreen brand={brand} onBack={goHome} />;
      case 'facebook': return <FacebookScreen brand={brand} onBack={goHome} />;
      case 'dialer': return <DialerScreen brand={brand} onBack={goHome} simCarrier={sim?.carrier} />;
      case 'siri': return <SiriScreen brand={brand} onBack={goHome} />;
      case 'gemini': return <GeminiScreen brand={brand} onBack={goHome} />;
      case 'maps': return <MapsScreen brand={brand} onBack={goHome} />;
      case 'google': return <GoogleServicesScreen brand={brand} onBack={goHome} />;
      case 'sim': return <SimSetup brand={brand} onComplete={handleSimComplete} />;
      default: return <WatchFace brand={brand} shape={shape} onOpenApps={() => setScreen('apps')} onOpenNotifications={() => setScreen('notifications')} onOpenQuick={() => setScreen('apps')} />;
    }
  };

  const isRound = shape === 'round';
  const dispW = 220;
  const dispH = isRound ? 220 : 250;
  const radius = isRound ? '50%' : '28px';

  const navBtn = (id: string, label: string) => (
    <button key={id} type='button' onClick={() => setScreen(id as Screen)} style={{
      padding: '6px 10px', borderRadius: 999, fontSize: 10, fontWeight: 600, border: 'none', cursor: 'pointer',
      background: screen === id ? brand.color : 'rgba(255,255,255,0.12)', color: screen === id ? '#000' : '#ddd',
    }}>{label}</button>
  );

  return (
    <MusicPlayerProvider>
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999, background: '#000', color: '#fff',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'system-ui,sans-serif', overflow: 'hidden',
    }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', zIndex: 2 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.85)' }}>{brand.fullName}</div>
          {sim && <div style={{ fontSize: 10, color: '#34d399' }}>📶 {sim.carrier} · {sim.type}</div>}
          <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.4)' }}>{hardware.ramGb}GB · {hardware.storage} · {hardware.network}</div>
        </div>
        <button type='button' onClick={onClose} style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.12)', border: 'none', color: '#fff', fontSize: 18, cursor: 'pointer', flexShrink: 0 }}>×</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 28 }}>
        <div style={{ width: 56, height: 36, borderRadius: '8px 8px 0 0', background: brand.strap }} />
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <div style={{ position: 'absolute', left: -48, top: '50%', transform: 'translateY(-50%) rotate(-8deg)', width: 40, height: 28, borderRadius: 3, background: 'linear-gradient(135deg,#f59e0b,#b45309)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 6px rgba(0,0,0,0.4)', pointerEvents: 'none' }}>
            <span style={{ fontSize: 7, fontWeight: 700, color: '#fff', lineHeight: 1.1, textAlign: 'center' }}>4G<br/>LTE</span>
          </div>
          <div style={{ padding: 8, borderRadius: radius, background: 'linear-gradient(145deg,#e8e8e8 0%,#9a9a9a 50%,#555 100%)', boxShadow: '0 12px 32px rgba(0,0,0,0.6), inset 0 1px 1px rgba(255,255,255,0.5)', position: 'relative' }}>
            <div style={{ padding: 2, background: '#000', borderRadius: radius }}>
              <div style={{ width: dispW, height: dispH, borderRadius: isRound ? '50%' : 24, overflow: 'hidden', background: '#000', position: 'relative' }}>
                <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', color: '#fff' }}>{renderScreen()}</div>
                {/* Mini player overlay — stays across apps; music keeps playing */}
                {simDone && <MiniMusicControls />}
              </div>
            </div>
            <button type='button' onClick={() => setScreen('apps')} style={{ position: 'absolute', right: -6, top: '30%', width: 14, height: 32, borderRadius: 999, border: 'none', cursor: 'pointer', background: 'linear-gradient(90deg,#bbb,#f0f0f0 50%,#888)', boxShadow: '2px 0 4px rgba(0,0,0,0.4)' }} aria-label='Crown' />
          </div>
        </div>
        <div style={{ width: 56, height: 44, borderRadius: '0 0 8px 8px', background: brand.strap }} />
      </div>

      <div style={{ marginTop: 20, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 6, padding: '0 12px', maxWidth: 360 }}>
        {navBtn('apps', 'Apps')}
        {navBtn('youtubemusic', 'Music')}
        {navBtn('google', 'Google')}
        {navBtn('face', 'Face')}
        {navBtn('siri', 'Siri')}
        {navBtn('gemini', 'Gemini')}
        {navBtn('playstore', 'Play')}
        {navBtn('dialer', 'Phone')}
        <button type='button' onClick={() => setShape(shape === 'round' ? 'square' : 'round')} style={{ padding: '6px 10px', borderRadius: 999, fontSize: 10, border: 'none', cursor: 'pointer', background: 'rgba(255,255,255,0.12)', color: '#ddd' }}>
          {shape === 'round' ? '◯ Round' : '▢ Square'}
        </button>
      </div>
    </div>
    </MusicPlayerProvider>
  );
}
