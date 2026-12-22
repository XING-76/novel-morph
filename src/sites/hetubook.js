import { parseHTML } from '../net.js';
import { absUrl } from './common.js';

/** @typedef {import('../types.js').SiteAdapter} SiteAdapter */

const ORIGIN = 'https://hetubook.com';
const CHAPTER_RE = /^\/(book2?)\/(\d+)\/\d+\.html$/;
const INDEX_RE = /^\/(book2?)\/(\d+)\/index\.html$/;
const READY_TIMEOUT_MS = 5000;

/** @type {SiteAdapter} */
export const hetubook = {
  id: 'hetubook',
  label: 'hetubook',
  origin: ORIGIN,
  hosts: ['hetubook.com', 'www.hetubook.com'],
  needsToc: true,
  // The raw HTML has its paragraphs shuffled until the site's script reorders them (see ready)
  canPreload: false,

  isChapter: (url) => CHAPTER_RE.test(url.pathname),

  isIndex: (url) => INDEX_RE.test(url.pathname),

  indexUrl(url) {
    const m = url.pathname.match(CHAPTER_RE) || url.pathname.match(INDEX_RE);
    return m ? `${url.origin}/${m[1]}/${m[2]}/index.html` : url.href;
  },

  // The URL has no chapter number; use the TOC position
  chapterNumber(url, toc) {
    if (!toc) return null;
    const i = toc.findIndex((c) => new URL(c.url).pathname === url.pathname);
    return i < 0 ? null : i;
  },

  /**
   * The raw HTML has its paragraphs shuffled; the site's script reorders them after load and removes a .mask
   * placeholder from #content when done. Wait for it; on timeout read as-is (worst case: wrong order, never a stuck page).
   */
  ready(doc) {
    const done = () => {
      const content = doc.querySelector('#content');
      return !!content && !content.querySelector('.mask') && doc.readyState !== 'loading';
    };
    if (done()) return Promise.resolve();
    return new Promise((resolve) => {
      const finish = () => {
        mo.disconnect();
        clearTimeout(timer);
        resolve();
      };
      const mo = new MutationObserver(() => done() && finish());
      mo.observe(doc.documentElement, { childList: true, subtree: true });
      const timer = setTimeout(finish, READY_TIMEOUT_MS);
    });
  },

  parseChapter(doc, url) {
    const content = doc.querySelector('#content');
    if (!content) return null;
    // Paragraphs are divs without a class; divs with one are ads / placeholders.
    // Paragraphs embed hidden watermark elements (<var>, <samp>, <kbd>… holding the site name), so only the
    // div's own text nodes are read
    const lines = [...content.querySelectorAll(':scope > div:not([class])')]
      .map((d) =>
        [...d.childNodes]
          .filter((n) => n.nodeType === Node.TEXT_NODE)
          .map((n) => n.textContent)
          .join('')
          .trim(),
      )
      .filter(Boolean);
    /** @param {string} sel Prev of the first chapter / next of the last one points back to the TOC */
    const href = (sel) => {
      const h = absUrl(doc.querySelector(sel)?.getAttribute('href'), url);
      return h && CHAPTER_RE.test(new URL(h).pathname) ? h : null;
    };
    return { lines, prev: href('a#pre'), next: href('a#next') };
  },

  parseToc(html, indexUrl) {
    return [...parseHTML(html).querySelectorAll('#dir dd a')].map((a) => ({
      title: (a.getAttribute('title') || a.textContent || '').trim(),
      url: absUrl(a.getAttribute('href'), indexUrl) || '',
    }));
  },

  // Book page: the info box. Chapter page: "Title_Volume Chapter_Author_和圖書"
  parseBook(doc, siteTitle) {
    const info = doc.querySelector('.book_info');
    const title = info?.querySelector('h2')?.textContent?.trim();
    if (!info || !title) {
      const parts = siteTitle.split('_').map((s) => s.trim());
      return parts.length >= 4 ? { title: parts[0], author: parts[parts.length - 2] } : null;
    }
    const line = [...info.querySelectorAll(':scope > div')].find((d) => /^\s*作者[:：]/.test(d.textContent || ''));
    return { title, author: (line?.textContent || '').replace(/^\s*作者[:：]\s*/, '').trim() };
  },

  async firstChapter(bookUrl, get) {
    return hetubook.parseToc(await get(bookUrl), bookUrl)[0]?.url || null;
  },

  async search(query, get) {
    const doc = parseHTML(await get(`${ORIGIN}/search/?keyword=${encodeURIComponent(query)}`));
    return [...doc.querySelectorAll('#body dd')].flatMap((dd) => {
      const link = dd.querySelector('h4 a');
      const url = absUrl(link?.getAttribute('href'), ORIGIN);
      const title = link?.textContent?.trim();
      if (!url || !title) return [];
      const author = (dd.querySelector('h4 span')?.textContent || '').replace(/\//g, '').trim();
      return [{ title, author, url }];
    });
  },
};
