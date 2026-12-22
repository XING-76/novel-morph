import { parseHTML } from '../net.js';
import { safeJSON } from '../util.js';
import { normalize } from '../search/normalize.js';
import { linesOf, absUrl, toHorizontal } from './common.js';

/** @typedef {import('../types.js').SiteAdapter} SiteAdapter */
/** @typedef {import('../types.js').SearchHit} SearchHit */

const ORIGIN = 'https://haodoo.net';
// The site has no search of its own (it embeds an external engine), so build a catalog from the category pages
const CATEGORIES = ['100', 'wisdom', 'history', 'martial', 'mystery', 'romance', 'scifi', 'fiction'];
const CATALOG_KEY = 'ndb:haodoo-catalog';
const CATALOG_TTL = 24 * 3600 * 1000;

/**
 * Reader page: /?M=u&P=<code>:<N>&L=<module>; N=0 is the TOC, chapters start at 1
 * @param {URL} url
 */
function readerParams(url) {
  if (url.searchParams.get('M') !== 'u') return null;
  const m = (url.searchParams.get('P') || '').match(/^(.+):(\d+)$/);
  if (!m) return null;
  return { code: m[1], n: Number(m[2]), module: url.searchParams.get('L') || 'book', origin: url.origin };
}

/** @param {{ code: string, module: string, origin: string }} p @param {number} n */
const readerUrl = (p, n) => `${p.origin}/?M=u&P=${p.code}:${n}&L=${p.module}`;

/** @type {SiteAdapter} */
export const haodoo = {
  id: 'haodoo',
  label: 'haodoo',
  origin: ORIGIN,
  hosts: ['haodoo.net', 'www.haodoo.net'],
  needsToc: true,
  canPreload: true,

  isChapter: (url) => (readerParams(url)?.n ?? 0) >= 1,

  // Reader page :0 lists the chapters; the book info page (?M=book) is left to the cover
  isIndex: (url) => readerParams(url)?.n === 0,

  indexUrl(url) {
    const p = readerParams(url);
    return p ? readerUrl(p, 0) : url.href;
  },

  // The file tree numbers by TOC position (from 0): chapter N is position N-1
  chapterNumber: (url) => {
    const p = readerParams(url);
    return p ? p.n - 1 : null;
  },

  parseChapter(doc, url, toc) {
    const p = readerParams(url);
    const src = doc.querySelector('#SourceText');
    if (!p || !src) return null;
    const last = toc ? toc.length : Infinity;
    return {
      lines: linesOf(toHorizontal(src.textContent || '')),
      prev: p.n > 1 ? readerUrl(p, p.n - 1) : null,
      next: p.n < last ? readerUrl(p, p.n + 1) : null,
    };
  },

  parseToc(html, indexUrl) {
    const p = readerParams(new URL(indexUrl));
    const src = parseHTML(html).querySelector('#SourceText');
    if (!p || !src) return [];
    return linesOf(toHorizontal(src.textContent || '')).map((title, i) => ({ title, url: readerUrl(p, i + 1) }));
  },

  // The reader page shows no title of its own; its <title> reads "Author《Title》- 好讀"
  parseBook(_doc, siteTitle) {
    const m = siteTitle.match(/^(.*?)《(.+?)》/);
    return m ? { title: m[2].trim(), author: m[1].trim() } : null;
  },

  async firstChapter(bookUrl, get) {
    const m = (await get(bookUrl)).match(/ReadOnline\(\s*'([^']+)'\s*,\s*'([^']+)'\s*\)/);
    return m ? readerUrl({ code: m[1], module: m[2], origin: new URL(bookUrl).origin }, 1) : null;
  },

  async search(query, get) {
    const q = normalize(query);
    if (!q) return [];
    return (await loadCatalog(get)).filter((b) => normalize(b.title).includes(q) || normalize(b.author).includes(q));
  },
};

/** @param {import('../types.js').GetText} get @returns {Promise<SearchHit[]>} */
async function loadCatalog(get) {
  const cached = safeJSON(localStorage.getItem(CATALOG_KEY));
  if (cached && Date.now() - cached.t < CATALOG_TTL && Array.isArray(cached.items)) return cached.items;

  const pages = await Promise.allSettled(CATEGORIES.map((c) => get(`${ORIGIN}/?M=hd&P=${c}`)));
  /** @type {Map<string, SearchHit>} */
  const byUrl = new Map();
  for (const page of pages) {
    if (page.status !== 'fulfilled') continue;
    for (const list of parseHTML(page.value).querySelectorAll('.booklist')) {
      // Author <font> and title <a> alternate: an author applies to every title after it until the next author
      let author = '';
      for (const node of list.childNodes) {
        if (node.nodeName === 'FONT') author = (node.textContent || '').trim();
        if (node instanceof Element && node.nodeName === 'A') {
          const url = absUrl(node.getAttribute('href'), ORIGIN);
          const title = (node.textContent || '').trim().replace(/^【/, '').replace(/】$/, '');
          if (url && title && !byUrl.has(url)) byUrl.set(url, { title, author, url });
        }
      }
    }
  }
  const items = [...byUrl.values()];
  const failed = pages.find((p) => p.status === 'rejected');
  if (!items.length && failed) throw failed.reason;
  if (items.length) {
    try {
      localStorage.setItem(CATALOG_KEY, JSON.stringify({ t: Date.now(), items }));
    } catch {
      // out of quota: skip the cache and refetch next time
    }
  }
  return items;
}
