/** 正文切成段落：去頭尾空白（trim 已涵蓋全形空白 U+3000）、丟掉空行 @param {string} text */
export const linesOf = (text) =>
  text
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

/** @param {string | null | undefined} href @param {string | URL} base */
export function absUrl(href, base) {
  if (!href) return null;
  try {
    return new URL(href, base).href;
  } catch {
    return null;
  }
}

// 直排標點 → 橫排標點（好讀的原文是給直排排版用的）。
// 不用 NFKC：它會連帶把全形逗號、驚嘆號、數字改成半形。
const VERTICAL = {
  '︐': '，',
  '︑': '、',
  '︒': '。',
  '︓': '：',
  '︔': '；',
  '︕': '！',
  '︖': '？',
  '︗': '〖',
  '︘': '〗',
  '︙': '…',
  '︰': '‥',
  '︱': '—',
  '︲': '–',
  '︳': '＿',
  '︴': '＿',
  '︵': '（',
  '︶': '）',
  '︷': '｛',
  '︸': '｝',
  '︹': '〔',
  '︺': '〕',
  '︻': '【',
  '︼': '】',
  '︽': '《',
  '︾': '》',
  '︿': '〈',
  '﹀': '〉',
  '﹁': '「',
  '﹂': '」',
  '﹃': '『',
  '﹄': '』',
  '﹇': '［',
  '﹈': '］',
};
const VERTICAL_RE = new RegExp(`[${Object.keys(VERTICAL).join('')}]`, 'g');

/** @param {string} s */
export const toHorizontal = (s) => s.replace(VERTICAL_RE, (c) => VERTICAL[/** @type {keyof typeof VERTICAL} */ (c)]);
