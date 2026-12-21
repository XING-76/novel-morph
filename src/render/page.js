import { NS, html, settings, DENSITY_LABEL } from '../core.js';
import { el, byId, icon } from '../util.js';
import { BOSS_SOURCE } from '../fake/content.js';
import { fakeMeta, fileName, tabTitle } from '../fake/meta.js';
import { bindKeys, toggleTheme } from '../keys.js';
import { openSearch } from '../search/overlay.js';
import { renderMarkdown } from './markdown.js';
import { sourceTable } from './code.js';

/** @typedef {import('../types.js').Chapter} Chapter */
/** @typedef {import('../types.js').TocItem} TocItem */
/** @typedef {import('../tab-guard.js').TabGuard} TabGuard */

/**
 * Replace the chapter page with the repository file view.
 * @param {Chapter} data @param {Promise<TocItem[]>} toc @param {TabGuard} guard
 */
export function renderPage(data, toc, guard) {
  const meta = fakeMeta(data);
  const { repo } = meta;
  const { indexUrl, chapterNumber } = data;

  const article = renderMarkdown(data, meta);
  const lineCount = article.querySelectorAll('p, li, h1, h2, h3, pre span, pre code, tr').length * 2;

  const tree = el('ul', { class: `${NS}-tree` }, [el('li', { class: `${NS}-muted` }, 'Loading…')]);
  const filter = /** @type {HTMLInputElement} */ (
    el('input', { class: `${NS}-input`, placeholder: 'Go to file', 'aria-label': 'Go to file' })
  );
  filter.addEventListener('input', () => {
    const q = filter.value.trim().toLowerCase();
    tree.querySelectorAll('li[data-name]').forEach((li) => {
      /** @type {HTMLElement} */ (li).hidden = !!q && !(li.getAttribute('data-name') || '').includes(q);
    });
  });

  const root = el('div', { id: `${NS}-root` }, [
    // App header
    el('header', { class: `${NS}-appbar` }, [
      el('button', { class: `${NS}-iconbtn`, 'aria-label': 'Menu' }, icon('menu')),
      el('span', { class: `${NS}-mark` }, icon('mark')),
      el('nav', { class: `${NS}-crumbs` }, [
        el('a', { href: data.indexUrl }, repo.owner),
        el('span', { class: `${NS}-muted` }, ' / '),
        el('a', { href: data.indexUrl, class: `${NS}-strong` }, repo.slug),
      ]),
      el('button', { class: `${NS}-search`, type: 'button', onclick: () => openSearch() }, [
        icon('search'),
        el('span', {}, 'Type '),
        el('kbd', {}, 'Ctrl'),
        el('kbd', {}, 'K'),
        el('span', {}, ' to search'),
      ]),
      el('button', { class: `${NS}-iconbtn`, title: 'Toggle theme (T)', onclick: toggleTheme }, icon('sun')),
      el('span', { class: `${NS}-avatar` }, 'D'),
    ]),
    // Repo tabs
    el('nav', { class: `${NS}-tabs` }, [
      tab('code', 'Code', null, true),
      tab('issue', 'Issues', 12),
      tab('pr', 'Pull requests', 3),
      tab('play', 'Actions'),
      tab('book', 'Wiki'),
      tab('shield', 'Security'),
      tab('graph', 'Insights'),
    ]),
    el('div', { class: `${NS}-layout` }, [
      // File tree
      el('aside', { class: `${NS}-side` }, [
        el('div', { class: `${NS}-side-head` }, [
          el('span', { class: `${NS}-strong` }, 'Files'),
          el('span', { class: `${NS}-branch` }, [icon('branch'), ' main']),
        ]),
        filter,
        el('ul', { class: `${NS}-tree ${NS}-tree-static` }, [treeDir('.github'), treeDir('src')]),
        el('div', { class: `${NS}-dir-open` }, [icon('chevron-down'), icon('folder-open'), ' docs']),
        tree,
        el('ul', { class: `${NS}-tree ${NS}-tree-static` }, [
          treeFile('.gitignore'),
          treeFile('package.json'),
          treeFile('README.md'),
        ]),
      ]),
      // File view
      el('main', { class: `${NS}-main` }, [
        el('div', { class: `${NS}-path` }, [
          el('a', { href: data.indexUrl, class: `${NS}-strong` }, repo.slug),
          el('span', { class: `${NS}-muted` }, ' / '),
          el('a', { href: data.indexUrl }, 'docs'),
          el('span', { class: `${NS}-muted` }, ' / '),
          el('span', { class: `${NS}-strong`, id: `${NS}-filename` }, meta.file),
          el('button', { class: `${NS}-iconbtn ${NS}-sm`, 'aria-label': 'Copy path' }, icon('copy')),
        ]),
        el('div', { class: `${NS}-commit` }, [
          el('span', { class: `${NS}-avatar ${NS}-avatar-sm` }, 'D'),
          el('span', { class: `${NS}-strong` }, repo.owner),
          el('span', { class: `${NS}-muted ${NS}-ellipsis` }, meta.commit.msg),
          el('span', { class: `${NS}-grow` }),
          el('span', { class: `${NS}-muted ${NS}-mono` }, meta.commit.sha),
          el('span', { class: `${NS}-muted` }, ` · ${meta.commit.ago}`),
          el('span', { class: `${NS}-history` }, [icon('history'), ' History']),
        ]),
        el('div', { class: `${NS}-box` }, [
          el('div', { class: `${NS}-box-head` }, [
            el('div', { class: `${NS}-seg` }, [
              el(
                'button',
                { class: `${NS}-seg-on`, id: `${NS}-btn-preview`, onclick: () => setBoss(false) },
                'Preview',
              ),
              el('button', { id: `${NS}-btn-code`, onclick: () => setBoss(true) }, 'Code'),
              el('button', {}, 'Blame'),
            ]),
            el(
              'span',
              { class: `${NS}-muted ${NS}-sm-text`, id: `${NS}-fileinfo` },
              `${lineCount} lines · ${meta.size}`,
            ),
            el('span', { class: `${NS}-grow` }),
            el('div', { class: `${NS}-btngroup` }, [
              el('button', {}, 'Raw'),
              el('button', { 'aria-label': 'Copy' }, icon('copy')),
              el('button', { 'aria-label': 'Download' }, icon('download')),
            ]),
            el('button', { class: `${NS}-iconbtn ${NS}-sm`, 'aria-label': 'Edit' }, icon('pencil')),
          ]),
          el('div', { class: `${NS}-preview` }, article),
          el('div', { class: `${NS}-source` }, sourceTable(BOSS_SOURCE)),
        ]),
        el('nav', { class: `${NS}-pager` }, [
          data.prev
            ? el('a', { href: data.prev }, [
                el('small', {}, '← Previous'),
                el('span', {}, fileName(data.chapterNumber - 1, repo.seed)),
              ])
            : el('span'),
          data.next
            ? el('a', { href: data.next, class: `${NS}-next` }, [
                el('small', {}, 'Next →'),
                el('span', {}, fileName(data.chapterNumber + 1, repo.seed)),
              ])
            : el('span'),
        ]),
        el(
          'footer',
          { class: `${NS}-foot ${NS}-muted` },
          `← / → prev / next · Esc Preview / Code · T theme · C block density (${DENSITY_LABEL[settings.density]}) · / go to file · Ctrl+K search books · Alt+Shift+B original page`,
        ),
      ]),
    ]),
  ]);

  document.body.append(root);

  /** @param {boolean} on */
  function setBoss(on) {
    html.classList.toggle(`${NS}-boss-on`, on);
    byId(`${NS}-btn-preview`)?.classList.toggle(`${NS}-seg-on`, !on);
    byId(`${NS}-btn-code`)?.classList.toggle(`${NS}-seg-on`, on);
    const name = byId(`${NS}-filename`);
    if (name) name.textContent = on ? 'lru.ts' : meta.file;
    const info = byId(`${NS}-fileinfo`);
    if (info)
      info.textContent = on ? `${BOSS_SOURCE.split('\n').length} lines · 1.8 KB` : `${lineCount} lines · ${meta.size}`;
    guard.set(tabTitle(indexUrl, chapterNumber, on));
  }

  bindKeys(data, setBoss, filter, guard);
  window.scrollTo(0, 0);

  toc
    .then((list) => renderTree(tree, list, repo.seed, data.tocIndex))
    .catch(() => tree.replaceChildren(el('li', { class: `${NS}-muted` }, 'Failed to load files')));
}

