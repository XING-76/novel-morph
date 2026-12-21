const TIMEOUT_MS = 12000;

/**
 * Fetch a page's HTML. Same-origin requests use fetch (with cookies); cross-origin requests go through
 * Tampermonkey's GM_xmlhttpRequest, which is not subject to CORS (needs @grant and @connect in the header).
 * @param {string} url
 * @returns {Promise<string>}
 */
export function getText(url) {
  const target = new URL(url, location.href);
  if (target.origin === location.origin || typeof GM_xmlhttpRequest !== 'function') {
    return fetchText(target.href);
  }
  return new Promise((resolve, reject) => {
    GM_xmlhttpRequest({
      method: 'GET',
      url: target.href,
      timeout: TIMEOUT_MS,
      onload: (res) =>
        res.status >= 200 && res.status < 300 ? resolve(res.responseText) : reject(new Error(`HTTP ${res.status}`)),
      onerror: () => reject(new Error('network error')),
      ontimeout: () => reject(new Error('timeout')),
    });
  });
}

/** @param {string} url */
async function fetchText(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { credentials: 'include', signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

/** @param {string} html */
export const parseHTML = (html) => new DOMParser().parseFromString(html, 'text/html');
