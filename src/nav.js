import { NS, html } from './core.js';
import { getText, parseHTML } from './net.js';
import { setChapterNavigator } from './keys.js';
import { setShieldLinkHandler } from './shield.js';

/** @typedef {import('./types.js').SiteAdapter} SiteAdapter */
/** @typedef {import('./types.js').Skin} Skin */
/** @typedef {import('./types.js').Chapter} Chapter */
/** @typedef {import('./types.js').ParsedChapter} ParsedChapter */
/** @typedef {import('./types.js').TocItem} TocItem */
/** @typedef {import('./tab-guard.js').TabGuard} TabGuard */

const CACHE_SIZE = 6;

/**
 * In-place chapter changes for sites whose chapter HTML parses without their own scripts. The neighbouring
 * chapters are fetched while the reader is on a chapter; ← / →, prev / next and file tree links then swap the view
 * and push the new URL instead of loading the whole site page. Back / forward are handled through popstate. Any
 * failure falls back to a normal navigation.
 * @param {{
 *   site: SiteAdapter, skin: Skin, guard: TabGuard, indexUrl: string, toc: Promise<TocItem[]>,
 *   toChapter: (url: URL, parsed: ParsedChapter, list: TocItem[] | null) => Chapter,
 *   onShow?: (data: Chapter) => void,
 * }} opts
 */
export function createChapterNav({ site, skin, guard, indexUrl, toc, toChapter, onShow }) {
  /** @type {Map<string, Promise<Chapter | null>>} */
  const cache = new Map();
  let seq = 0;
  const first = location.href;

  /** @param {URL} url A chapter of this book on this site */
  const isOurs = (url) => url.origin === location.origin && site.isChapter(url) && site.indexUrl(url) === indexUrl;

  /** @param {string} href */
  function load(href) {
    let hit = cache.get(href);
    if (!hit) {
      hit = (async () => {
        const list = site.needsToc ? await toc.catch(() => null) : null;
        const url = new URL(href);
        const parsed = site.parseChapter(parseHTML(await getText(href)), url, list);
        return parsed && parsed.lines.length ? toChapter(url, parsed, list) : null;
      })().catch(() => null);
      cache.set(href, hit);
      while (cache.size > CACHE_SIZE) cache.delete(/** @type {string} */ (cache.keys().next().value));
    }
    return hit;
  }

  /** @param {Chapter} data */
  function preloadAround(data) {
    const run = () => {
      if (data.next) void load(data.next);
      if (data.prev) void load(data.prev);
    };
    if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 2000 });
    else setTimeout(run, 300);
  }

  /** @param {Chapter} data */
  function show(data) {
    document.getElementById(`${NS}-root`)?.remove();
    html.classList.remove(`${NS}-boss-on`);
    guard.set(skin.title({ view: 'chapter', indexUrl, n: data.chapterNumber }));
    skin.chapter(data, toc, guard);
    onShow?.(data);
    preloadAround(data);
  }

  /** @param {string} href @param {boolean} push */
  async function go(href, push) {
    const my = ++seq;
    const data = await load(href);
    if (my !== seq) return; // a later navigation won
    if (!data) {
      location.href = href;
      return;
    }
    if (push) history.pushState({ ndbChapter: href, ndbFirst: first }, '', href);
    show(data);
  }

  setChapterNavigator((href) => void go(href, true));
  setShieldLinkHandler((e, link) => {
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const url = new URL(link.href);
    if (!isOurs(url)) return;
    e.preventDefault();
    void go(url.href, true);
  });
  addEventListener('popstate', () => {
    if (isOurs(new URL(location.href))) void go(location.href, false);
  });

  return {
    /** The chapter rendered by the page load itself: remember it and start preloading its neighbours @param {Chapter} data */
    started(data) {
      cache.set(location.href, Promise.resolve(data));
      history.replaceState({ ndbChapter: location.href, ndbFirst: first }, '', location.href);
      preloadAround(data);
    },
  };
}
