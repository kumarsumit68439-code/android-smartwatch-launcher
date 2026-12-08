'use client';

import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { BrandConfig } from '@/lib/types';

interface Props {
  brand: BrandConfig;
  onBack: () => void;
}

type Phase = 'boot' | 'login' | 'app';
type Tab = 'updates' | 'profile' | 'account' | 'apikeys';

type GoogleUser = {
  email: string;
  name: string;
  picture?: string;
  sub?: string;
};

type Profile = {
  displayName: string;
  bio: string;
  theme: string;
};

const LS_USER = 'watch.google.user';
const LS_PROFILE = 'watch.google.profile';
const LS_VERSION = 'watch.os.version';
const LS_UPDATE_KEY = 'watch.update.apiKey';
const DEFAULT_VERSION = '1.0.0';

function loadJSON<T>(k: string, d: T): T {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : d;
  } catch {
    return d;
  }
}

function parseJwtPayload(token: string): Record<string, string> | null {
  try {
    const part = token.split('.')[1];
    const json = atob(part.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (cfg: Record<string, unknown>) => void;
          renderButton: (el: HTMLElement, cfg: Record<string, unknown>) => void;
          prompt: () => void;
          disableAutoSelect: () => void;
        };
      };
    };
  }
}

const shell: CSSProperties = {
  width: '100%',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  background: '#0f1115',
  color: '#fff',
  overflow: 'hidden',
  fontFamily: 'system-ui,sans-serif',
};

const backBtn: CSSProperties = {
  width: '100%',
  padding: '8px',
  background: 'transparent',
  border: 'none',
  borderTop: '1px solid rgba(255,255,255,0.08)',
  color: 'rgba(255,255,255,0.45)',
  fontSize: 10,
  cursor: 'pointer',
  flexShrink: 0,
};

const inputStyle: CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  fontSize: 10,
  padding: '7px 8px',
  borderRadius: 8,
  border: '1px solid rgba(255,255,255,0.15)',
  background: 'rgba(255,255,255,0.06)',
  color: '#fff',
  outline: 'none',
  marginBottom: 6,
};

const labelStyle: CSSProperties = {
  fontSize: 9,
  color: 'rgba(255,255,255,0.5)',
  display: 'block',
  marginBottom: 3,
};

function primaryBtn(bg: string): CSSProperties {
  return {
    width: '100%',
    padding: '8px',
    borderRadius: 10,
    border: 'none',
    background: bg,
    color: '#fff',
    fontWeight: 700,
    fontSize: 11,
    cursor: 'pointer',
  };
}

