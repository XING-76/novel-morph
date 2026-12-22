import { settings } from './core.js';

/**
 * Take over the tab title and favicon. Starts at document-start; any <title> / icon the site writes later is
 * replaced at once. When the morph is turned off, the site's own title and icon are restored.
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
        document.title = wanted; // no effect before <head> is parsed; the next observer call retries
      }
    } else {
      ourIcon.remove();
      if (head) head.append(...siteIcons.splice(0));
      if (siteTitle && document.title === wanted) document.title = siteTitle;
    }
  };

  // While parsing, <head> may not exist yet, so watch the whole document; once the DOM is ready watch only
  // <head>, so frequent body changes such as ads do not trigger it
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
    /** The site's own title, captured before it was replaced */
    siteTitle: () => siteTitle,
    /** Not a chapter page: let go completely */
    stop() {
      active = false;
      mo.disconnect();
      sync();
    },
  };
}

/** @typedef {ReturnType<typeof createTabGuard>} TabGuard */
