import { NS, html } from './core.js';

/**
 * While the morphed view is shown, keep scroll / wheel / touch / key events away from the site's own handlers.
 * The original page is only hidden with CSS and its scripts keep running: haodoo's reader, for example, turns
 * the wheel into page turns and jumps to the next chapter at the end.
 *
 * Must be installed at document-start, before the site's scripts: window capture listeners run first, and
 * stopImmediatePropagation there keeps the event from every listener on window, document or elements.
 * Only propagation is stopped, not the default action, so the page still scrolls.
 */

const BLOCKED = ['wheel', 'mousewheel', 'DOMMouseScroll', 'scroll', 'touchstart', 'touchmove', 'touchend'];
const KEYS = ['keydown', 'keyup', 'keypress'];
const POINTER = ['click', 'auxclick', 'dblclick', 'mousedown', 'mouseup', 'pointerdown', 'pointerup'];

/** @type {((e: KeyboardEvent) => void) | null} This script's shortcut handler, called from here while morphed */
let keyHandler = null;

/** @param {(e: KeyboardEvent) => void} fn */
export const setShieldKeyHandler = (fn) => {
  keyHandler = fn;
};

/**
 * Optional handler for plain clicks on links in the morphed view, run before the click is stopped; it may call
 * preventDefault to open the link in place
 * @type {((e: MouseEvent, link: HTMLAnchorElement) => void) | null}
 */
let linkHandler = null;

/** @param {(e: MouseEvent, link: HTMLAnchorElement) => void} fn */
export const setShieldLinkHandler = (fn) => {
  linkHandler = fn;
};

const active = () => html.classList.contains(`${NS}-on`);

/** Whether the event happened inside this script's own UI (file filter, search overlay) @param {EventTarget | null} t */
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
    // Typing in our own UI: let the event reach our input, then stop it while bubbling at document
    // (registered before the site's listeners)
    document.addEventListener(type, (e) => {
      if (active() && inOurUi(e.target)) e.stopImmediatePropagation();
    });
  }
  // Sites hook link clicks (ad scripts that cancel the navigation and tear the page apart, for example).
  // Links in the morphed view carry no handlers of their own, so stop their clicks at window: the browser
  // still follows the link because the default action is untouched. Other clicks in our UI reach our own
  // handlers first and are then stopped at document, before the site's delegated listeners.
  for (const type of POINTER) {
    window.addEventListener(
      type,
      (e) => {
        const link = active() && e.target instanceof Element ? e.target.closest(`#${NS}-root a[href]`) : null;
        if (!(link instanceof HTMLAnchorElement)) return;
        if (type === 'click') linkHandler?.(/** @type {MouseEvent} */ (e), link);
        e.stopImmediatePropagation();
      },
      true,
    );
    document.addEventListener(type, (e) => {
      if (active() && inOurUi(e.target)) e.stopImmediatePropagation();
    });
  }
}
