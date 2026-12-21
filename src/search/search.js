import { SITES } from '../sites/index.js';
import { getText } from '../net.js';
import { safeJSON } from '../util.js';
import { normalize } from './normalize.js';

/** @typedef {import('../types.js').SearchHit} SearchHit */
/** @typedef {import('../types.js').SiteAdapter} SiteAdapter */
/** @typedef {SearchHit & { site: string }} Source */
/**
 * @typedef {{ title: string, author: string, sources: Source[], uncertain: boolean, exact: boolean, order: number }} Group
 * @typedef {{ state: 'loading' | 'ok' | 'error', count: number, error?: string }} SiteStatus
 * @typedef {{ groups: Group[], status: Record<string, SiteStatus> }} SearchState
 */

const CACHE_TTL = 10 * 60 * 1000;

/** @param {SiteAdapter} site @param {string} query @returns {Promise<SearchHit[]>} */
async function searchSite(site, query) {
  const key = `ndb:search:${site.id}:${normalize(query)}`;
  const cached = safeJSON(sessionStorage.getItem(key));
  if (cached && Date.now() - cached.t < CACHE_TTL && Array.isArray(cached.hits)) return cached.hits;
  const hits = await site.search(query, getText);
  try {
    sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), hits }));
  } catch {
    // a failed cache write does not affect the result
  }
  return hits;
}

/**
 * Query every site at once; each time one finishes, regroup the results so far and call back.
 * @param {string} query @param {(state: SearchState) => void} onUpdate
 */
export async function searchAll(query, onUpdate) {
  /** @type {Record<string, SiteStatus>} */
  const status = Object.fromEntries(SITES.map((s) => [s.id, { state: 'loading', count: 0 }]));
  /** @type {Record<string, SearchHit[]>} */
  const results = {};
  const emit = () => onUpdate({ groups: groupHits(query, results), status: { ...status } });
  emit();
  await Promise.all(
    SITES.map(async (site) => {
      try {
        results[site.id] = await searchSite(site, query);
        status[site.id] = { state: 'ok', count: results[site.id].length };
      } catch (err) {
        status[site.id] = { state: 'error', count: 0, error: err instanceof Error ? err.message : String(err) };
      }
      emit();
    }),
  );
}

/**
 * Group results into books: same normalized title and same author (or one side has no author).
 * Groups merged on title alone are marked uncertain.
 * @param {string} query @param {Record<string, SearchHit[]>} results
 * @returns {Group[]}
 */
export function groupHits(query, results) {
  const q = normalize(query);
  /** @type {Map<string, Array<Group & { a: string }>>} */
  const byTitle = new Map();
  let order = 0;
  for (const site of SITES) {
    for (const hit of results[site.id] || []) {
      const t = normalize(hit.title);
      const a = normalize(hit.author);
      if (!t) continue;
      const buckets = byTitle.get(t) || [];
      byTitle.set(t, buckets);
      let g = buckets.find((b) => b.a === a || !a || !b.a);
      if (!g) {
        g = { title: hit.title, author: hit.author, a, sources: [], uncertain: false, exact: t === q, order: order++ };
        buckets.push(g);
      } else if (g.a !== a) {
        g.uncertain = true;
        if (!g.a) {
          g.a = a;
          g.author = hit.author;
        }
      }
      if (!g.sources.some((s) => s.url === hit.url)) g.sources.push({ ...hit, site: site.id });
    }
  }
  return [...byTitle.values()]
    .flat()
    .map(({ a: _a, ...g }) => g)
    .toSorted((x, y) => Number(y.exact) - Number(x.exact) || siteCount(y) - siteCount(x) || x.order - y.order);
}

/** Number of distinct sites that have the book @param {Group} g */
export const siteCount = (g) => new Set(g.sources.map((s) => s.site)).size;
