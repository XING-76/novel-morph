import { NS, html, settings, save, DENSITY_LABEL } from './core.js';
import { isSearchOpen } from './search/overlay.js';
import { setShieldKeyHandler } from './shield.js';

/** @typedef {import('./types.js').Chapter} Chapter */
/** @typedef {import('./tab-guard.js').TabGuard} TabGuard */

/** How ← / → open a chapter: a full page load unless in-place navigation takes over @type {(url: string) => void} */
let navigate = (url) => {
  location.href = url;
};

/** @param {(url: string) => void} fn */
export const setChapterNavigator = (fn) => {
  navigate = fn;
};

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
    if (isRestoreKey(e)) return toggleEnabled(e, guard);
    if (!settings.enabled || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') setBoss(!html.classList.contains(`${NS}-boss-on`));
    else if (e.key === 'ArrowLeft' && data.prev) navigate(data.prev);
    else if (e.key === 'ArrowRight' && data.next) navigate(data.next);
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
  install(onKey);
}

/**
 * Keys on views without a chapter (cover, repository root): theme, original-page toggle and `/` for the file filter
 * @param {TabGuard} guard @param {HTMLInputElement | null} [filter]
 */
export function bindCoverKeys(guard, filter = null) {
  /** @param {KeyboardEvent} e */
  const onKey = (e) => {
    if (isSearchOpen()) return;
    const t = /** @type {HTMLElement | null} */ (e.target);
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) {
      if (e.key === 'Escape') t.blur();
      return;
    }
    if (isRestoreKey(e)) return toggleEnabled(e, guard);
    if (!settings.enabled || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '/' && filter) filter.focus();
    else if (e.key === 't' || e.key === 'T') toggleTheme();
    else return;
    e.preventDefault();
    e.stopPropagation();
  };
  install(onKey);
}

/** @type {((e: KeyboardEvent) => void) | null} */
let installed = null;

/** @param {(e: KeyboardEvent) => void} onKey */
function install(onKey) {
  // While the page is morphed, shield stops key events at window and calls this handler itself;
  // with the original site restored (Alt+Shift+B) this listener takes over.
  // A view rendered again (in-place chapter change) replaces the previous handler instead of adding one
  if (installed) document.removeEventListener('keydown', installed, true);
  installed = onKey;
  document.addEventListener('keydown', onKey, true);
  setShieldKeyHandler(onKey);
}

/** @param {KeyboardEvent} e */
const isRestoreKey = (e) => e.altKey && e.shiftKey && e.code === 'KeyB';

/** Alt+Shift+B: switch between the morphed view and the original site @param {KeyboardEvent} e @param {TabGuard} guard */
function toggleEnabled(e, guard) {
  settings.enabled = !settings.enabled;
  save();
  // After an in-place chapter change the hidden original page still holds the first chapter: reload so the
  // original site shows the chapter in the address bar
  if (!settings.enabled && history.state?.ndbChapter && history.state.ndbChapter !== history.state.ndbFirst) {
    e.preventDefault();
    location.reload();
    return;
  }
  html.classList.toggle(`${NS}-on`, settings.enabled);
  guard.sync();
  e.preventDefault();
}

export function toggleTheme() {
  settings.theme = settings.theme === 'dark' ? 'light' : 'dark';
  html.dataset.ndbTheme = settings.theme;
  save();
}
