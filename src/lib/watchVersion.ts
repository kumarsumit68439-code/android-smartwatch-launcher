/** Installed watch OS version — features unlock only after in-app update install */

export const DEFAULT_WATCH_VERSION = '1.0.0';
export const LS_WATCH_VERSION = 'watch.os.version';

export type WatchFeatures = {
  googlePlayground: boolean;
  googleApiCreate: boolean;
  googleProfileBio: boolean;
  enhancedAppsGrid: boolean;
  mapsLive: boolean;
  weatherLive: boolean;
  uiThemeV2: boolean;
};

/** Features unlocked at or above each version */
const VERSION_FEATURES: Record<string, Partial<WatchFeatures>> = {
  '1.0.0': {
    googlePlayground: false,
    googleApiCreate: false,
    googleProfileBio: false,
    enhancedAppsGrid: false,
    mapsLive: true,
    weatherLive: true,
    uiThemeV2: false,
  },
  '2.0.0': {
    googlePlayground: true,
    googleApiCreate: true,
    googleProfileBio: true,
    enhancedAppsGrid: true,
  },
  '2.4.0': {
    uiThemeV2: true,
  },
};

function parseVer(v: string): number[] {
  return v.split('.').map((x) => parseInt(x, 10) || 0);
}

export function compareVersions(a: string, b: string): number {
  const aa = parseVer(a);
  const bb = parseVer(b);
  const n = Math.max(aa.length, bb.length);
  for (let i = 0; i < n; i++) {
    const d = (aa[i] || 0) - (bb[i] || 0);
    if (d !== 0) return d > 0 ? 1 : -1;
  }
  return 0;
}

export function getInstalledVersion(): string {
  if (typeof window === 'undefined') return DEFAULT_WATCH_VERSION;
  try {
    return localStorage.getItem(LS_WATCH_VERSION) || DEFAULT_WATCH_VERSION;
  } catch {
    return DEFAULT_WATCH_VERSION;
  }
}

export function setInstalledVersion(v: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(LS_WATCH_VERSION, v);
  try {
    window.dispatchEvent(new CustomEvent('watch-os-updated', { detail: { version: v } }));
  } catch {
    /* ignore */
  }
}

export function featuresForVersion(version: string): WatchFeatures {
  const base: WatchFeatures = {
    googlePlayground: false,
    googleApiCreate: false,
    googleProfileBio: false,
    enhancedAppsGrid: false,
    mapsLive: true,
    weatherLive: true,
    uiThemeV2: false,
  };
  const keys = Object.keys(VERSION_FEATURES).sort(compareVersions);
  for (const k of keys) {
    if (compareVersions(version, k) >= 0) {
      Object.assign(base, VERSION_FEATURES[k]);
    }
  }
  return base;
}

export function getInstalledFeatures(): WatchFeatures {
  return featuresForVersion(getInstalledVersion());
}
