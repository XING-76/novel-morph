import { NS } from './ns.js';

/** @param {number} seed */
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32;
}
/** @param {string} str */
export function hash(str) {
  let h = 2166136261;
  for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}
/**
 * @template T
 * @param {() => number} r @param {readonly T[]} arr
 * @returns {T}
 */
export const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
/**
 * Fisher–Yates; returns a new array
 * @template T
 * @param {() => number} r @param {readonly T[]} arr
 */
export function shuffle(r, arr) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
/** @param {number} seed */
export const hex = (seed, len = 7) => (rng(seed)() * 2 ** 32).toString(16).padStart(8, '0').slice(0, len);

// ---------- utils ----------
/**
 * @param {string} tag
 * @param {Record<string, string | ((e: Event) => void)>} [attrs]
 * @param {Node | string | null | Array<Node | string | null>} [children]
 */
export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (typeof v === 'function') node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v);
  }
  for (const c of [children].flat()) if (c != null) node.append(c); // strings become text nodes
  return node;
}

/** @param {string} id */
export const byId = (id) => document.getElementById(id);

/** @param {string | null} s */
export function safeJSON(s) {
  try {
    return s ? JSON.parse(s) : null;
  } catch {
    return null;
  }
}

// 16px line icons (drawn for this project, not any brand's logo)
/** @type {Record<string, string>} */
export const ICONS = {
  menu: 'M2 4h12M2 8h12M2 12h12',
  mark: 'M5.5 5.5 2.5 8l3 2.5M10.5 5.5l3 2.5-3 2.5M9 4 7 12',
  search: 'M7 12A5 5 0 1 0 7 2a5 5 0 0 0 0 10zM10.5 10.5 14 14',
  sun: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8 1v1.5M8 13.5V15M1 8h1.5M13.5 8H15M3 3l1 1M12 12l1 1M3 13l1-1M12 4l1-1',
  code: 'M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5',
  issue: 'M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12zM8 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  pr: 'M4 5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM4 5v6M4 14a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM12 14a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM12 11V6a2 2 0 0 0-2-2H7',
  play: 'M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12zM6.5 5.5v5l4-2.5z',
  book: 'M2 3h4a2 2 0 0 1 2 2v9a1.5 1.5 0 0 0-1.5-1.5H2zM14 3h-4a2 2 0 0 0-2 2v9a1.5 1.5 0 0 1 1.5-1.5H14z',
  shield: 'M8 1.5 2.5 3.5v4c0 3.5 2.5 6 5.5 7 3-1 5.5-3.5 5.5-7v-4z',
  graph: 'M2 2v12h12M5 10l3-3 2 2 4-4',
  branch:
    'M5 4a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM5 4v8M5 15a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM11 6a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM11 6c0 3-6 2-6 6',
  file: 'M3.5 1.5h6l3 3v10h-9zM9.5 1.5v3h3',
  folder: 'M1.5 3.5h4.5l1.5 1.5h7v8.5h-13z',
  'folder-open': 'M1.5 3.5h4.5l1.5 1.5h6v2M1.5 3.5v10h11l2-6.5h-11l-2 6.5',
  'chevron-right': 'M6 4l4 4-4 4',
  'chevron-down': 'M4 6l4 4 4-4',
  copy: 'M5.5 5.5h8v8h-8zM10.5 5.5v-3h-8v8h3',
  download: 'M8 2v8M4.5 7 8 10.5 11.5 7M2.5 13.5h11',
  pencil: 'M11 2.5l2.5 2.5-8 8H3v-2.5z',
  info: 'M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM8 7.5v4M8 5h.01',
  bulb: 'M6 12.5h4M6.5 14.5h3M8 1.5a4.5 4.5 0 0 0-2.5 8.2V11h5V9.7A4.5 4.5 0 0 0 8 1.5z',
  report: 'M2.5 2.5h11v8h-6l-3 3v-3h-2zM8 4.5v3M8 9.2h.01',
  alert: 'M8 1.8 1.2 13.8h13.6zM8 6v3.5M8 11.6h.01',
  stop: 'M5.3 1.5h5.4l3.8 3.8v5.4l-3.8 3.8H5.3l-3.8-3.8V5.3zM8 4.8v4M8 11h.01',
  history: 'M2.5 8A5.5 5.5 0 1 0 4.1 4.1M2 2v3h3M8 5v3l2 1.5',
};
/** @param {string} name */
export function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('class', `${NS}-ico`);
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', ICONS[name] || '');
  svg.append(path);
  return svg;
}
