import { NS, settings } from '../core.js';
import { el, pick, shuffle, icon } from '../util.js';
import { highlight } from './code.js';
import {
  SNIPPETS,
  CALLOUTS,
  OPTION_ROWS,
  BENCH,
  TERMINALS,
  DIFFS,
  CHECKLISTS,
  FLOWS,
  LOGS,
  SUBHEADS,
  SECTION_NAMES,
} from '../fake/content.js';

/** @typedef {import('../types.js').Chapter} Chapter */
/** @typedef {import('../fake/content.js').Domain} Domain */
/** @typedef {ReturnType<typeof import('../fake/meta.js').fakeMeta>} FakeMeta */

/**
 * Lay out the chapter as a technical document. Paragraph order never changes, but runs of dialogue sometimes
 * become a list or a blockquote, and every few paragraphs (per density) a filler block is inserted
 * (code, callout, table, terminal, diff, checklist, flow, chart, log). Every element holding a chapter line carries
 * data-line with the line's index, so a reading position survives density changes.
 * @param {Chapter} data @param {FakeMeta} meta
 */
export function renderMarkdown(data, meta) {
  const { r, domain } = meta;
  const density = settings.density;
  const md = el('article', { class: `${NS}-md` });
  md.append(frontMatter(meta), el('h1', {}, meta.title));
  if (density > 0) md.append(badges(r));

  const baseGap = [Infinity, 7, 4, 2][density] ?? 4;
  const nextGap = () => baseGap + Math.floor(r() * (baseGap / 2 + 1));
  let gap = Math.ceil(nextGap() / 2); // the first block comes early so it shows above the fold
  let since = 0;
  /** @type {string} */
  let lastKind = '';

  const lines = data.lines;
  const maybeInsert = (/** @type {number} */ i) => {
    if (since < gap || i >= lines.length - 2) return;
    const [kind, nodes] = fakeBlock(r, domain, lastKind);
    md.append(...nodes);
    lastKind = kind;
    since = 0;
    gap = nextGap();
  };

  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    const num = line.normalize('NFKC'); // section numbers may be full-width digits
    if (/^\d{1,3}$/.test(num)) {
      md.append(el('h2', { 'data-line': String(i) }, `${num}. ${SECTION_NAMES[Number(num) % SECTION_NAMES.length]}`));
      i++;
      continue;
    }
    // a run of dialogue (3–6 lines) sometimes becomes a list
    if (density > 0 && isDialogue(line)) {
      let j = i;
      while (j < lines.length && j - i < 6 && isDialogue(lines[j])) j++;
      if (j - i >= 3 && r() < 0.6) {
        md.append(
          el(
            'ul',
            {},
            lines.slice(i, j).map((t, k) => el('li', { 'data-line': String(i + k) }, t)),
          ),
        );
        since += j - i;
        i = j;
        maybeInsert(i);
        continue;
      }
    }
    if (density > 0 && line.length > 40 && r() < 0.07)
      md.append(el('blockquote', {}, el('p', { 'data-line': String(i) }, line)));
    else md.append(el('p', { 'data-line': String(i) }, line));
    since++;
    i++;
    maybeInsert(i);
  }

  if (density > 0) md.append(...references(r, domain));
  return md;
}

