// Normalization for matching: NFKC (full-width → half-width), lower case, strip whitespace and punctuation.
// All supported sites use Traditional Chinese, so there is no Simplified/Traditional conversion.
const STRIP_RE = /[\s\p{P}\p{S}]/gu;

/** @param {string} s */
export const normalize = (s) => (s || '').normalize('NFKC').toLowerCase().replace(STRIP_RE, '');
