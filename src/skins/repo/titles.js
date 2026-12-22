import { repoOf, fileName, OWNER } from '../../fake/meta.js';

/** @typedef {import('../../types.js').TitleContext} TitleContext */

/**
 * Tab title for each view of the repository look. Derived from the URL alone, so it is ready at document-start.
 * @param {TitleContext} ctx
 */
export function title(ctx) {
  if (ctx.view === 'cover') return `Repositories · ${OWNER}`;
  const { slug, owner, seed } = repoOf(ctx.indexUrl);
  if (ctx.view === 'index') return `${owner}/${slug}`;
  const path = ctx.boss ? 'src/cache/lru.ts' : `docs/${fileName(ctx.n, seed)}`;
  return `${slug}/${path} at main · ${owner}/${slug}`;
}
