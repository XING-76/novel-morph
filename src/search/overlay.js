import { NS } from '../core.js';
import { el, icon } from '../util.js';
import { SITES } from '../sites/index.js';
import { getText } from '../net.js';
import { searchAll, siteCount } from './search.js';
import { recentBooks } from '../progress.js';

/** @typedef {import('./search.js').Group} Group */
/** @typedef {import('./search.js').SearchState} SearchState */

const ID = `${NS}-sq`;
const MAX_GROUPS = 100;
const DEBOUNCE_MS = 700;
const LABEL = Object.fromEntries(SITES.map((s) => [s.id, s.label]));

/** @typedef {import('../progress.js').Progress} Progress */

/** @type {{ filter: string, state: SearchState | null, sel: number, query: string, seq: number, recent: Progress[] }} */
const view = { filter: 'all', state: null, sel: 0, query: '', seq: 0, recent: [] };

/** @type {{ root: HTMLElement, input: HTMLInputElement, chips: HTMLElement, status: HTMLElement, list: HTMLElement } | null} */
let ui = null;

export const isSearchOpen = () => !!ui && !ui.root.hidden;

/** Ctrl+K (⌘K on macOS) opens / closes the search on any page */
export function installSearchHotkey() {
  window.addEventListener(
    'keydown',
    (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        e.stopPropagation();
        if (isSearchOpen()) closeSearch();
        else openSearch();
      } else if (e.key === 'Escape' && isSearchOpen()) {
        // With the search open, Esc only closes it and does not toggle the code view
        e.preventDefault();
        e.stopPropagation();
        closeSearch();
      }
    },
    true,
  );
}

export function openSearch() {
  if (!ui) ui = build();
  if (!ui.root.isConnected) (document.body || document.documentElement).append(ui.root);
  ui.root.hidden = false;
  view.recent = recentBooks();
  if (!view.query) render();
  ui.input.focus();
  ui.input.select();
}

export function closeSearch() {
  if (!ui) return;
  ui.root.hidden = true;
  ui.input.blur();
}

function build() {
  const input = /** @type {HTMLInputElement} */ (
    el('input', {
      class: `${NS}-sq-input`,
      type: 'search',
      placeholder: 'Search books across sources…',
      'aria-label': 'Search books',
      autocomplete: 'off',
    })
  );
  const chips = el('div', { class: `${NS}-sq-chips` });
  const status = el('div', { class: `${NS}-sq-status` });
  const list = el('ul', { class: `${NS}-sq-list`, role: 'listbox' });
  const root = el('div', { id: ID, hidden: '' }, [
    el('div', { class: `${NS}-sq-backdrop`, onclick: closeSearch }),
    el('div', { class: `${NS}-sq-panel`, role: 'dialog', 'aria-label': 'Search' }, [
      el('div', { class: `${NS}-sq-bar` }, [icon('search'), input, el('kbd', {}, 'Esc')]),
      chips,
      status,
      list,
      el('div', { class: `${NS}-sq-foot` }, '↑ ↓ select · Enter open · Ctrl+Enter new tab · Esc close'),
    ]),
  ]);

  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let timer;
  input.addEventListener('input', (e) => {
    clearTimeout(timer);
    if (/** @type {InputEvent} */ (e).isComposing) return; // still composing with an IME
    timer = setTimeout(() => run(input.value), DEBOUNCE_MS);
  });
  input.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      clearTimeout(timer);
      if (normalizeQuery(input.value) !== view.query) run(input.value);
      else openSelected(e.ctrlKey || e.metaKey);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      moveSel(e.key === 'ArrowDown' ? 1 : -1);
    }
  });

  ui = { root, input, chips, status, list };
  renderChips();
  renderStatus();
  return ui;
}

/** @param {string} s */
const normalizeQuery = (s) => s.trim();

/** @param {string} raw */
function run(raw) {
  const query = normalizeQuery(raw);
  if (query === view.query) return;
  view.query = query;
  view.sel = 0;
  const seq = ++view.seq;
  if (!query) {
    view.state = null;
    render();
    return;
  }
  void searchAll(query, (state) => {
    if (seq !== view.seq) return; // a newer query has started
    view.state = state;
    render();
  });
}

