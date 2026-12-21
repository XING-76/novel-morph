// 比對用的正規化：全半形統一（NFKC）、英文小寫、去掉空白與標點 / 書名號。
// 三個站都是繁體，不做簡繁轉換。
const STRIP_RE = /[\s\p{P}\p{S}]/gu;

/** @param {string} s */
export const normalize = (s) => (s || '').normalize('NFKC').toLowerCase().replace(STRIP_RE, '');
