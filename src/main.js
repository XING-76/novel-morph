import { NS, html, settings } from './core.js';
import { injectStyle } from './style.js';
import { createTabGuard } from './tab-guard.js';
import { tabTitle, coverTitle, indexTitle } from './fake/meta.js';
import { renderPage } from './render/page.js';
import { renderCover } from './render/cover.js';
import { renderIndex } from './render/repo-root.js';
import { siteOf } from './sites/index.js';
import { getText } from './net.js';
import { installSearchHotkey } from './search/overlay.js';
import { installShield } from './shield.js';
import { safeJSON } from './util.js';

/** @typedef {import('./types.js').SiteAdapter} SiteAdapter */
/** @typedef {import('./types.js').TocItem} TocItem */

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
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn, { once: true });
  else fn();
}

/** @param {SiteAdapter} site @param {URL} url */
function bootChapter(site, url) {
  // document-start: hide the original page and take over the tab title / icon so the original title never flashes
  html.classList.toggle(`${NS}-on`, settings.enabled);
  const indexUrl = site.indexUrl(url);
  const guess = site.chapterNumber(url, cachedToc(indexUrl)) ?? 0;
  const guard = createTabGuard(tabTitle(indexUrl, guess));
  const toc = loadToc(site, indexUrl);
  toc.catch(() => {}); // the file tree reports the failure

  const giveUp = () => {
    html.classList.remove(`${NS}-on`);
    guard.stop();
  };

  onDomReady(async () => {
    try {
      await site.ready?.(document);
      const list = site.needsToc ? await toc.catch(() => null) : null;
      const parsed = site.parseChapter(document, url, list);
      if (!parsed || !parsed.lines.length) return giveUp();
      const tocIndex = site.needsToc ? site.chapterNumber(url, list) : null;
      const chapterNumber = site.needsToc ? (tocIndex ?? guess) : guess;
      guard.set(tabTitle(indexUrl, chapterNumber));
      renderPage({ ...parsed, chapterNumber, indexUrl, tocIndex }, toc, guard);
    } catch (err) {
      console.warn('[ndb]', err);
      giveUp();
    }
  });
}

html.dataset.ndbTheme = settings.theme;
injectStyle();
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
  const guard = createTabGuard(indexTitle(indexUrl));
  onDomReady(() => {
    try {
      const live = site.parseToc(document.documentElement.outerHTML, indexUrl);
      if (live.length) sessionStorage.setItem(tocKey(indexUrl), JSON.stringify(live));
      const toc = live.length ? Promise.resolve(live) : loadToc(site, indexUrl);
      renderIndex(indexUrl, toc, guard, site.parseBook(document, guard.siteTitle()));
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
  const guard = createTabGuard(coverTitle());
  onDomReady(() => {
    try {
      renderCover(guard);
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
