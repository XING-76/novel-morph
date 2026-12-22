import { NS } from './core.js';
import { el, safeJSON } from './util.js';
import { repoOf, fileName } from './fake/meta.js';

/** @typedef {import('./types.js').Chapter} Chapter */
/** @typedef {import('./types.js').BookInfo} BookInfo */

/**
 * Where the reader stopped in one book. `line` is the index of the chapter line at the top of the screen, not a
 * pixel offset, so it stays right when the filler-block density changes.
 * @typedef {{
 *   site: string, indexUrl: string, title: string, author: string,
 *   chapterUrl: string, chapterNumber: number, line: number, t: number,
 * }} Progress
 */

const KEY = `${NS}:progress`;
const MAX_BOOKS = 200;
const POLL_MS = 1000;
/** Lines above this offset from the top of the viewport count as read past (sticky headers stay clear) */
const TOP_OFFSET = 80;

// Tampermonkey storage is shared by every site; without it (another userscript manager) fall back to this site only
const hasGM = typeof GM_getValue === 'function' && typeof GM_setValue === 'function';

/** @returns {Record<string, Progress>} */
function readAll() {
  const v = hasGM ? GM_getValue(KEY, null) : safeJSON(localStorage.getItem(KEY));
  return v && typeof v === 'object' ? v : {};
}

/** @param {Record<string, Progress>} all */
function writeAll(all) {
  const kept = Object.fromEntries(
    Object.entries(all)
      .toSorted(([, a], [, b]) => b.t - a.t)
      .slice(0, MAX_BOOKS),
  );
  if (hasGM) GM_setValue(KEY, kept);
  else localStorage.setItem(KEY, JSON.stringify(kept));
}

/** @param {string} indexUrl */
export const getProgress = (indexUrl) => readAll()[indexUrl] || null;

/** Books read most recently first @param {number} [n] */
export const recentBooks = (n = 10) =>
  Object.values(readAll())
    .toSorted((a, b) => b.t - a.t)
    .slice(0, n);

/** @param {Omit<Progress, 't'>} p Keeps a title / author learned earlier when this page does not know them */
function save(p) {
  const all = readAll();
  const prev = all[p.indexUrl];
  all[p.indexUrl] = {
    ...p,
    title: p.title || prev?.title || '',
    author: p.author || prev?.author || '',
    t: Date.now(),
  };
  writeAll(all);
}

/** @type {(() => void) | null} */
let stopTracking = null;

/**
 * Track reading on a chapter view: return to the saved line when this is the saved chapter, offer to jump ahead
 * when a later chapter of the book was read last (only for the chapter the page loaded with, not for in-place
 * switches), then record the top visible line as the reader scrolls. Scroll events never reach page listeners
 * while the view is morphed (see shield.js), so the position is polled.
 * @param {string} site @param {Chapter} data @param {BookInfo | null} book @param {boolean} pageLoad
 */
export function trackChapter(site, data, book, pageLoad) {
  stopTracking?.();
  const chapterUrl = location.href;
  const prev = getProgress(data.indexUrl);
  let line = 0;
  // Opening an earlier chapter (a quick look back) must not overwrite where the reader got to: keep the saved
  // progress until they actually read here, i.e. scroll
  let reading = true;
  if (prev && prev.chapterUrl === chapterUrl && prev.line > 0) {
    line = prev.line;
    scrollToLine(line);
  } else if (pageLoad && prev && prev.chapterNumber > data.chapterNumber) {
    showResume(prev);
    reading = false;
  }

  const record = () =>
    save({
      site,
      indexUrl: data.indexUrl,
      title: book?.title || '',
      author: book?.author || '',
      chapterUrl,
      chapterNumber: data.chapterNumber,
      line,
    });
  if (reading) record();

  let lastY = scrollY;
  const timer = setInterval(() => {
    if (scrollY === lastY) return;
    lastY = scrollY;
    const top = topLine();
    if (top !== line || !reading) {
      line = top;
      reading = true;
      record();
    }
  }, POLL_MS);
  stopTracking = () => clearInterval(timer);
}

/** Index of the first chapter line still below the top of the viewport */
function topLine() {
  for (const node of document.querySelectorAll(`#${NS}-root [data-line]`)) {
    if (node.getBoundingClientRect().bottom > TOP_OFFSET) return Number(node.getAttribute('data-line')) || 0;
  }
  return 0;
}

/** @param {number} line */
function scrollToLine(line) {
  /** @type {Element | null} */
  let target = null;
  for (const node of document.querySelectorAll(`#${NS}-root [data-line]`)) {
    if (Number(node.getAttribute('data-line')) > line) break;
    target = node;
  }
  if (target) window.scrollTo(0, target.getBoundingClientRect().top + scrollY - TOP_OFFSET + 16);
}

/** A small prompt inside the morphed view; its link goes through the in-place navigation like any other @param {Progress} p */
function showResume(p) {
  const root = document.getElementById(`${NS}-root`);
  if (!root) return;
  const name = fileName(p.chapterNumber, repoOf(p.indexUrl).seed);
  const toast = el('div', { class: `${NS}-toast`, role: 'status' }, [
    el('span', {}, 'Continue from '),
    el('a', { href: p.chapterUrl }, name),
    el('button', { type: 'button', 'aria-label': 'Dismiss', onclick: () => toast.remove() }, '×'),
  ]);
  root.append(toast);
  setTimeout(() => toast.remove(), 12000);
}
