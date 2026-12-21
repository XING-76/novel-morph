import { settings } from './core.js';

/**
 * 接管分頁標題與 favicon。document-start 就啟動，網站之後寫回的 <title> / icon 都會被立刻換掉；
 * 停用偽裝時把網站原本的標題與 icon 還回去。
 * @param {string} initialTitle
 */
export function createTabGuard(initialTitle) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="15" fill="#1f2328"/><path d="M11 12l-4 4 4 4M21 12l4 4-4 4M18 10l-4 12" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const ourIcon = document.createElement('link');
  ourIcon.rel = 'icon';
  ourIcon.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  /** @type {Element[]} */
  const siteIcons = [];
  let wanted = initialTitle;
  let siteTitle = '';
  let active = true;

  const sync = () => {
    const head = document.head;
    if (active && settings.enabled) {
      for (const l of document.querySelectorAll('link[rel*="icon"]')) {
        if (l === ourIcon) continue;
        siteIcons.push(l);
        l.remove();
      }
      if (head && ourIcon.parentNode !== head) head.append(ourIcon);
      const cur = document.title;
      if (cur !== wanted) {
        if (cur) siteTitle = cur;
        document.title = wanted; // <head> 尚未解析時無效，等 observer 下次觸發再補
      }
    } else {
      ourIcon.remove();
      if (head) head.append(...siteIcons.splice(0));
      if (siteTitle && document.title === wanted) document.title = siteTitle;
    }
  };

  // 解析期間 <head> 還沒出現，先看整份文件；DOM 建好後只看 <head>，避免廣告等 body 變動頻繁觸發
  const mo = new MutationObserver(sync);
  mo.observe(document, { childList: true, subtree: true, characterData: true });
  document.addEventListener(
    'DOMContentLoaded',
    () => {
      mo.disconnect();
      if (active) mo.observe(document.head, { childList: true, subtree: true, characterData: true });
      sync();
    },
    { once: true },
  );
  sync();

  return {
    /** @param {string} t */
    set(t) {
      wanted = t;
      sync();
    },
    sync,
    /** 非章節頁：完全放手 */
    stop() {
      active = false;
      mo.disconnect();
      sync();
    },
  };
}

/** @typedef {ReturnType<typeof createTabGuard>} TabGuard */
