'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { VNode, ParseStats, parseHTML, findTitle, collectResources } from '@/lib/engine';
import PageRenderer from './PageRenderer';

type EngineId = 'own' | 'chrome' | 'firefox' | 'edge' | 'safari';

const ENGINES: {
  id: EngineId;
  name: string;
  short: string;
  color: string;
  mode: 'own' | 'device';
  blurb: string;
}[] = [
  {
    id: 'own',
    name: 'Own Engine',
    short: 'Own',
    color: '#8b5cf6',
    mode: 'own',
    blurb: 'Custom HTML tokenizer + renderer. No page JavaScript.',
  },
  {
    id: 'chrome',
    name: 'Chrome',
    short: 'Chrome',
    color: '#4285f4',
    mode: 'device',
    blurb: 'Uses Chromium/Blink on your device (if you open this site in Chrome).',
  },
  {
    id: 'firefox',
    name: 'Firefox',
    short: 'Firefox',
    color: '#ff7139',
    mode: 'device',
    blurb: 'Uses Gecko on your device (if you open this site in Firefox).',
  },
  {
    id: 'edge',
    name: 'Edge',
    short: 'Edge',
    color: '#0078d4',
    mode: 'device',
    blurb: 'Uses Chromium on your device (if you open this site in Edge).',
  },
  {
    id: 'safari',
    name: 'Safari',
    short: 'Safari',
    color: '#06c',
    mode: 'device',
    blurb: 'Uses WebKit on your device (if you open this site in Safari).',
  },
];

type FetchResult = {
  finalUrl: string;
  status: number;
  statusText: string;
  headers: Record<string, string>;
  requestHeaders: Record<string, string>;
  setCookies: string[];
  redirects: { url: string; status: number; location: string }[];
  contentType: string;
  bytes: number;
  ms: number;
  truncated: boolean;
  html: string;
  note?: string;
};
type Cookie = {
  name: string;
  value: string;
  domain: string;
  path: string;
  expires: string;
  secure: boolean;
  httpOnly: boolean;
  sameSite: string;
};
type Tab = {
  id: number;
  url: string;
  input: string;
  title: string;
  loading: boolean;
  error: string;
  res: FetchResult | null;
  tree: VNode | null;
  stats: ParseStats | null;
  history: string[];
  idx: number;
  log: string[];
  parseMs: number;
};
type Bookmark = { url: string; title: string };
type HistoryItem = { url: string; title: string; t: number };
type DevTab = 'Elements' | 'Network' | 'Headers' | 'Cookies' | 'Storage' | 'Source' | 'Console';

const DEV_TABS: DevTab[] = ['Elements', 'Network', 'Headers', 'Cookies', 'Storage', 'Source', 'Console'];
const LS_ENGINE = 'ob.engine.locked';

const newTab = (id: number): Tab => ({
  id,
  url: '',
  input: '',
  title: 'New Tab',
  loading: false,
  error: '',
  res: null,
  tree: null,
  stats: null,
  history: [],
  idx: -1,
  log: [],
  parseMs: 0,
});

function loadLS<T>(k: string, d: T): T {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : d;
  } catch {
    return d;
  }
}
function saveLS(k: string, v: unknown) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* ignore */
  }
}

function unwrap(u: string): string {
  try {
    const x = new URL(u);
    if (x.hostname.endsWith('duckduckgo.com') && x.pathname === '/l/') {
      const t = x.searchParams.get('uddg');
      if (t) return t;
    }
  } catch {
    /* keep */
  }
  return u;
}

function normalize(raw: string, engine: EngineId): string {
  const t = raw.trim();
  if (!t) return 'own://newtab';
  const low = t.toLowerCase();
  if (low.startsWith('own://')) return t;
  if (low.startsWith('http://') || low.startsWith('https://')) return unwrap(t);
  if (!t.includes(' ') && t.includes('.') && !t.endsWith('.')) return 'https://' + t;

  // Search depends on locked engine
  if (engine === 'own') {
    return 'own://search?q=' + encodeURIComponent(t);
  }
  // Device engines: real search pages for that ecosystem
  if (engine === 'firefox') {
    return 'https://www.bing.com/search?q=' + encodeURIComponent(t);
  }
  if (engine === 'edge') {
    return 'https://www.bing.com/search?q=' + encodeURIComponent(t) + '&form=EDGEAR';
  }
  if (engine === 'safari') {
    return 'https://www.google.com/search?q=' + encodeURIComponent(t) + '&client=safari';
  }
  // chrome default search
  return 'https://www.google.com/search?q=' + encodeURIComponent(t);
}

