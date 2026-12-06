'use client';

import { createElement } from 'react';
import type { CSSProperties, MouseEvent, ReactNode } from 'react';
import { VNode, resolveHttp } from '@/lib/engine';

// Own renderer: turns the parsed tree into React elements using a built-in default stylesheet.
// No page scripts run, no iframe is used, and form controls are not rendered.

const SKIP = new Set([
  'script', 'style', 'noscript', 'iframe', 'object', 'embed', 'svg', 'canvas', 'template', 'head', 'title', 'meta',
  'link', 'base', 'input', 'select', 'textarea', 'button', 'option', 'datalist', 'audio', 'video', 'source', 'track', 'map', 'area',
]);

const ELEMENTS = new Set([
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'ul', 'ol', 'li', 'blockquote', 'pre', 'code', 'kbd', 'samp', 'table', 'thead',
  'tbody', 'tfoot', 'tr', 'td', 'th', 'strong', 'b', 'em', 'i', 'u', 's', 'del', 'ins', 'small', 'mark', 'sub', 'sup', 'span',
  'q', 'abbr', 'cite', 'label', 'dt', 'dd',
]);

const BLOCKS = new Set([
  'div', 'section', 'article', 'header', 'footer', 'nav', 'aside', 'main', 'figure', 'figcaption', 'address', 'details',
  'summary', 'form', 'body', 'html', 'center', 'fieldset', 'dl', 'caption',
]);

const mono: CSSProperties = { fontFamily: 'ui-monospace, Menlo, Consolas, monospace', background: '#f1f3f4', padding: '0 3px', fontSize: '0.9em' };

const UA: Record<string, CSSProperties> = {
  h1: { fontSize: '2em', fontWeight: 700, margin: '0.67em 0' },
  h2: { fontSize: '1.5em', fontWeight: 700, margin: '0.75em 0' },
  h3: { fontSize: '1.17em', fontWeight: 700, margin: '0.83em 0' },
  h4: { fontWeight: 700, margin: '1em 0' },
  h5: { fontSize: '0.83em', fontWeight: 700, margin: '1.2em 0' },
  h6: { fontSize: '0.67em', fontWeight: 700, margin: '1.5em 0' },
  p: { margin: '1em 0' },
  a: { color: '#1a0dab', textDecoration: 'underline', cursor: 'pointer' },
  ul: { margin: '1em 0', paddingLeft: '2em', listStyle: 'disc' },
  ol: { margin: '1em 0', paddingLeft: '2em', listStyle: 'decimal' },
  li: { display: 'list-item' },
  dt: { fontWeight: 700 },
  dd: { marginLeft: '2em' },
  blockquote: { margin: '1em 0 1em 1.5em', paddingLeft: 12, borderLeft: '3px solid #ccc', color: '#444' },
  pre: { margin: '1em 0', padding: 10, background: '#f1f3f4', overflow: 'auto', whiteSpace: 'pre', fontFamily: 'ui-monospace, Menlo, Consolas, monospace', fontSize: 13 },
  code: mono,
  kbd: mono,
  samp: mono,
  table: { borderCollapse: 'collapse', margin: '0.5em 0', maxWidth: '100%' },
  td: { border: '1px solid #ddd', padding: 4, verticalAlign: 'top' },
  th: { border: '1px solid #ddd', padding: 4, fontWeight: 700, background: '#f6f6f6' },
  hr: { border: 0, borderTop: '1px solid #ccc', margin: '0.5em 0' },
  img: { maxWidth: '100%', height: 'auto' },
  strong: { fontWeight: 700 },
  b: { fontWeight: 700 },
  em: { fontStyle: 'italic' },
  i: { fontStyle: 'italic' },
  u: { textDecoration: 'underline' },
  s: { textDecoration: 'line-through' },
  del: { textDecoration: 'line-through' },
  small: { fontSize: '0.83em' },
  mark: { background: '#ff0' },
  sub: { fontSize: '0.75em', verticalAlign: 'sub' },
  sup: { fontSize: '0.75em', verticalAlign: 'super' },
  center: { textAlign: 'center' },
  summary: { fontWeight: 700 },
};

function safeSrc(raw: string, base: string): string {
  if (!raw) return '';
  if (raw.startsWith('data:image/') && !raw.startsWith('data:image/svg')) return raw;
  return resolveHttp(raw, base) || '';
}

interface Props {
  node: VNode;
  base: string;
  onNavigate: (url: string) => void;
}

function renderNode(n: VNode, base: string, nav: (u: string) => void, key: string): ReactNode {
  if (n.tag === '#text') {
    const t = (n.text || '').replace(/\s+/g, ' ');
    return t || null;
  }
  if (n.tag === '#document') return n.children.map((c, i) => renderNode(c, base, nav, key + '.' + i));
  if (SKIP.has(n.tag)) return null;

  if (n.tag === 'br') return createElement('br', { key });
  if (n.tag === 'hr') return createElement('hr', { key, style: UA.hr });

  if (n.tag === 'img') {
    const first = n.attrs.src && !n.attrs.src.startsWith('data:image/gif') ? n.attrs.src : n.attrs['data-src'] || n.attrs.src || '';
    const src = safeSrc(first, base);
    if (!src) return null;
    return createElement('img', { key, src, alt: n.attrs.alt || '', loading: 'lazy', referrerPolicy: 'no-referrer', style: UA.img });
  }

  const kids = n.children.map((c, i) => renderNode(c, base, nav, key + '.' + i));

  if (n.tag === 'a') {
    const href = n.attrs.href || '';
    const abs = resolveHttp(href, base);
    return createElement(
      'a',
      {
        key,
        href: abs || undefined,
        title: n.attrs.title,
        style: UA.a,
        onClick: (e: MouseEvent) => {
          e.preventDefault();
          if (abs && !href.startsWith('#')) nav(abs);
        },
      },
      kids
    );
  }

  const tag = ELEMENTS.has(n.tag) ? n.tag : BLOCKS.has(n.tag) ? 'div' : 'span';
  return createElement(tag, { key, style: UA[n.tag] }, kids);
}

export default function PageRenderer({ node, base, onNavigate }: Props) {
  return <>{renderNode(node, base, onNavigate, 'r')}</>;
}
