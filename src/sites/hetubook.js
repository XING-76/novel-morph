import { parseHTML } from '../net.js';
import { absUrl } from './common.js';

/** @typedef {import('../types.js').SiteAdapter} SiteAdapter */

const ORIGIN = 'https://hetubook.com';
const CHAPTER_RE = /^\/(book2?)\/(\d+)\/\d+\.html$/;
const READY_TIMEOUT_MS = 5000;

/** @type {SiteAdapter} */
export const hetubook = {
  id: 'hetubook',
  label: 'hetubook',
  origin: ORIGIN,
  hosts: ['hetubook.com', 'www.hetubook.com'],
  needsToc: true,

  isChapter: (url) => CHAPTER_RE.test(url.pathname),

  indexUrl(url) {
    const m = url.pathname.match(CHAPTER_RE);
    return m ? `${url.origin}/${m[1]}/${m[2]}/index.html` : url.href;
  },

  // URL 沒有章節號，用目錄位置
  chapterNumber(url, toc) {
    if (!toc) return null;
    const i = toc.findIndex((c) => new URL(c.url).pathname === url.pathname);
    return i < 0 ? null : i;
  },

  /**
   * 原始 HTML 的段落順序是打亂的，站上腳本載入後才重排；重排前 #content 裡有 .mask 占位，排完移除。
   * 等占位消失再讀，逾時就照現況讀（最差是順序不對，不會卡住頁面）。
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
    // 正文是沒有 class 的 div；有 class 的是廣告 / 占位。
    // 段落內會夾隱藏的浮水印元素（<var>、<samp>、<kbd>… 內容是站名），只取 div 直屬的文字節點
    const lines = [...content.querySelectorAll(':scope > div:not([class])')]
      .map((d) =>
        [...d.childNodes]
          .filter((n) => n.nodeType === Node.TEXT_NODE)
          .map((n) => n.textContent)
          .join('')
          .trim(),
      )
      .filter(Boolean);
    /** @param {string} sel 第一章的上一章 / 最後一章的下一章會指回目錄頁 */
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