function parseSetCookie(raw: string, host: string): Cookie {
  const parts = raw.split(';').map((p) => p.trim());
  const eq = parts[0].indexOf('=');
  const c: Cookie = {
    name: eq === -1 ? '' : parts[0].slice(0, eq),
    value: eq === -1 ? parts[0] : parts[0].slice(eq + 1),
    domain: host,
    path: '/',
    expires: 'Session',
    secure: false,
    httpOnly: false,
    sameSite: '-',
  };
  for (const p of parts.slice(1)) {
    const i = p.indexOf('=');
    const k = (i === -1 ? p : p.slice(0, i)).toLowerCase();
    const v = i === -1 ? '' : p.slice(i + 1);
    if (k === 'domain') c.domain = v.replace(/^\./, '');
    else if (k === 'path') c.path = v || '/';
    else if (k === 'expires') c.expires = v;
    else if (k === 'max-age') {
      const s = parseInt(v, 10);
      if (!isNaN(s)) c.expires = new Date(Date.now() + s * 1000).toUTCString();
    } else if (k === 'secure') c.secure = true;
    else if (k === 'httponly') c.httpOnly = true;
    else if (k === 'samesite') c.sameSite = v;
  }
  return c;
}

const ui = {
  btn: {
    background: 'transparent',
    border: 'none',
    color: '#e8eaed',
    fontSize: 16,
    cursor: 'pointer',
    padding: '4px 8px',
    borderRadius: 6,
  } as const,
  cell: {
    padding: '3px 8px',
    borderBottom: '1px solid #333',
    textAlign: 'left' as const,
    verticalAlign: 'top' as const,
    wordBreak: 'break-all' as const,
  },
  mono: { fontFamily: 'ui-monospace, Menlo, Consolas, monospace', fontSize: 12 } as const,
};

function TreeNode({ node, depth }: { node: VNode; depth: number }) {
  const [open, setOpen] = useState(depth < 3);
  if (node.tag === '#document') {
    return (
      <>
        {node.children.map((c, i) => (
          <TreeNode key={i} node={c} depth={0} />
        ))}
      </>
    );
  }
  if (node.tag === '#text') {
    const t = (node.text || '').trim();
    return t ? <div style={{ paddingLeft: 14, color: '#bdbdbd' }}>{t.slice(0, 120)}</div> : null;
  }
  const attrs = Object.entries(node.attrs)
    .slice(0, 6)
    .map(([k, v]) => (
      <span key={k}>
        {' '}
        <span style={{ color: '#9cdcfe' }}>{k}</span>=
        <span style={{ color: '#ce9178' }}>"{v.slice(0, 40)}"</span>
      </span>
    ));
  const has = node.children.length > 0;
  return (
    <div style={{ paddingLeft: depth === 0 ? 0 : 14 }}>
      <div onClick={() => has && setOpen((o) => !o)} style={{ cursor: has ? 'pointer' : 'default' }}>
        <span style={{ color: '#808080' }}>{has ? (open ? '▾ ' : '▸ ') : '  '}</span>
        <span style={{ color: '#569cd6' }}><{node.tag}</span>
        {attrs}
        <span style={{ color: '#569cd6' }}>></span>
      </div>
      {open &&
        node.children.map((c, i) => (
          <TreeNode key={i} node={c} depth={depth + 1} />
        ))}
    </div>
  );
}

