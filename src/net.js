const TIMEOUT_MS = 12000;

/**
 * 取得網頁 HTML。同網域用 fetch（帶 cookie）；跨網域走 Tampermonkey 的 GM_xmlhttpRequest，
 * 不受 CORS 限制（需在 header 宣告 @grant 與 @connect）。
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
