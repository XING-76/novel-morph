import { TOPICS, PREFIX, TAGS, COMMIT_MSGS } from './content.js';
import { rng, hash, pick, hex } from '../util.js';

/** @typedef {import('../types.js').Chapter} Chapter */

export const OWNER = 'dev';

/** @param {string} indexUrl */
export function repoOf(indexUrl) {
  const seed = hash(indexUrl);
  return { seed, slug: `${TOPICS[seed % TOPICS.length][1]}-notes`, owner: OWNER };
}

/** @param {number} i @param {number} seed */
export function topicOf(i, seed) {
  return TOPICS[(seed + i) % TOPICS.length];
}

/** @param {number} i @param {number} seed */
export function fileName(i, seed) {
  return `part-${String(i).padStart(2, '0')}-${topicOf(i, seed)[1]}.md`;
}

/** @param {Chapter} data */
export function fakeMeta(data) {
  const repo = repoOf(data.indexUrl);
  const n = data.chapterNumber;
  const r = rng(repo.seed + n * 7919);
  const [topic, , domain] = topicOf(n, repo.seed);
  const text = data.lines.join('\n');
  return {
    repo,
    domain,
    file: fileName(n, repo.seed),
    title: `${PREFIX[Math.floor(r() * PREFIX.length)]}${topic}（Part ${n}）`,
    tags: [...new Set([0, 1, 2].map(() => pick(r, TAGS[domain])))],
    date: fileDate(n),
    commit: {
      sha: hex(repo.seed + n),
      msg: COMMIT_MSGS[Math.floor(r() * COMMIT_MSGS.length)],
      ago: `${2 + Math.floor(r() * 20)} days ago`,
    },
    size: `${(new Blob([text]).size / 1024).toFixed(1)} KB`,
    r,
  };
}

/** @param {string} indexUrl @param {number} n @param {boolean} [code] Tab title; derived from the URL alone so it is available at document-start */
export function tabTitle(indexUrl, n, code = false) {
  const { slug, owner, seed } = repoOf(indexUrl);
  const path = code ? 'src/cache/lru.ts' : `docs/${fileName(n, seed)}`;
  return `${slug}/${path} at main · ${owner}/${slug}`;
}

/** Date of chapter n's file, shared by the docs page and the repository root @param {number} n */
export const fileDate = (n) => new Date(Date.UTC(2025, 0, 1) + n * 3 * 86400000).toISOString().slice(0, 10);

/** Tab title for the book page shown as the repository root @param {string} indexUrl */
export function indexTitle(indexUrl) {
  const { owner, slug } = repoOf(indexUrl);
  return `${owner}/${slug}`;
}

/** Tab title for the cover shown over non-chapter pages */
export const coverTitle = () => `Repositories · ${OWNER}`;
