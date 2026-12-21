/** Split text into paragraphs: trim (also covers the ideographic space U+3000) and drop empty lines @param {string} text */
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

// Vertical-form punctuation → horizontal (haodoo's source text is laid out for vertical reading).
// Not NFKC: that would also turn full-width commas, exclamation marks and digits into half-width ones.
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