function render() {
  renderChips();
  renderStatus();
  renderList();
}

/** @returns {Group[]} */
function visibleGroups() {
  const groups = view.state?.groups || [];
  const f = view.filter;
  const out =
    f === 'all'
      ? groups
      : f === 'multi'
        ? groups.filter((g) => siteCount(g) > 1)
        : groups.filter((g) => g.sources.some((s) => s.site === f));
  return out.slice(0, MAX_GROUPS);
}

function renderChips() {
  if (!ui) return;
  const groups = view.state?.groups || [];
  /** @type {Array<[string, string, number]>} */
  const defs = [
    ['all', 'All', groups.length],
    ['multi', 'Multiple sources', groups.filter((g) => siteCount(g) > 1).length],
    ...SITES.map(
      (s) =>
        /** @type {[string, string, number]} */ ([
          s.id,
          s.label,
          groups.filter((g) => g.sources.some((x) => x.site === s.id)).length,
        ]),
    ),
  ];
  ui.chips.replaceChildren(
    ...defs.map(([id, label, n]) =>
      el(
        'button',
        {
          type: 'button',
          class: `${NS}-sq-chip${view.filter === id ? ` ${NS}-sq-chip-on` : ''}`,
          onclick: () => {
            view.filter = id;
            view.sel = 0;
            render();
            ui?.input.focus();
          },
        },
        [label, el('span', { class: `${NS}-counter` }, String(n))],
      ),
    ),
  );
}

function renderStatus() {
  if (!ui) return;
  const st = view.state?.status;
  if (!st) {
    const hint = view.recent.length
      ? 'Recently read · type a title or author, then Enter to search all sources'
      : 'Type a title or author, then Enter to search all sources';
    ui.status.replaceChildren(el('span', { class: `${NS}-muted` }, hint));
    return;
  }
  ui.status.replaceChildren(
    ...SITES.map((s) => {
      const x = st[s.id];
      const text =
        x.state === 'loading'
          ? `${s.label} …`
          : x.state === 'ok'
            ? `${s.label} ✓ ${x.count}`
            : `${s.label} ✗ ${x.error}`;
      return el('span', { class: `${NS}-sq-st ${NS}-sq-st-${x.state}`, title: x.error || '' }, text);
    }),
  );
}

