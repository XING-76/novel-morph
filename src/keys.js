import { NS, html, settings, save, DENSITY_LABEL } from './core.js';
import { isSearchOpen } from './search/overlay.js';
import { setShieldKeyHandler } from './shield.js';

/** @typedef {import('./types.js').Chapter} Chapter */
/** @typedef {import('./tab-guard.js').TabGuard} TabGuard */

/**
 * @param {Chapter} data @param {(on: boolean) => void} setBoss @param {HTMLInputElement} filter
 * @param {TabGuard} guard
 */
export function bindKeys(data, setBoss, filter, guard) {
  /** @param {KeyboardEvent} e */
  const onKey = (e) => {
    if (isSearchOpen()) return;
    const t = /** @type {HTMLElement | null} */ (e.target);
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) {
      if (e.key === 'Escape') t.blur();
      return;
    }
    if (e.altKey && e.shiftKey && e.code === 'KeyB') {
      settings.enabled = !settings.enabled;
      save();
      html.classList.toggle(`${NS}-on`, settings.enabled);
      guard.sync();
      e.preventDefault();
      return;
    }
    if (!settings.enabled || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') setBoss(!html.classList.contains(`${NS}-boss-on`));
    else if (e.key === 'ArrowLeft' && data.prev) location.href = data.prev;
    else if (e.key === 'ArrowRight' && data.next) location.href = data.next;
    else if (e.key === '/') filter.focus();
    else if (e.key === 't' || e.key === 'T') toggleTheme();
    else if (e.key === 'c' || e.key === 'C') {
      settings.density = (settings.density + 1) % DENSITY_LABEL.length;
      save();
      location.reload();
    } else return;
    e.preventDefault();
    e.stopPropagation();
  };
  // While the page is morphed, shield stops key events at window and calls this handler itself;
  // with the original site restored (Alt+Shift+B) this listener takes over
  document.addEventListener('keydown', onKey, true);
  setShieldKeyHandler(onKey);
}

export function toggleTheme() {
  settings.theme = settings.theme === 'dark' ? 'light' : 'dark';
  html.dataset.ndbTheme = settings.theme;
  save();
}
