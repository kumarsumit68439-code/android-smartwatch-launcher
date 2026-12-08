'use client';

import { useCallback, useEffect, useState } from 'react';
import { BrandConfig } from '@/lib/types';

interface Props {
  brand: BrandConfig;
  onBack: () => void;
}

type Tab = 'home' | 'account' | 'apikeys' | 'system';

type GoogleUser = {
  email: string;
  name: string;
  picture?: string;
  sub?: string;
};

type ApiKeys = {
  googleClientId: string;
  youtubeApiKey: string;
  geminiApiKey: string;
  mapsApiKey: string;
};

const LS_USER = 'watch.google.user';
const LS_KEYS = 'watch.google.apikeys';

const defaultKeys = (): ApiKeys => ({
  googleClientId: '',
  youtubeApiKey: '',
  geminiApiKey: '',
  mapsApiKey: '',
});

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

export default function GoogleServicesScreen({ brand, onBack }: Props) {
  const [tab, setTab] = useState<Tab>('home');
  const [user, setUser] = useState<GoogleUser | null>(null);
  const [keys, setKeys] = useState<ApiKeys>(defaultKeys);
  const [msg, setMsg] = useState('');
  const [gsiReady, setGsiReady] = useState(false);

  useEffect(() => {
    setUser(loadJSON<GoogleUser | null>(LS_USER, null));
    setKeys(loadJSON<ApiKeys>(LS_KEYS, defaultKeys()));
  }, []);

  const clientId =
    keys.googleClientId ||
    (typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID : '') ||
    '';

  const onCredential = useCallback((response: { credential: string }) => {
    const payload = parseJwtPayload(response.credential);
    if (!payload?.email) {
      setMsg('Sign-in response invalid');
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
    setMsg('Signed in as ' + u.email);
    setTab('account');
  }, []);

  useEffect(() => {
    if (!clientId || typeof window === 'undefined') return;

    const boot = () => {
      if (!window.google?.accounts?.id) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: onCredential,
        auto_select: false,
        cancel_on_tap_outside: true,
      });
      setGsiReady(true);
      const el = document.getElementById('gsi-btn');
      if (el) {
        el.innerHTML = '';
        window.google.accounts.id.renderButton(el, {
          theme: 'filled_blue',
          size: 'medium',
          text: 'signin_with',
          shape: 'pill',
          width: 180,
        });
      }
    };

    if (window.google?.accounts?.id) {
      boot();
      return;
    }

    const existing = document.querySelector('script[data-gsi]');
    if (existing) {
      existing.addEventListener('load', boot);
      return;
    }
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.defer = true;
    s.setAttribute('data-gsi', '1');
    s.onload = boot;
    document.head.appendChild(s);
  }, [clientId, onCredential, tab]);

  const signOut = () => {
    setUser(null);
    localStorage.removeItem(LS_USER);
    window.google?.accounts?.id?.disableAutoSelect?.();
    setMsg('Signed out');
  };

  const saveKeys = () => {
    localStorage.setItem(LS_KEYS, JSON.stringify(keys));
    setMsg('API keys saved on this device');
  };

  const row = (label: string, value: string) => (
    <div style={{ padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
      <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.45)' }}>{label}</div>
      <div style={{ fontSize: 11, fontWeight: 600 }}>{value}</div>
    </div>
  );

  const keyField = (label: string, field: keyof ApiKeys, hint: string, createUrl: string) => (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <span style={{ fontSize: 10, fontWeight: 600 }}>{label}</span>
        <a
          href={createUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{ fontSize: 9, color: '#8ab4f8', textDecoration: 'none' }}
        >
          Create ↗
        </a>
      </div>
      <input
        value={keys[field]}
        onChange={(e) => setKeys({ ...keys, [field]: e.target.value })}
        placeholder={hint}
        style={{
          width: '100%',
          boxSizing: 'border-box',
          fontSize: 10,
          padding: '6px 8px',
          borderRadius: 8,
          border: '1px solid rgba(255,255,255,0.15)',
          background: 'rgba(255,255,255,0.06)',
          color: '#fff',
          outline: 'none',
        }}
      />
    </div>
  );

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: '#0b0f19',
        color: '#fff',
        overflow: 'hidden',
        fontFamily: 'system-ui,sans-serif',
      }}
    >
      <div
        style={{
          padding: '10px 10px 6px',
          background: 'linear-gradient(135deg,#1a73e8 0%,#174ea6 100%)',
          flexShrink: 0,
        }}
      >
        <div style={{ fontSize: 9, opacity: 0.85 }}>Google · Wear services</div>
        <div style={{ fontSize: 13, fontWeight: 700 }}>Google</div>
        <div style={{ fontSize: 8, opacity: 0.75, marginTop: 2 }}>Simulator companion · not Google LLC product</div>
      </div>

      <div style={{ display: 'flex', gap: 4, padding: '6px 8px', flexShrink: 0, overflowX: 'auto' }}>
        {(
          [
            ['home', 'Home'],
            ['account', 'Account'],
            ['apikeys', 'API keys'],
            ['system', 'System'],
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
              background: tab === id ? brand.color : 'rgba(255,255,255,0.1)',
              color: tab === id ? '#000' : '#ddd',
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '4px 10px 8px', minHeight: 0 }}>
        {msg && (
          <div style={{ fontSize: 9, color: '#81c995', marginBottom: 6 }}>{msg}</div>
        )}

        {tab === 'home' && (
          <>
            <div style={{ fontSize: 11, fontWeight: 600, marginBottom: 6 }}>Services</div>
            {[
              { t: 'Google Account', d: user ? user.email : 'Not signed in', go: 'account' as Tab },
              { t: 'API keys', d: 'YouTube · Gemini · OAuth client', go: 'apikeys' as Tab },
              { t: 'System', d: 'Wear OS style build info', go: 'system' as Tab },
            ].map((x) => (
              <button
                key={x.t}
                type="button"
                onClick={() => setTab(x.go)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '8px 0',
                  background: 'transparent',
                  border: 'none',
                  borderBottom: '1px solid rgba(255,255,255,0.08)',
                  color: '#fff',
                  cursor: 'pointer',
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 600 }}>{x.t}</div>
                <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.5)' }}>{x.d}</div>
              </button>
            ))}
          </>
        )}

        {tab === 'account' && (
          <>
            {user ? (
              <div style={{ textAlign: 'center', paddingTop: 8 }}>
                {user.picture && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.picture}
                    alt=""
                    width={40}
                    height={40}
                    style={{ borderRadius: '50%', marginBottom: 6 }}
                    referrerPolicy="no-referrer"
                  />
                )}
                <div style={{ fontSize: 12, fontWeight: 700 }}>{user.name}</div>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.6)', marginBottom: 10 }}>
                  {user.email}
                </div>
                <button
                  type="button"
                  onClick={signOut}
                  style={{
                    fontSize: 10,
                    padding: '6px 14px',
                    borderRadius: 999,
                    border: 'none',
                    background: 'rgba(255,255,255,0.12)',
                    color: '#fff',
                    cursor: 'pointer',
                  }}
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div style={{ paddingTop: 6 }}>
                <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.65)', lineHeight: 1.4, margin: '0 0 8px' }}>
                  Real Google Sign-In (OAuth). No password is typed here — Google's secure popup is used.
                </p>
                {!clientId ? (
                  <div
                    style={{
                      fontSize: 9,
                      background: 'rgba(234,67,53,0.15)',
                      border: '1px solid rgba(234,67,53,0.4)',
                      borderRadius: 8,
                      padding: 8,
                      lineHeight: 1.4,
                    }}
                  >
                    Set <strong>Google OAuth Client ID</strong> in API keys tab (or env{' '}
                    <code style={{ fontSize: 8 }}>NEXT_PUBLIC_GOOGLE_CLIENT_ID</code>), create it at{' '}
                    <a
                      href="https://console.cloud.google.com/apis/credentials"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: '#8ab4f8' }}
                    >
                      Google Cloud Console
                    </a>
                    . Add your Vercel domain to Authorized JavaScript origins.
                  </div>
                ) : (
                  <>
                    <div id="gsi-btn" style={{ display: 'flex', justifyContent: 'center', minHeight: 40 }} />
                    {!gsiReady && (
                      <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.45)', textAlign: 'center' }}>
                        Loading Google Sign-In…
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </>
        )}

        {tab === 'apikeys' && (
          <>
            <p style={{ fontSize: 9, color: 'rgba(255,255,255,0.55)', margin: '0 0 8px', lineHeight: 1.35 }}>
              Create real keys in Google Cloud, then paste here. Keys stay in this browser (localStorage) unless you
              also set Vercel env vars for server APIs.
            </p>
            {keyField(
              'OAuth 2.0 Client ID',
              'googleClientId',
              'xxx.apps.googleusercontent.com',
              'https://console.cloud.google.com/apis/credentials'
            )}
            {keyField(
              'YouTube Data API key',
              'youtubeApiKey',
              'AIza…',
              'https://console.cloud.google.com/apis/library/youtube.googleapis.com'
            )}
            {keyField(
              'Gemini API key',
              'geminiApiKey',
              'AIza…',
              'https://aistudio.google.com/apikey'
            )}
            {keyField(
              'Maps / Places API key',
              'mapsApiKey',
              'AIza…',
              'https://console.cloud.google.com/apis/library/maps-backend.googleapis.com'
            )}
            <button
              type="button"
              onClick={saveKeys}
              style={{
                width: '100%',
                padding: '8px',
                borderRadius: 10,
                border: 'none',
                background: '#1a73e8',
                color: '#fff',
                fontWeight: 700,
                fontSize: 11,
                cursor: 'pointer',
                marginBottom: 8,
              }}
            >
              Save keys
            </button>
            <a
              href="https://console.cloud.google.com/apis/dashboard"
              target="_blank"
              rel="noopener noreferrer"
              style={{ fontSize: 9, color: '#8ab4f8' }}
            >
              Open Google Cloud API Dashboard ↗
            </a>
          </>
        )}

        {tab === 'system' && (
          <>
            {row('Platform', 'Wear OS style (simulator)')}
            {row('Watch build', brand.fullName)}
            {row('Google Mobile Services', 'Play services profile (sim)')}
            {row('System WebView', 'Device browser engine')}
            {row('Account', user?.email || 'Guest')}
            {row('OAuth client', clientId ? 'Configured' : 'Missing')}
            {row('YouTube key', keys.youtubeApiKey ? 'Saved locally' : 'Not set')}
            {row('Gemini key', keys.geminiApiKey ? 'Saved locally' : 'Not set')}
            <p style={{ fontSize: 8, color: 'rgba(255,255,255,0.4)', marginTop: 10, lineHeight: 1.35 }}>
              This screen mirrors Wear-style Google account + developer API setup for your launcher. It is not published
              by Google and does not replace the official Wear OS / Galaxy Wearable apps.
            </p>
          </>
        )}
      </div>

      <button
        type="button"
        onClick={onBack}
        style={{
          width: '100%',
          padding: '8px',
          background: 'transparent',
          border: 'none',
          borderTop: '1px solid rgba(255,255,255,0.08)',
          color: 'rgba(255,255,255,0.5)',
          fontSize: 10,
          cursor: 'pointer',
          flexShrink: 0,
        }}
      >
        ← Apps
      </button>
    </div>
  );
}
