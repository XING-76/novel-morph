import { NS, html, settings } from './core.js';
import { injectStyle } from './style.js';
import { createTabGuard } from './tab-guard.js';
import { currentSkin } from './skins/index.js';
import { createChapterNav } from './nav.js';
import { trackChapter } from './progress.js';
import { siteOf } from './sites/index.js';
import { getText } from './net.js';
import { installSearchHotkey } from './search/overlay.js';
import { installShield } from './shield.js';
import { safeJSON } from './util.js';

/** @typedef {import('./types.js').SiteAdapter} SiteAdapter */
/** @typedef {import('./types.js').TocItem} TocItem */
/** @typedef {import('./types.js').ParsedChapter} ParsedChapter */
/** @typedef {import('./types.js').Chapter} Chapter */

const skin = currentSkin();

/** @param {string} indexUrl */
const tocKey = (indexUrl) => `${NS}:toc:${indexUrl}`;

/** @param {string} indexUrl @returns {TocItem[] | null} */
function cachedToc(indexUrl) {
  const v = safeJSON(sessionStorage.getItem(tocKey(indexUrl)));
  return Array.isArray(v) ? v : null;
}

/** @param {SiteAdapter} site @param {string} indexUrl @returns {Promise<TocItem[]>} */
async function loadToc(site, indexUrl) {
  const hit = cachedToc(indexUrl);
  if (hit) return hit;
  const list = site.parseToc(await getText(indexUrl), indexUrl);
  if (!list.length) throw new Error('empty TOC');
  sessionStorage.setItem(tocKey(indexUrl), JSON.stringify(list));
  return list;
}

/** @param {() => void} fn */
function onDomReady(fn) {
  if (document.readyState !== 'loading') return fn();
  // DOMContentLoaded alone has been seen not to arrive now and then (the view never rendered, no error),
  // so the load event and a readyState poll back it up; whichever comes first runs fn, once
  let done = false;
  const run = () => {
    if (done) return;
    done = true;
    clearInterval(poll);
    fn();
  };
  const poll = setInterval(() => document.readyState !== 'loading' && run(), 250);
  document.addEventListener('DOMContentLoaded', run, { once: true });
  window.addEventListener('load', run, { once: true });
}

/** @param {SiteAdapter} site @param {URL} url */
function bootChapter(site, url) {
  // document-start: hide the original page and take over the tab title / icon so the original title never flashes
  html.classList.toggle(`${NS}-on`, settings.enabled);
  const indexUrl = site.indexUrl(url);
  const guess = site.chapterNumber(url, cachedToc(indexUrl)) ?? 0;
  const guard = createTabGuard(skin.title({ view: 'chapter', indexUrl, n: guess }), skin.favicon);
  const toc = loadToc(site, indexUrl);
  toc.catch(() => {}); // the file tree reports the failure

  const giveUp = () => {
    html.classList.remove(`${NS}-on`);
    guard.stop();
  };

  /**
   * Parsed chapter → render data. The file tree numbers chapters by TOC position when the site needs the TOC;
   * otherwise by the number in the URL (`fallback` when neither tells)
   * @param {URL} u @param {ParsedChapter} parsed @param {TocItem[] | null} list @param {number} [fallback]
   */
  const toChapter = (u, parsed, list, fallback = site.chapterNumber(u, list) ?? 0) => {
    const tocIndex = site.needsToc ? site.chapterNumber(u, list) : null;
    const chapterNumber = site.needsToc ? (tocIndex ?? fallback) : fallback;
    return { ...parsed, chapterNumber, indexUrl, tocIndex };
  };

  onDomReady(async () => {
    try {
      await site.ready?.(document);
      const list = site.needsToc ? await toc.catch(() => null) : null;
      const parsed = site.parseChapter(document, url, list);
      if (!parsed || !parsed.lines.length) return giveUp();
      const data = toChapter(url, parsed, list, guess);
      guard.set(skin.title({ view: 'chapter', indexUrl, n: data.chapterNumber }));
      skin.chapter(data, toc, guard);
      const book = site.parseBook(document, guard.siteTitle());
      trackChapter(site.id, data, book, true);
      if (site.canPreload) {
        const onShow = (/** @type {Chapter} */ next) => trackChapter(site.id, next, book, false);
        createChapterNav({ site, skin, guard, indexUrl, toc, toChapter, onShow }).started(data);
      }
    } catch (err) {
      console.warn('[ndb]', err);
      giveUp();
    }
  });
}

html.dataset.ndbTheme = settings.theme;
injectStyle(skin.css);
installSearchHotkey();
installShield(); // after installSearchHotkey: Ctrl+K is handled first, then events are kept from the site

/**
 * Book page: show it as the repository root. The chapter list is read from the page itself (no extra request) and
 * cached for the chapter pages; if the live page yields nothing, fall back to fetching it.
 * @param {SiteAdapter} site @param {URL} url
 */
function bootIndex(site, url) {
  html.classList.toggle(`${NS}-on`, settings.enabled);
  const indexUrl = site.indexUrl(url);
  const guard = createTabGuard(skin.title({ view: 'index', indexUrl }), skin.favicon);
  onDomReady(() => {
    try {
      const live = site.parseToc(document.documentElement.outerHTML, indexUrl);
      if (live.length) sessionStorage.setItem(tocKey(indexUrl), JSON.stringify(live));
      const toc = live.length ? Promise.resolve(live) : loadToc(site, indexUrl);
      skin.index(indexUrl, toc, guard, site.parseBook(document, guard.siteTitle()));
    } catch (err) {
      console.warn('[ndb]', err);
      html.classList.remove(`${NS}-on`);
      guard.stop();
    }
  });
}

/** Every other page of a supported site (search results, home…): take over the tab and cover it */
function bootCover() {
  html.classList.toggle(`${NS}-on`, settings.enabled);
  const guard = createTabGuard(skin.title({ view: 'cover' }), skin.favicon);
  onDomReady(() => {
    try {
      skin.cover(guard);
    } catch (err) {
      console.warn('[ndb]', err);
      html.classList.remove(`${NS}-on`);
      guard.stop();
    }
  });
}

const url = new URL(location.href);
const site = siteOf(url);
if (site?.isChapter(url)) bootChapter(site, url);
else if (site?.isIndex(url)) bootIndex(site, url);
else if (site) bootCover();