/** @param {string} line */
export const isDialogue = (line) => /^[「『“"]/.test(line);

/** @param {FakeMeta} meta Mimics front matter rendered as a table */
export function frontMatter(meta) {
  return el('table', {}, [
    el(
      'thead',
      {},
      el(
        'tr',
        {},
        ['title', 'date', 'tags'].map((h) => el('th', {}, h)),
      ),
    ),
    el(
      'tbody',
      {},
      el('tr', {}, [el('td', {}, meta.title), el('td', {}, meta.date), el('td', {}, meta.tags.join(', '))]),
    ),
  ]);
}

/** @param {() => number} r */
export function badges(r) {
  /** @type {Array<[string, string, string]>} */
  const list = [
    ['build', 'passing', 'ok'],
    ['coverage', `${84 + Math.floor(r() * 14)}%`, 'ok'],
    ['docs', `v${1 + Math.floor(r() * 3)}.${Math.floor(r() * 10)}`, 'info'],
    ['license', 'MIT', 'info'],
  ];
  return el(
    'p',
    { class: `${NS}-badges` },
    list.map(([k, v, tone]) =>
      el('span', { class: `${NS}-badge` }, [el('span', {}, k), el('span', { class: `${NS}-badge-${tone}` }, v)]),
    ),
  );
}

/**
 * Pick a filler block by weight (never the same kind twice in a row); about half get a ### heading.
 * @param {() => number} r @param {Domain} domain @param {string} last
 * @returns {[string, Node[]]}
 */
export function fakeBlock(r, domain, last) {
  /** @type {Array<[string, number, () => Node]>} */
  const kinds = [
    ['code', 3, () => codeBlock(...pick(r, SNIPPETS[domain]))],
    ['callout', 3, () => callout(...pick(r, CALLOUTS[domain]))],
    ['options', 1, () => optionsTable(r, domain)],
    ['bench', 1, () => benchTable(r, domain)],
    ['terminal', 1, () => terminal(TERMINALS[domain])],
    ['diff', 1, () => diffBlock(DIFFS[domain])],
    ['checklist', 1, () => checklist(r, CHECKLISTS[domain])],
    ['flow', 1, () => flow(FLOWS[domain])],
    ['chart', 1, () => chart(r, BENCH[domain].rows)],
    ['details', 1, () => details(LOGS[domain])],
  ];
  const pool = kinds.filter(([k]) => k !== last);
  let roll = r() * pool.reduce((s, [, w]) => s + w, 0);
  const [kind, , make] = pool.find(([, w]) => (roll -= w) < 0) || pool[0];
  const nodes = [];
  if (kind !== 'callout' && r() < 0.5) nodes.push(el('h3', {}, pick(r, SUBHEADS)));
  nodes.push(make());
  return [kind, nodes];
}

/** @param {string} lang @param {string} code */
export function codeBlock(lang, code) {
  return el('div', { class: `${NS}-pre` }, [
    el('pre', { 'data-lang': lang }, el('code', {}, highlight(code))),
    el('button', { class: `${NS}-copy`, 'aria-label': 'Copy' }, icon('copy')),
  ]);
}

/** @param {string} kind @param {string} text */
export function callout(kind, text) {
  const ico = { NOTE: 'info', TIP: 'bulb', IMPORTANT: 'report', WARNING: 'alert', CAUTION: 'stop' }[kind] || 'info';
  return el('div', { class: `${NS}-alert ${NS}-alert-${kind.toLowerCase()}` }, [
    el('p', { class: `${NS}-alert-title` }, [icon(ico), ` ${kind[0]}${kind.slice(1).toLowerCase()}`]),
    el('p', {}, inlineCode(text)),
  ]);
}

/** Wrap identifiers and numbers (max_tokens, 512, Promise.all) in inline code @param {string} text */
export function inlineCode(text) {
  const frag = document.createDocumentFragment();
  let last = 0;
  for (const m of text.matchAll(/[A-Za-z_][\w.]*(?:\s?\/\s?\w+)?|\d[\d,.]*/g)) {
    const idx = m.index ?? 0;
    if (idx > last) frag.append(text.slice(last, idx));
    frag.append(/[_.\d]|[a-z][A-Z]/.test(m[0]) ? el('code', {}, m[0]) : m[0]);
    last = idx + m[0].length;
  }
  frag.append(text.slice(last));
  return frag;
}

/** @param {() => number} r @param {Domain} domain */
export function optionsTable(r, domain) {
  const rows = shuffle(r, OPTION_ROWS[domain]).slice(0, 3 + Math.floor(r() * 2));
  return el('table', {}, [
    el(
      'thead',
      {},
      el(
        'tr',
        {},
        ['參數', '型別', '預設值', '說明'].map((h) => el('th', {}, h)),
      ),
    ),
    el(
      'tbody',
      {},
      rows.map(([k, t, d, desc]) =>
        el('tr', {}, [
          el('td', {}, el('code', {}, k)),
          el('td', {}, t),
          el('td', {}, el('code', {}, d)),
          el('td', {}, desc),
        ]),
      ),
    ),
  ]);
}

/** @param {() => number} r @param {Domain} domain */
export function benchTable(r, domain) {
  const { head, rows } = BENCH[domain];
  let p50 = 80 + Math.floor(r() * 140);
  let score = 0.7 + r() * 0.08;
  const n = 3 + Math.floor(r() * 3);
  const body = rows.slice(0, n).map((name, i) => {
    if (i) p50 = Math.round(p50 * (0.7 + r() * 0.22));
    score = Math.min(0.97, score + r() * 0.05);
    const last = domain === 'ai' ? score.toFixed(3) : String(Math.round(180 + r() * 60 - i * (15 + r() * 10)));
    return el('tr', {}, [
      el('td', {}, name),
      el('td', {}, String(p50)),
      el('td', {}, String(Math.round(p50 * (1.8 + r() * 0.8)))),
      el('td', {}, String(Math.round((domain === 'ai' ? 9000 : 60000) / p50))),
      el('td', {}, last),
    ]);
  });
  return el('table', {}, [
    el(
      'thead',
      {},
      el(
        'tr',
        {},
        head.map((h) => el('th', {}, h)),
      ),
    ),
    el('tbody', {}, body),
  ]);
}

/** @param {string[]} lines */
export function terminal(lines) {
  return el(
    'pre',
    { class: `${NS}-term` },
    el(
      'code',
      {},
      lines.map((l) => el('span', { class: `${NS}-line${l.startsWith('$') ? ` ${NS}-term-cmd` : ''}` }, l)),
    ),
  );
}

/** @param {string[]} lines */
export function diffBlock(lines) {
  return el(
    'pre',
    { class: `${NS}-diff`, 'data-lang': 'diff' },
    el(
      'code',
      {},
      lines.map((l) =>
        el(
          'span',
          { class: `${NS}-line${l[0] === '+' ? ` ${NS}-diff-add` : l[0] === '-' ? ` ${NS}-diff-del` : ''}` },
          l,
        ),
      ),
    ),
  );
}

/** @param {() => number} r @param {string[]} items */
export function checklist(r, items) {
  const done = Math.floor(r() * items.length);
  return el(
    'ul',
    { class: `${NS}-tasks` },
    items.map((t, i) => {
      const box = el('input', { type: 'checkbox', disabled: '' });
      if (i < done) box.setAttribute('checked', '');
      return el('li', {}, [box, ` ${t}`]);
    }),
  );
}

/** @param {string[]} steps */
export function flow(steps) {
  const nodes = steps.flatMap((s, i) => [
    ...(i ? [el('span', { class: `${NS}-flow-arrow` }, '→')] : []),
    el('span', { class: `${NS}-flow-node` }, s),
  ]);
  return el('div', { class: `${NS}-flow` }, nodes);
}

/** @param {() => number} r @param {string[]} labels */
export function chart(r, labels) {
  let v = 120 + Math.floor(r() * 120);
  const data = labels.slice(0, 4).map((l, i) => {
    if (i) v = Math.round(v * (0.65 + r() * 0.25));
    return /** @type {[string, number]} */ ([l, v]);
  });
  const max = data[0][1];
  return el('figure', { class: `${NS}-chart` }, [
    el('figcaption', {}, 'p95 latency (ms) — lower is better'),
    ...data.map(([l, val]) =>
      el('div', { class: `${NS}-bar` }, [
        el('span', { class: `${NS}-bar-label` }, l),
        el('span', { class: `${NS}-bar-track` }, el('span', { style: `width:${(val / max) * 100}%` })),
        el('span', { class: `${NS}-bar-val` }, String(val)),
      ]),
    ),
  ]);
}

/** @param {string[]} lines */
export function details(lines) {
  return el('details', {}, [
    el('summary', {}, `展開完整輸出（${lines.length} 行）`),
    el('pre', { class: `${NS}-term` }, el('code', {}, lines.join('\n'))),
  ]);
}

/** @param {() => number} r @param {Domain} domain */
export function references(r, domain) {
  const refs = {
    ai: [
      'Retrieval-Augmented Generation 原始論文筆記',
      'Embedding 模型評測排行榜整理',
      'LLM 推論服務部署指南',
      'Prompt Injection 防護清單',
    ],
    sw: ['官方文件：Configuration Reference', 'RFC 9114 — HTTP/3', '效能調校 Checklist', '團隊 ADR-012：快取策略'],
  }[domain];
  return [
    el('h2', {}, '參考資料'),
    el(
      'ol',
      { class: `${NS}-refs` },
      shuffle(r, refs)
        .slice(0, 3)
        .map((t) => el('li', {}, el('span', { class: `${NS}-link` }, t))),
    ),
  ];
}
