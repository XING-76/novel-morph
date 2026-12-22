import { parseHTML } from '../net.js';
import { linesOf, absUrl } from './common.js';

/** @typedef {import('../types.js').SiteAdapter} SiteAdapter */

const ORIGIN = 'https://czbooks.net';

/** @type {SiteAdapter} */
export const czbooks = {
  id: 'czbooks',
  label: 'czbooks',
  origin: ORIGIN,
  hosts: ['czbooks.net'],
  needsToc: false,
  canPreload: true,

  // /n/<book>/<chapter>
  isChapter: (url) => /^\/n\/[^/]+\/[^/]+/.test(url.pathname),

  isIndex: (url) => /^\/n\/[^/]+\/?$/.test(url.pathname),

  // The book's TOC page /n/<book>
  indexUrl: (url) => new URL(url.pathname.split('/').slice(0, 3).join('/'), url.origin).href,

  chapterNumber: (url) => Number(url.searchParams.get('chapterNumber') ?? 0) || 0,

  parseChapter(doc, url) {
    const contentEl = doc.querySelector('.chapter-detail .content');
    if (!(contentEl instanceof HTMLElement)) return null;
    /** @param {string} sel */
    const href = (sel) => absUrl(doc.querySelector(sel)?.getAttribute('href'), url);
    return {
      lines: linesOf(contentEl.innerText),
      prev: href('a.prev-chapter'),
      next: href('a.next-chapter'),
    };
  },

  parseToc(html, indexUrl) {
    return [...parseHTML(html).querySelectorAll('#chapter-list a')].map((a) => ({
      title: (a.textContent || '').trim(),
      url: absUrl(a.getAttribute('href'), indexUrl) || '',
    }));
  },

  // Book page: the info box. Chapter page: only the title, from "【Title】Chapter … | 小說狂人"
  parseBook(doc, siteTitle) {
    const title = doc
      .querySelector('.info h1.title')
      ?.textContent?.trim()
      .replace(/^《|》$/g, '');
    if (!title) {
      const m = siteTitle.match(/^【(.+?)】/);
      return m ? { title: m[1].trim(), author: '' } : null;
    }
    const author = (doc.querySelector('.info .author')?.textContent || '').replace(/^\s*作者[:：]\s*/, '').trim();
    return { title, author };
  },

  async firstChapter(bookUrl, get) {
    const indexUrl = czbooks.indexUrl(new URL(bookUrl));
    return czbooks.parseToc(await get(indexUrl), indexUrl)[0]?.url || null;
  },

  async search(query, get) {
    const doc = parseHTML(await get(`${ORIGIN}/s/${encodeURIComponent(query)}`));
    return [...doc.querySelectorAll('li.novel-item-wrapper')].flatMap((li) => {
      const link = li.querySelector('.novel-item-cover-wrapper a, a[href*="/n/"]');
      const title = li.querySelector('.novel-item-title')?.textContent?.trim();
      const url = absUrl(link?.getAttribute('href'), ORIGIN);
      if (!title || !url) return [];
      return [{ title, author: li.querySelector('.novel-item-author a')?.textContent?.trim() || '', url }];
    });
  },
};
