import { NS, html } from './core.js';

/**
 * 偽裝畫面顯示時，不讓原站的事件處理器收到捲動 / 滾輪 / 觸控 / 鍵盤事件。
 * 原頁只是被 CSS 藏起來，站上腳本仍在執行：例如好讀的閱讀器會把滾輪當成翻頁，捲到底就跳下一章。
 *
 * 必須在 document-start（站上腳本之前）安裝：window 的 capture 監聽器最先執行，
 * 在這裡 stopImmediatePropagation 後，站上掛在 window / document / 元素上的監聽器都收不到。
 * 只擋傳遞不擋預設行為，頁面本身照常捲動。
 */

const BLOCKED = ['wheel', 'mousewheel', 'DOMMouseScroll', 'scroll', 'touchstart', 'touchmove', 'touchend'];
const KEYS = ['keydown', 'keyup', 'keypress'];

/** @type {((e: KeyboardEvent) => void) | null} 偽裝時由這裡代為呼叫本腳本的快捷鍵處理 */
let keyHandler = null;

/** @param {(e: KeyboardEvent) => void} fn */
export const setShieldKeyHandler = (fn) => {
  keyHandler = fn;
};

const active = () => html.classList.contains(`${NS}-on`);

/** 事件是不是發生在本腳本自己的 UI（檔案篩選框、搜尋浮層）裡 @param {EventTarget | null} t */
const inOurUi = (t) => t instanceof Element && !!t.closest(`#${NS}-root, #${NS}-sq`);

export function installShield() {
  for (const type of BLOCKED) {
    window.addEventListener(
      type,
      (e) => {
        if (active()) e.stopImmediatePropagation();
      },
      { capture: true, passive: true },
    );
  }
  for (const type of KEYS) {
    window.addEventListener(
      type,
      (e) => {
        if (!active() || inOurUi(e.target)) return;
        if (type === 'keydown') keyHandler?.(/** @type {KeyboardEvent} */ (e));
        e.stopImmediatePropagation();
      },
      true,
    );
    // 在本腳本 UI 裡打字：先讓事件到達我們的輸入框，冒泡到 document 時再攔下（比站上的監聽器早註冊）
    document.addEventListener(type, (e) => {
      if (active() && inOurUi(e.target)) e.stopImmediatePropagation();
    });
  }
}
