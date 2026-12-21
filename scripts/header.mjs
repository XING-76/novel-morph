// userscript metadata。支援的網站在這裡維護：@match 決定在哪些頁面執行，@connect 決定跨站搜尋能連到哪些網域。
const SITES = [
  { match: ['https://czbooks.net/*'], connect: ['czbooks.net'] },
  { match: ['https://hetubook.com/*', 'https://www.hetubook.com/*'], connect: ['hetubook.com'] },
  { match: ['https://haodoo.net/*', 'https://www.haodoo.net/*'], connect: ['haodoo.net'] },
];

/** @param {string} version */
export function userscriptHeader(version) {
  /** @type {Array<[string, string]>} */
  const meta = [
    ['name', 'Novel Morph'],
    ['namespace', 'novel-morph'],
    ['version', version],
    ['description', '把小說章節頁轉換成程式碼倉庫風格的文件頁（檔案樹、老闆鍵、分頁標題替換），並可跨站搜尋同一本書'],
    ...SITES.flatMap((s) => s.match.map((m) => /** @type {[string, string]} */ (['match', m]))),
    ...SITES.flatMap((s) => s.connect.map((c) => /** @type {[string, string]} */ (['connect', c]))),
    ['run-at', 'document-start'],
    ['grant', 'GM_xmlhttpRequest'],
  ];
  const width = Math.max(...meta.map(([k]) => k.length)) + 2;
  return ['// ==UserScript==', ...meta.map(([k, v]) => `// @${k.padEnd(width - 1)}${v}`), '// ==/UserScript=='].join(
    '\n',
  );
}