function renderList() {
  if (!ui) return;
  if (!view.query) return renderRecent();
  const groups = visibleGroups();
  if (!groups.length) {
    const loading = view.state && Object.values(view.state.status).some((s) => s.state === 'loading');
    ui.list.replaceChildren(
      view.query ? el('li', { class: `${NS}-sq-empty` }, loading ? 'Searching…' : 'No results') : '',
    );
    return;
  }
  view.sel = Math.min(view.sel, groups.length - 1);
  ui.list.replaceChildren(
    ...groups.map((g, i) => {
      // "N sources" counts every copy (a duplicate upload on the same site is still a choice);
      // only copies on different sites mark the book as multi-source
      const multi = siteCount(g) > 1;
      /** @type {Record<string, number>} */
      const seen = {};
      return el('li', { class: `${NS}-sq-item${i === view.sel ? ` ${NS}-sq-sel` : ''}`, role: 'option' }, [
        el('div', { class: `${NS}-sq-row` }, [
          icon('book'),
          el('span', { class: `${NS}-strong` }, g.title),
          g.author ? el('span', { class: `${NS}-muted` }, ` · ${g.author}`) : null,
          el('span', { class: `${NS}-grow` }),
          g.uncertain
            ? el(
                'span',
                { class: `${NS}-sq-warn`, title: 'Same title, but author data is incomplete' },
                'possible match',
              )
            : null,
          el(
            'span',
            { class: `${NS}-sq-count${multi ? ` ${NS}-sq-count-multi` : ''}` },
            `${g.sources.length} ${g.sources.length === 1 ? 'source' : 'sources'}`,
          ),
        ]),
        el(
          'div',
          { class: `${NS}-sq-sources` },
          g.sources.map((s) => {
            const k = (seen[s.site] = (seen[s.site] || 0) + 1);
            return el(
              'a',
              {
                class: `${NS}-sq-src`,
                href: s.url,
                title: `${s.title}${s.author ? ` / ${s.author}` : ''}`,
                onclick: (e) => {
                  const me = /** @type {MouseEvent} */ (e);
                  if (me.button !== 0 || me.shiftKey || me.altKey) return;
                  me.preventDefault();
                  void openSource(s, me.ctrlKey || me.metaKey);
                },
              },
              [icon('branch'), ` ${LABEL[s.site] || s.site}${k > 1 ? ` #${k}` : ''}`],
            );
          }),
        ),
      ]);
    }),
  );
  ui.list.querySelector(`.${NS}-sq-sel`)?.scrollIntoView({ block: 'nearest' });
}

/** With an empty query: the books read most recently, each opening the chapter where the reader stopped */
function renderRecent() {
  if (!ui) return;
  const list = view.recent;
  view.sel = Math.min(view.sel, Math.max(0, list.length - 1));
  ui.list.replaceChildren(
    ...list.map((p, i) =>
      el(
        'li',
        {
          class: `${NS}-sq-item${i === view.sel ? ` ${NS}-sq-sel` : ''}`,
          role: 'option',
          onclick: (e) => openRecent(p, /** @type {MouseEvent} */ (e).ctrlKey || /** @type {MouseEvent} */ (e).metaKey),
        },
        el('div', { class: `${NS}-sq-row ${NS}-sq-recent` }, [
          icon('history'),
          el('span', { class: `${NS}-strong` }, p.title || new URL(p.indexUrl).hostname),
          p.author ? el('span', { class: `${NS}-muted` }, ` · ${p.author}`) : null,
          el('span', { class: `${NS}-grow` }),
          el('span', { class: `${NS}-muted` }, `${LABEL[p.site] || p.site} · #${p.chapterNumber + 1} · ${ago(p.t)}`),
        ]),
      ),
    ),
  );
  ui.list.querySelector(`.${NS}-sq-sel`)?.scrollIntoView({ block: 'nearest' });
}

/** @param {number} t */
function ago(t) {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h} h ago` : `${Math.round(h / 24)} d ago`;
}

/** @param {Progress} p @param {boolean} newTab */
function openRecent(p, newTab) {
  if (newTab) window.open(p.chapterUrl, '_blank', 'noopener');
  else location.href = p.chapterUrl;
}

/** @param {number} d */
function moveSel(d) {
  if (!view.query) {
    const n = view.recent.length;
    if (!n) return;
    view.sel = (view.sel + d + n) % n;
    renderRecent();
    return;
  }
  const n = visibleGroups().length;
  if (!n) return;
  view.sel = (view.sel + d + n) % n;
  renderList();
}

/** @param {boolean} newTab */
function openSelected(newTab) {
  if (!view.query) {
    const p = view.recent[view.sel];
    if (p) openRecent(p, newTab);
    return;
  }
  const g = visibleGroups()[view.sel];
  if (!g) return;
  // Prefer the copy on the current site, then site order
  const here = g.sources.find((s) => new URL(s.url).hostname === location.hostname);
  void openSource(here || g.sources[0], newTab);
}

/**
 * Go straight to the first chapter (morphed as soon as it loads) instead of the site's book page;
 * fall back to the book page only when no chapter is found.
 * @param {import('./search.js').Source} src @param {boolean} newTab
 */
async function openSource(src, newTab) {
  const site = SITES.find((s) => s.id === src.site);
  // A new tab must open during the user gesture or it gets blocked: open a blank tab now, navigate it later
  const win = newTab ? window.open('', '_blank') : null;
  if (ui) ui.status.replaceChildren(el('span', { class: `${NS}-muted` }, `Opening ${src.title}…`));
  let url = src.url;
  try {
    url = (await site?.firstChapter(src.url, getText)) || src.url;
  } catch {
    // fall back to the book page
  }
  if (win) {
    win.opener = null;
    win.location.href = url;
    renderStatus();
  } else location.href = url;
}