function Table({ rows, head }: { rows: (string | number)[][]; head?: string[] }) {
  return (
    <table style={{ borderCollapse: 'collapse', width: '100%', ...ui.mono }}>
      {head && (
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} style={{ ...ui.cell, color: '#9aa0a6' }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
      )}
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            {r.map((c, j) => (
              <td key={j} style={ui.cell}>
                {c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function DevTools(props: {
  tab: Tab;
  devTab: DevTab;
  setDevTab: (d: DevTab) => void;
  cookies: Cookie[];
  setCookies: Dispatch<SetStateAction<Cookie[]>>;
  bookmarks: Bookmark[];
  history: HistoryItem[];
  setHistory: Dispatch<SetStateAction<HistoryItem[]>>;
  engine: (typeof ENGINES)[number];
}) {
  const { tab, devTab, setDevTab, cookies, setCookies, history, setHistory, engine } = props;
  const res = tab.res;
  const resources = tab.tree && res ? collectResources(tab.tree, res.finalUrl) : [];
  let body: React.ReactNode = (
    <div style={{ color: '#9aa0a6', padding: 8 }}>
      Engine locked: <strong style={{ color: engine.color }}>{engine.name}</strong> ({engine.mode})
    </div>
  );
  if (devTab === 'Elements' && tab.tree)
    body = (
      <div style={ui.mono}>
        <TreeNode node={tab.tree} depth={0} />
      </div>
    );
  else if (devTab === 'Network' && res) {
    body = (
      <>
        <Table
          head={['Status', 'Type', 'Size', 'URL']}
          rows={[[res.status, res.contentType, res.bytes + ' B', res.finalUrl]]}
        />
        <Table head={['Type', 'URL']} rows={resources.map((r) => [r.type, r.url])} />
      </>
    );
  } else if (devTab === 'Headers' && res) {
    body = <Table rows={Object.entries(res.headers)} />;
  } else if (devTab === 'Cookies') {
    body = (
      <div style={{ padding: 8 }}>
        <button type="button" onClick={() => setCookies([])} style={{ ...ui.btn, fontSize: 12, color: '#8ab4f8' }}>
          Clear ({cookies.length})
        </button>
        <Table head={['Name', 'Value', 'Domain']} rows={cookies.map((c) => [c.name, c.value.slice(0, 40), c.domain])} />
      </div>
    );
  } else if (devTab === 'Storage') {
    body = (
      <div style={{ padding: 8 }}>
        <button type="button" onClick={() => setHistory([])} style={{ ...ui.btn, fontSize: 12, color: '#8ab4f8' }}>
          Clear history
        </button>
        <Table
          head={['Time', 'Title']}
          rows={history.slice(0, 40).map((h) => [new Date(h.t).toLocaleString(), h.title])}
        />
      </div>
    );
  } else if (devTab === 'Source' && res) {
    body = (
      <pre style={{ margin: 0, padding: 8, whiteSpace: 'pre-wrap', wordBreak: 'break-all', ...ui.mono }}>
        {res.html.slice(0, 120000)}
      </pre>
    );
  } else if (devTab === 'Console') {
    body = (
      <div style={{ padding: 8, ...ui.mono }}>
        {tab.log.map((l, i) => (
          <div key={i}>{l}</div>
        ))}
      </div>
    );
  }

  return (
    <div
      style={{
        height: '28vh',
        minHeight: 120,
        display: 'flex',
        flexDirection: 'column',
        background: '#1e1e1e',
        borderTop: '1px solid #3c3c3c',
        flexShrink: 0,
      }}
    >
      <div style={{ display: 'flex', gap: 2, background: '#252526', padding: '0 6px', overflowX: 'auto' }}>
        {DEV_TABS.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setDevTab(d)}
            style={{
              ...ui.btn,
              fontSize: 11,
              padding: '6px 8px',
              borderRadius: 0,
              borderBottom: devTab === d ? '2px solid #8ab4f8' : '2px solid transparent',
              color: devTab === d ? '#fff' : '#9aa0a6',
            }}
          >
            {d}
          </button>
        ))}
      </div>
      <div style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>{body}</div>
    </div>
  );
}

export default function BrowserApp() {
  const [tabs, setTabs] = useState<Tab[]>([newTab(1)]);
  const [activeId, setActiveId] = useState(1);
  const [devOpen, setDevOpen] = useState(false);
  const [devTab, setDevTab] = useState<DevTab>('Console');
  const [cookies, setCookies] = useState<Cookie[]>([]);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [ready, setReady] = useState(false);
  const [engineId, setEngineId] = useState<EngineId>('chrome');
  const [pickerOpen, setPickerOpen] = useState(false);
  const nextId = useRef(2);
  const tabsRef = useRef(tabs);
  tabsRef.current = tabs;

  const engine = ENGINES.find((e) => e.id === engineId) || ENGINES[1];
  const isDevice = engine.mode === 'device';

  useEffect(() => {
    setCookies(loadLS('ob.cookies', []));
    setBookmarks(loadLS('ob.bookmarks', []));
    setHistory(loadLS('ob.history', []));
    const saved = loadLS<EngineId | null>(LS_ENGINE, null);
    if (saved && ENGINES.some((e) => e.id === saved)) setEngineId(saved);
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) saveLS('ob.cookies', cookies);
  }, [cookies, ready]);
  useEffect(() => {
    if (ready) saveLS('ob.bookmarks', bookmarks);
  }, [bookmarks, ready]);
  useEffect(() => {
    if (ready) saveLS('ob.history', history);
  }, [history, ready]);

  /** Lock engine until user picks another */
  const lockEngine = (id: EngineId) => {
    setEngineId(id);
    saveLS(LS_ENGINE, id);
    setPickerOpen(false);
  };

  const patch = useCallback((id: number, p: Partial<Tab>) => {
    setTabs((ts) => ts.map((t) => (t.id === id ? { ...t, ...p } : t)));
  }, []);

  const load = useCallback(
    async (id: number, raw: string, mode: 'push' | 'none' = 'push', eng?: EngineId) => {
      const useEng = eng || engineId;
      const url = normalize(raw, useEng);
      if (!url) {
        patch(id, {
          res: null,
          tree: null,
          stats: null,
          error: '',
          input: '',
          title: 'New Tab',
          loading: false,
        });
        return;
      }

      const log = (m: string) =>
        setTabs((ts) =>
          ts.map((t) =>
            t.id === id ? { ...t, log: [...t.log, new Date().toLocaleTimeString() + '  ' + m].slice(-200) } : t
          )
        );

      const engMeta = ENGINES.find((e) => e.id === useEng) || ENGINES[1];
      patch(id, { loading: true, error: '', input: url });
      log('Engine=' + engMeta.name + ' · GET ' + url);

      // Device engines: set URL immediately so real browser engine can paint
      if (engMeta.mode === 'device' && url.startsWith('http')) {
        setTabs((ts) =>
          ts.map((t) => {
            if (t.id !== id) return t;
            let hist = t.history;
            let idx = t.idx;
            if (mode === 'push') {
              hist = [...t.history.slice(0, t.idx + 1), url];
              idx = hist.length - 1;
            }
            let host = url;
            try {
              host = new URL(url).hostname;
            } catch {
              /* */
            }
            return {
              ...t,
              url,
              input: url,
              title: host,
              loading: false,
              error: '',
              history: hist,
              idx,
            };
          })
        );
        setHistory((h) => [{ url, title: url, t: Date.now() }, ...h].slice(0, 200));
        // Still fetch in background for DevTools when possible
        try {
          const r = await fetch('/api/browse?url=' + encodeURIComponent(url));
          const data = await r.json();
          if (r.ok && data.html) {
            const { root, stats } = parseHTML(data.html);
            const title = findTitle(root) || data.title || url;
            patch(id, {
              res: data as FetchResult,
              tree: root,
              stats,
              title,
              parseMs: 0,
            });
            if (data.setCookies?.length) {
              let host = '';
              try {
                host = new URL(data.finalUrl || url).hostname;
              } catch {
                /* */
              }
              const parsed = data.setCookies.map((c: string) => parseSetCookie(c, host));
              setCookies((prev) => [...parsed, ...prev].slice(0, 100));
            }
            log('Background parse OK · ' + stats.nodes + ' nodes');
          }
        } catch {
          log('Background fetch skipped');
        }
        return;
      }

      // Own engine path
      try {
        const r = await fetch('/api/browse?url=' + encodeURIComponent(url));
        const data = await r.json();
        if (!r.ok || data.error) throw new Error(data.error || 'HTTP ' + r.status);
        const res = data as FetchResult;
        const p0 = performance.now();
        const { root, stats } = parseHTML(res.html || '');
        const parseMs = Math.round(performance.now() - p0);
        let host = '';
        try {
          host = new URL(res.finalUrl).hostname;
        } catch {
          host = res.finalUrl;
        }
        const title = findTitle(root) || host || res.finalUrl;
        log(res.status + ' · ' + res.bytes + ' B · ' + stats.nodes + ' nodes');
        if (res.setCookies?.length) {
          const parsed = res.setCookies.map((c) => parseSetCookie(c, host));
          setCookies((prev) => {
            const next = [...prev];
            for (const c of parsed) {
              const i = next.findIndex((x) => x.name === c.name && x.domain === c.domain);
              if (i >= 0) next[i] = c;
              else next.push(c);
            }
            return next;
          });
        }
        setTabs((ts) =>
          ts.map((t) => {
            if (t.id !== id) return t;
            let hist = t.history;
            let idx = t.idx;
            if (mode === 'push') {
              hist = [...t.history.slice(0, t.idx + 1), res.finalUrl];
              idx = hist.length - 1;
            }
            return {
              ...t,
              url: res.finalUrl,
              input: res.finalUrl,
              title,
              loading: false,
              error: '',
              res,
              tree: root,
              stats,
              history: hist,
              idx,
              parseMs,
            };
          })
        );
        setHistory((h) => [{ url: res.finalUrl, title, t: Date.now() }, ...h].slice(0, 200));
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Failed';
        log('ERROR ' + msg);
        patch(id, { loading: false, error: msg });
      }
    },
    [patch, engineId]
  );

  useEffect(() => {
    if (ready) load(1, 'own://newtab', 'push');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const go = (id: number, delta: number) => {
    const t = tabsRef.current.find((x) => x.id === id);
    if (!t) return;
    const ni = t.idx + delta;
    if (ni < 0 || ni >= t.history.length) return;
    patch(id, { idx: ni });
    load(id, t.history[ni], 'none');
  };

  const addTab = () => {
    const id = nextId.current++;
    setTabs((ts) => [...ts, newTab(id)]);
    setActiveId(id);
    setTimeout(() => load(id, 'own://newtab', 'push'), 0);
  };

  const closeTab = (id: number) => {
    const rest = tabsRef.current.filter((t) => t.id !== id);
    if (rest.length === 0) {
      const nid = nextId.current++;
      setTabs([newTab(nid)]);
      setActiveId(nid);
      setTimeout(() => load(nid, 'own://newtab', 'push'), 0);
      return;
    }
    setTabs(rest);
    if (activeId === id) setActiveId(rest[rest.length - 1].id);
  };

  const tab = tabs.find((t) => t.id === activeId) ?? tabs[0];
  const isBm = !!tab.url && bookmarks.some((b) => b.url === tab.url);
  const navigate = (u: string) => load(tab.id, u, 'push');
  const isHttp = !!(tab.url && tab.url.startsWith('http'));

  return (
    <div
      style={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: '#202124',
        color: '#e8eaed',
        fontFamily: 'system-ui, sans-serif',
        fontSize: 13,
      }}
    >
      {/* Tabs */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: 2,
          padding: '6px 8px 0',
          background: '#171717',
          overflowX: 'auto',
          flexShrink: 0,
        }}
      >
        <a href="/" style={{ ...ui.btn, textDecoration: 'none', alignSelf: 'center' }}>
          ⌚
        </a>
        {tabs.map((t) => (
          <div
            key={t.id}
            onClick={() => setActiveId(t.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              maxWidth: 200,
              minWidth: 90,
              padding: '7px 10px',
              borderRadius: '8px 8px 0 0',
              cursor: 'pointer',
              background: t.id === activeId ? '#202124' : '#2a2a2a',
              color: t.id === activeId ? '#fff' : '#9aa0a6',
            }}
          >
            <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {t.loading ? '…' : t.title}
            </span>
            <span
              onClick={(e) => {
                e.stopPropagation();
                closeTab(t.id);
              }}
            >
              ×
            </span>
          </div>
        ))}
        <button type="button" onClick={addTab} style={{ ...ui.btn, alignSelf: 'center' }}>
          +
        </button>
      </div>

      {/* Toolbar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          load(tab.id, tab.input, 'push');
        }}
        style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 8px', flexShrink: 0 }}
      >
        <button
          type="button"
          onClick={() => go(tab.id, -1)}
          disabled={tab.idx <= 0}
          style={{ ...ui.btn, opacity: tab.idx <= 0 ? 0.3 : 1 }}
        >
          ←
        </button>
        <button
          type="button"
          onClick={() => go(tab.id, 1)}
          disabled={tab.idx >= tab.history.length - 1}
          style={{ ...ui.btn, opacity: tab.idx >= tab.history.length - 1 ? 0.3 : 1 }}
        >
          →
        </button>
        <button type="button" onClick={() => tab.url && load(tab.id, tab.url, 'none')} style={ui.btn}>
          ⟳
        </button>
        <input
          value={tab.input}
          onChange={(e) => patch(tab.id, { input: e.target.value })}
          placeholder={
            isDevice ? 'Search with ' + engine.name + '…' : 'Search (Own engine) or URL'
          }
          spellCheck={false}
          style={{
            flex: 1,
            minWidth: 0,
            background: '#303134',
            border: '1px solid #3c4043',
            borderRadius: 999,
            padding: '7px 14px',
            color: '#e8eaed',
            fontSize: 14,
            outline: 'none',
          }}
        />
        <button
          type="button"
          onClick={() => setPickerOpen((o) => !o)}
          style={{
            ...ui.btn,
            fontSize: 12,
            background: engine.color,
            color: '#fff',
            borderRadius: 8,
            fontWeight: 600,
            padding: '6px 10px',
            whiteSpace: 'nowrap',
          }}
          title="Change engine (currently locked)"
        >
          🔒 {engine.short}
        </button>
        <button type="button" onClick={() => setDevOpen((o) => !o)} style={ui.btn}>
          {'</>'}
        </button>
      </form>

      {/* Engine picker — only changes when user explicitly selects */}
      {pickerOpen && (
        <div
          style={{
            margin: '0 8px 8px',
            padding: 12,
            background: '#2c2c2e',
            borderRadius: 12,
            border: '1px solid #3c4043',
          }}
        >
          <div style={{ fontSize: 12, color: '#9aa0a6', marginBottom: 8 }}>
            Select engine — <strong style={{ color: '#fff' }}>locks</strong> until you pick another.
            Search & pages use the locked engine.
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {ENGINES.map((e) => (
              <button
                key={e.id}
                type="button"
                onClick={() => lockEngine(e.id)}
                style={{
                  flex: '1 1 120px',
                  textAlign: 'left',
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: engineId === e.id ? '2px solid ' + e.color : '1px solid #444',
                  background: engineId === e.id ? e.color + '33' : '#1c1c1e',
                  color: '#eee',
                  cursor: 'pointer',
                }}
              >
                <div style={{ fontWeight: 700, color: e.color }}>
                  {engineId === e.id ? '🔒 ' : ''}
                  {e.name}
                </div>
                <div style={{ fontSize: 11, color: '#9aa0a6', marginTop: 4 }}>{e.blurb}</div>
              </button>
            ))}
          </div>
          <p style={{ fontSize: 11, color: '#666', margin: '10px 0 0', lineHeight: 1.4 }}>
            Note: Chrome / Firefox / Edge / Safari options use the <em>real engine of the browser you
            opened this website in</em> (cannot load a different OS browser binary inside a webpage).
            Open this site in Chrome to use Chrome's engine, in Firefox for Gecko, etc. Own Engine
            is the only fully custom parser.
          </p>
        </div>
      )}

      <div style={{ padding: '0 12px 6px', fontSize: 11, color: '#9aa0a6' }}>
        Locked: <span style={{ color: engine.color, fontWeight: 600 }}>{engine.name}</span>
        {' · '}
        {isDevice
          ? 'Device engine · search → ' +
            (engineId === 'firefox' || engineId === 'edge' ? 'Bing' : 'Google')
          : 'Own parser · search → built-in Wikipedia results'}
      </div>

      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
        <div style={{ flex: 1, overflow: 'auto', background: '#fff', color: '#202124', position: 'relative' }}>
          {tab.loading && <div style={{ padding: 24, color: '#5f6368' }}>Loading…</div>}
          {!tab.loading && isDevice && isHttp && (
            <iframe
              title={tab.title}
              src={tab.url}
              style={{ width: '100%', height: '100%', minHeight: '62vh', border: 0, display: 'block' }}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads allow-modals allow-presentation allow-top-navigation-by-user-activation"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              referrerPolicy="no-referrer-when-downgrade"
            />
          )}
          {!tab.loading && (!isDevice || (tab.url && tab.url.startsWith('own://'))) && tab.tree && (
            <div style={{ padding: 12, maxWidth: 960, margin: '0 auto' }}>
              <PageRenderer node={tab.tree} base={tab.res?.finalUrl || tab.url} onNavigate={navigate} />
            </div>
          )}
          {!tab.loading && !tab.tree && !(isDevice && isHttp) && (
            <div style={{ padding: 24, color: '#5f6368' }}>Enter a URL or search above.</div>
          )}
        </div>
        {devOpen && (
          <DevTools
            tab={tab}
            devTab={devTab}
            setDevTab={setDevTab}
            cookies={cookies}
            setCookies={setCookies}
            bookmarks={bookmarks}
            history={history}
            setHistory={setHistory}
            engine={engine}
          />
        )}
      </div>
    </div>
  );
}
