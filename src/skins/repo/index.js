import { css } from './style.js';
import { title } from './titles.js';
import { renderPage } from './docs-page.js';
import { renderIndex } from './repo-root.js';
import { renderCover } from './cover.js';

/** @typedef {import('../../types.js').Skin} Skin */

/** Code-repository look: docs page for chapters, repository root for book pages, repository list elsewhere */
/** @type {Skin} */
export const repo = {
  id: 'repo',
  css,
  favicon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="15" fill="#1f2328"/><path d="M11 12l-4 4 4 4M21 12l4 4-4 4M18 10l-4 12" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  title,
  chapter: renderPage,
  index: renderIndex,
  cover: renderCover,
};