export default function GoogleServicesScreen({ brand, onBack }: Props) {
  const [phase, setPhase] = useState<Phase>('boot');
  const [tab, setTab] = useState<Tab>('updates');
  const [user, setUser] = useState<GoogleUser | null>(null);
  const [profile, setProfile] = useState<Profile>({ displayName: '', bio: '', theme: '#1a73e8' });
  const [version, setVersion] = useState(DEFAULT_VERSION);
  const [updateKey, setUpdateKey] = useState('');
  const [gsiReady, setGsiReady] = useState(false);
  const [msg, setMsg] = useState('');
  const [checking, setChecking] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [updateInfo, setUpdateInfo] = useState<{
    available: boolean;
    latest?: { version: string; build: string; sizeMb: number; changelog: string[] };
    error?: string;
  } | null>(null);

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

  useEffect(() => {
    const u = loadJSON<GoogleUser | null>(LS_USER, null);
    setUser(u);
    setProfile(
      loadJSON<Profile>(LS_PROFILE, {
        displayName: u?.name || '',
        bio: '',
        theme: '#1a73e8',
      })
    );
    setVersion(localStorage.getItem(LS_VERSION) || DEFAULT_VERSION);
    setUpdateKey(localStorage.getItem(LS_UPDATE_KEY) || '');
    setPhase(u ? 'app' : 'login');
  }, []);

  const onCredential = useCallback((response: { credential: string }) => {
    const payload = parseJwtPayload(response.credential);
    if (!payload?.email) {
      setMsg('Sign-in failed');
      return;
    }
    const u: GoogleUser = {
      email: payload.email,
      name: payload.name || payload.email,
      picture: payload.picture,
      sub: payload.sub,
    };
    setUser(u);
    localStorage.setItem(LS_USER, JSON.stringify(u));
    setProfile((p) => {
      const next = { ...p, displayName: p.displayName || u.name };
      localStorage.setItem(LS_PROFILE, JSON.stringify(next));
      return next;
    });
    setMsg('');
    setPhase('app');
    setTab('updates');
  }, []);

  useEffect(() => {
    if (phase !== 'login' || !clientId || typeof window === 'undefined') return;

    const mountBtn = () => {
      if (!window.google?.accounts?.id) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: onCredential,
        auto_select: false,
        cancel_on_tap_outside: true,
      });
      setGsiReady(true);
      const el = document.getElementById('gsi-btn-watch');
      if (el) {
        el.innerHTML = '';
        window.google.accounts.id.renderButton(el, {
          theme: 'outline',
          size: 'large',
          text: 'signin_with',
          shape: 'pill',
          width: 200,
          logo_alignment: 'left',
        });
      }
    };

    if (window.google?.accounts?.id) {
      mountBtn();
      return;
    }
    let s = document.querySelector('script[data-gsi]') as HTMLScriptElement | null;
    if (!s) {
      s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client';
      s.async = true;
      s.defer = true;
      s.setAttribute('data-gsi', '1');
      document.head.appendChild(s);
    }
    s.addEventListener('load', mountBtn);
  }, [phase, clientId, onCredential]);

  const signOut = () => {
    setUser(null);
    localStorage.removeItem(LS_USER);
    window.google?.accounts?.id?.disableAutoSelect?.();
    setPhase('login');
    setUpdateInfo(null);
  };

  const saveProfile = () => {
    localStorage.setItem(LS_PROFILE, JSON.stringify(profile));
    setMsg('Profile saved');
  };

  const saveUpdateKey = () => {
    localStorage.setItem(LS_UPDATE_KEY, updateKey.trim());
    setMsg('Update API key saved');
  };

  const checkUpdates = async () => {
    if (!updateKey.trim()) {
      setMsg('Add update API key first');
      setTab('apikeys');
      return;
    }
    setChecking(true);
    setMsg('');
    try {
      const r = await fetch(
        '/api/watch/updates?key=' +
          encodeURIComponent(updateKey.trim()) +
          '&current=' +
          encodeURIComponent(version)
      );
      const data = await r.json();
      if (!r.ok) {
        setUpdateInfo({ available: false, error: data.error || 'Check failed' });
        setMsg(data.error || 'Check failed');
      } else {
        setUpdateInfo({ available: !!data.available, latest: data.latest });
        setMsg(data.available ? 'Update available' : 'Watch is up to date');
      }
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Network error');
    } finally {
      setChecking(false);
    }
  };

  const downloadUpdate = async () => {
    if (!updateInfo?.available || !updateInfo.latest) return;
    setDownloading(true);
    setMsg('Downloading…');
    await new Promise((r) => setTimeout(r, 1600));
    const v = updateInfo.latest.version;
    localStorage.setItem(LS_VERSION, v);
    setVersion(v);
    setUpdateInfo({ available: false, latest: updateInfo.latest });
    setDownloading(false);
    setMsg('Update ' + v + ' installed');
  };

  if (phase === 'boot') {
    return (
      <div style={shell}>
        <div style={{ margin: 'auto', fontSize: 11, opacity: 0.6 }}>Loading…</div>
      </div>
    );
  }

  if (phase === 'login') {
    return (
      <div style={shell}>
        <div style={{ padding: '16px 12px 8px', textAlign: 'center' }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              margin: '0 auto 10px',
              background: '#fff',
              color: '#4285f4',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 28,
              fontWeight: 700,
            }}
          >
            G
          </div>
          <div style={{ fontSize: 14, fontWeight: 700 }}>Sign in</div>
          <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.55)', marginTop: 4, lineHeight: 1.35 }}>
            Use your Google Account for this watch
          </div>
        </div>

        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 12,
            gap: 10,
          }}
        >
          {!clientId ? (
            <div style={{ fontSize: 9, lineHeight: 1.4, color: '#f28b82', textAlign: 'center', padding: 8 }}>
              Set <b>NEXT_PUBLIC_GOOGLE_CLIENT_ID</b> in Vercel env. Optional: GOOGLE_CLIENT_SECRET (server only).
              Authorized JavaScript origins me apna Vercel URL add karein.
            </div>
          ) : (
            <>
              <div id="gsi-btn-watch" style={{ minHeight: 44 }} />
              {!gsiReady && <div style={{ fontSize: 9, opacity: 0.5 }}>Loading Google…</div>}
            </>
          )}
        </div>

        <button type="button" onClick={onBack} style={backBtn}>
          ← Apps
        </button>
      </div>
    );
  }

  return (
    <div style={shell}>
      <div style={{ padding: '8px 10px', background: profile.theme || '#1a73e8', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {user?.picture ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.picture}
              alt=""
              width={28}
              height={28}
              style={{ borderRadius: '50%' }}
              referrerPolicy="no-referrer"
            />
          ) : (
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              {(profile.displayName || user?.name || 'U').slice(0, 1)}
            </div>
          )}
          <div style={{ minWidth: 0, flex: 1 }}>
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {profile.displayName || user?.name}
            </div>
            <div
              style={{
                fontSize: 8,
                opacity: 0.85,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {user?.email}
            </div>
          </div>
        </div>
        <div style={{ fontSize: 8, marginTop: 4, opacity: 0.9 }}>
          OS {version} · {brand.name}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 3, padding: '6px 6px 4px', overflowX: 'auto', flexShrink: 0 }}>
        {(
          [
            ['updates', 'Updates'],
            ['profile', 'Profile'],
            ['account', 'Account'],
            ['apikeys', 'API'],
          ] as [Tab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            style={{
              fontSize: 9,
              padding: '4px 8px',
              borderRadius: 999,
              border: 'none',
              cursor: 'pointer',
              background: tab === id ? '#fff' : 'rgba(255,255,255,0.1)',
              color: tab === id ? '#111' : '#ddd',
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '4px 10px 8px', minHeight: 0 }}>
        {msg && <div style={{ fontSize: 9, color: '#81c995', marginBottom: 6 }}>{msg}</div>}

        {tab === 'updates' && (
          <>
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>System update</div>
            <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.55)', marginBottom: 8 }}>
              Current version <b style={{ color: '#fff' }}>{version}</b>
            </div>
            <button type="button" onClick={checkUpdates} disabled={checking} style={primaryBtn(brand.color)}>
              {checking ? 'Checking…' : 'Check for updates'}
            </button>
            {updateInfo?.error && (
              <div style={{ fontSize: 9, color: '#f28b82', marginTop: 8 }}>{updateInfo.error}</div>
            )}
            {updateInfo?.available && updateInfo.latest && (
              <div
                style={{
                  marginTop: 10,
                  padding: 8,
                  borderRadius: 10,
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.1)',
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 700 }}>
                  {updateInfo.latest.version}{' '}
                  <span style={{ fontSize: 8, fontWeight: 500, opacity: 0.7 }}>
                    build {updateInfo.latest.build}
                  </span>
                </div>
                <div style={{ fontSize: 8, opacity: 0.6, marginBottom: 6 }}>
                  {updateInfo.latest.sizeMb} MB
                </div>
                <div style={{ fontSize: 9, fontWeight: 600, marginBottom: 4 }}>What's new</div>
                <ul
                  style={{
                    margin: 0,
                    paddingLeft: 14,
                    fontSize: 9,
                    lineHeight: 1.4,
                    color: 'rgba(255,255,255,0.75)',
                  }}
                >
                  {updateInfo.latest.changelog.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={downloadUpdate}
                  disabled={downloading}
                  style={{ ...primaryBtn('#34a853'), marginTop: 10 }}
                >
                  {downloading ? 'Installing…' : 'Download & install'}
                </button>
                <div style={{ fontSize: 8, opacity: 0.45, marginTop: 6 }}>
                  Update applies only after download completes
                </div>
              </div>
            )}
            {updateInfo && !updateInfo.available && !updateInfo.error && (
              <div style={{ fontSize: 10, marginTop: 10, color: '#81c995' }}>✓ No new update</div>
            )}
          </>
        )}

        {tab === 'profile' && (
          <>
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8 }}>Customize profile</div>
            <label style={labelStyle}>Display name</label>
            <input
              value={profile.displayName}
              onChange={(e) => setProfile({ ...profile, displayName: e.target.value })}
              style={inputStyle}
            />
            <label style={labelStyle}>Bio</label>
            <textarea
              value={profile.bio}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              rows={3}
              style={{ ...inputStyle, resize: 'none' }}
              placeholder="About you"
            />
            <label style={labelStyle}>Theme color</label>
            <input
              type="color"
              value={profile.theme}
              onChange={(e) => setProfile({ ...profile, theme: e.target.value })}
              style={{ width: '100%', height: 28, border: 'none', background: 'transparent' }}
            />
            <button type="button" onClick={saveProfile} style={{ ...primaryBtn(brand.color), marginTop: 8 }}>
              Save profile
            </button>
          </>
        )}

        {tab === 'account' && (
          <>
            <div style={{ textAlign: 'center', paddingTop: 6 }}>
              {user?.picture && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.picture}
                  alt=""
                  width={44}
                  height={44}
                  style={{ borderRadius: '50%' }}
                  referrerPolicy="no-referrer"
                />
              )}
              <div style={{ fontSize: 12, fontWeight: 700, marginTop: 6 }}>
                {profile.displayName || user?.name}
              </div>
              <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.55)' }}>{user?.email}</div>
              {profile.bio ? (
                <div style={{ fontSize: 9, marginTop: 8, lineHeight: 1.35, color: 'rgba(255,255,255,0.7)' }}>
                  {profile.bio}
                </div>
              ) : null}
            </div>
            <div style={{ marginTop: 12, fontSize: 9, color: 'rgba(255,255,255,0.45)' }}>
              <div>Account ID: {user?.sub?.slice(0, 12) || '—'}…</div>
              <div>Watch OS: {version}</div>
              <div>Brand: {brand.fullName}</div>
            </div>
            <button type="button" onClick={signOut} style={{ ...primaryBtn('rgba(255,255,255,0.12)'), marginTop: 12 }}>
              Sign out
            </button>
          </>
        )}

        {tab === 'apikeys' && (
          <>
            <div style={{ fontSize: 11, fontWeight: 700, marginBottom: 4 }}>Update API key</div>
            <p style={{ fontSize: 8, color: 'rgba(255,255,255,0.5)', lineHeight: 1.35, margin: '0 0 8px' }}>
              Same value as Vercel <b>WATCH_UPDATE_API_KEY</b>. Checks if a new update is available.
            </p>
            <input
              value={updateKey}
              onChange={(e) => setUpdateKey(e.target.value)}
              placeholder="Your update API key"
              style={inputStyle}
            />
            <button type="button" onClick={saveUpdateKey} style={{ ...primaryBtn(brand.color), marginTop: 8 }}>
              Save key
            </button>
            <button type="button" onClick={checkUpdates} style={{ ...primaryBtn('#5f6368'), marginTop: 6 }}>
              Verify key · check updates
            </button>
            <div style={{ fontSize: 8, color: 'rgba(255,255,255,0.4)', marginTop: 12, lineHeight: 1.4 }}>
              Vercel env:
              <br />• NEXT_PUBLIC_GOOGLE_CLIENT_ID
              <br />• GOOGLE_CLIENT_SECRET (server only)
              <br />• WATCH_UPDATE_API_KEY
              <br />• WATCH_LATEST_VERSION (optional)
            </div>
          </>
        )}
      </div>

      <button type="button" onClick={onBack} style={backBtn}>
        ← Apps
      </button>
    </div>
  );
}