/**
 * @param {HTMLElement} tree @param {TocItem[]} list @param {number} seed
 * @param {number | null} curIndex Position of the current chapter in the TOC when known; otherwise matched by URL path
 */
function renderTree(tree, list, seed, curIndex) {
  const cur = curIndex ?? list.findIndex((c) => new URL(c.url).pathname === location.pathname);
  const items = list.map((c, i) => {
    const name = fileName(i, seed);
    return el(
      'li',
      { 'data-name': name, class: i === cur ? `${NS}-cur` : '' },
      el('a', { href: c.url, title: name }, [icon('file'), ` ${name}`]),
    );
  });
  tree.replaceChildren(...items);
  // Scroll only the sidebar; scrollIntoView would also scroll the page and push the header away
  const cur$ = tree.querySelector(`.${NS}-cur`);
  const side = tree.closest(`.${NS}-side`);
  if (cur$ instanceof HTMLElement && side instanceof HTMLElement) {
    side.scrollTop += cur$.getBoundingClientRect().top - side.getBoundingClientRect().top - side.clientHeight / 2;
  }
}

/** @param {string} name */
function treeDir(name) {
  return el('li', {}, el('span', {}, [icon('chevron-right'), icon('folder'), ` ${name}`]));
}
/** @param {string} name */
function treeFile(name) {
  return el('li', {}, el('span', { class: `${NS}-file-indent` }, [icon('file'), ` ${name}`]));
}

/** @param {string} ico @param {string} label @param {number | null} [count] @param {boolean} [active] */
function tab(ico, label, count = null, active = false) {
  return el('span', { class: active ? `${NS}-tab-on` : '' }, [
    icon(ico),
    ` ${label}`,
    count != null ? el('span', { class: `${NS}-counter` }, String(count)) : null,
  ]);
}
