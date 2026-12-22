import { NS } from '../../core.js';
import { el, icon, rng, pick, hex } from '../../util.js';
import { COMMIT_MSGS, TAGS } from '../../fake/content.js';
import { repoOf, topicOf, fileName, fileDate } from '../../fake/meta.js';
import { bindCoverKeys } from '../../keys.js';
import { getProgress } from '../../progress.js';
import { appBar, repoTabs } from './appbar.js';
import { badges, codeBlock } from '../../render/markdown.js';

/** @typedef {import('../../types.js').TocItem} TocItem */
/** @typedef {import('../../types.js').BookInfo} BookInfo */
/** @typedef {import('../../tab-guard.js').TabGuard} TabGuard */

/**
 * Show a book page as the repository root: a file list whose docs/ folder holds one file per chapter, a README with
 * generated project text and an About column. The book's title and author appear only as the About description
 * (and the repository name's tooltip), so the reader can tell which book it is.
 * @param {string} indexUrl @param {Promise<TocItem[]>} toc @param {TabGuard} guard @param {BookInfo | null} book
 */
export function renderIndex(indexUrl, toc, guard, book) {
  const { owner, slug, seed } = repoOf(indexUrl);
  const [topic, , domain] = topicOf(0, seed);
  const r = rng(seed ^ 0x9e3779b9);
  const about = book ? [book.title, book.author].filter(Boolean).join(' | ') : topic;
  const ago = () => `${1 + Math.floor(r() * 28)} days ago`;

  const docs = el('ul', { class: `${NS}-rows ${NS}-rows-nested` }, [
    el('li', { class: `${NS}-muted ${NS}-row-note` }, 'Loading…'),
  ]);
  const docsRow = el('li', { class: `${NS}-row ${NS}-row-dir` }, [
    el('span', { class: `${NS}-row-name` }, [icon('chevron-down'), icon('folder-open'), el('span', {}, 'docs')]),
    el('span', { class: `${NS}-muted ${NS}-ellipsis` }, 'docs: add new part'),
    el('span', { class: `${NS}-muted ${NS}-row-ago` }, '3 days ago'),
  ]);
  docsRow.addEventListener('click', () => setOpen(docsRow.classList.contains(`${NS}-row-closed`)));
  /** @param {boolean} open */
  const setOpen = (open) => {
    docs.hidden = !open;
    docsRow.classList.toggle(`${NS}-row-closed`, !open);
  };

  const filter = /** @type {HTMLInputElement} */ (
    el('input', { class: `${NS}-input ${NS}-rr-filter`, placeholder: 'Go to file', 'aria-label': 'Go to file' })
  );
  filter.addEventListener('input', () => {
    const q = filter.value.trim().toLowerCase();
    if (q) setOpen(true);
    docs.querySelectorAll('li[data-name]').forEach((li) => {
      /** @type {HTMLElement} */ (li).hidden = !!q && !(li.getAttribute('data-name') || '').includes(q);
    });
  });

  const commitCount = el('span', { class: `${NS}-strong` }, '—');
  const head = el('div', { class: `${NS}-files-head` }, [
    el('span', { class: `${NS}-avatar ${NS}-avatar-sm` }, 'D'),
    el('span', { class: `${NS}-strong` }, owner),
    el('span', { class: `${NS}-muted ${NS}-ellipsis` }, pick(r, COMMIT_MSGS)),
    el('span', { class: `${NS}-grow` }),
    el('span', { class: `${NS}-muted ${NS}-mono` }, hex(seed)),
    el('span', { class: `${NS}-muted` }, ' · 3 days ago'),
    el('span', { class: `${NS}-history` }, [icon('history'), ' ', commitCount, ' Commits']),
  ]);

  const tags = [...new Set([0, 1, 2].map(() => pick(r, TAGS[domain])))];
  const lang =
    domain === 'ai' ? ['Python', '#3572a5', 'Shell', '#89e051'] : ['TypeScript', '#3178c6', 'CSS', '#663399'];
  const share = 70 + Math.floor(r() * 25);

  const root = el('div', { id: `${NS}-root` }, [
    appBar([
      el('span', {}, owner),
      el('span', { class: `${NS}-muted` }, ' / '),
      el('span', { class: `${NS}-strong` }, slug),
    ]),
    repoTabs(),
    el('div', { class: `${NS}-rr` }, [
      el('main', { class: `${NS}-rr-main` }, [
        el('div', { class: `${NS}-rr-title` }, [
          el('span', { class: `${NS}-avatar ${NS}-avatar-sm` }, 'D'),
          el('span', { class: `${NS}-strong`, title: about }, slug),
          el('span', { class: `${NS}-pill` }, 'Private'),
        ]),
        el('div', { class: `${NS}-rr-bar` }, [
          el('span', { class: `${NS}-branch` }, [icon('branch'), ' main']),
          el('span', { class: `${NS}-muted ${NS}-sm-text` }, '1 Branch · 0 Tags'),
          el('span', { class: `${NS}-grow` }),
          filter,
          el('span', { class: `${NS}-btn-primary` }, [icon('code'), ' Code']),
        ]),
        el('div', { class: `${NS}-files` }, [
          head,
          el('ul', { class: `${NS}-rows` }, [
            row('folder', '.github', 'ci: cache dependencies', ago()),
            docsRow,
            el('li', { class: `${NS}-row-wrap` }, docs),
            row('folder', 'src', 'refactor: split modules', ago()),
            row('file', '.gitignore', 'chore: ignore build output', ago()),
            row('file', 'package.json', 'chore: bump dependencies', ago()),
            row('file', 'README.md', 'docs: update readme', ago()),
          ]),
        ]),
        el('div', { class: `${NS}-box ${NS}-readme` }, [
          el('div', { class: `${NS}-box-head` }, [icon('book'), el('span', { class: `${NS}-strong` }, 'README')]),
          el('div', { class: `${NS}-md` }, [
            el('h1', {}, slug),
            badges(r),
            el('p', {}, `${topic}：notes, examples and benchmarks, one part per file under docs/.`),
            el('h2', {}, 'Quick start'),
            codeBlock('bash', `git clone git@example.com:${owner}/${slug}.git\ncd ${slug}\nnpm install\nnpm run docs`),
            el('h2', {}, 'License'),
            el('p', {}, 'MIT'),
          ]),
        ]),
        el(
          'footer',
          { class: `${NS}-foot ${NS}-muted` },
          'Ctrl+K search books · / go to file · T theme · Alt+Shift+B original page',
        ),
      ]),
      el('aside', { class: `${NS}-about` }, [
        el('h2', {}, 'About'),
        el('p', {}, about),
        el(
          'div',
          { class: `${NS}-repo-tags` },
          tags.map((t) => el('span', { class: `${NS}-topic` }, t)),
        ),
        el('ul', { class: `${NS}-about-list ${NS}-muted` }, [
          el('li', {}, [icon('book'), ' Readme']),
          el('li', {}, [icon('report'), ' MIT license']),
          el('li', {}, [icon('graph'), ` ${2 + Math.floor(r() * 40)} stars`]),
          el('li', {}, [icon('pr'), ` ${Math.floor(r() * 6)} forks`]),
        ]),
        el('h2', {}, 'Languages'),
        el('div', { class: `${NS}-langbar` }, [
          el('span', { style: `width:${share}%;background:${lang[1]}` }),
          el('span', { style: `width:${100 - share}%;background:${lang[3]}` }),
        ]),
        el('ul', { class: `${NS}-about-list ${NS}-sm-text` }, [
          el('li', {}, [
            el('span', { class: `${NS}-lang-dot`, style: `background:${lang[1]}` }),
            ` ${lang[0]} ${share}%`,
          ]),
          el('li', {}, [
            el('span', { class: `${NS}-lang-dot`, style: `background:${lang[3]}` }),
            ` ${lang[2]} ${100 - share}%`,
          ]),
        ]),
      ]),
    ]),
  ]);

  document.body.append(root);
  bindCoverKeys(guard, filter);
  window.scrollTo(0, 0);

  const lastRead = getProgress(indexUrl)?.chapterUrl;
  toc
    .then((list) => {
      commitCount.textContent = String(list.length + 12);
      docs.replaceChildren(
        ...list.map((c, i) => {
          const name = fileName(i, seed);
          const rr = rng(seed + i * 7919);
          const last = c.url === lastRead;
          return el('li', { class: `${NS}-row${last ? ` ${NS}-row-last` : ''}`, 'data-name': name }, [
            el('a', { class: `${NS}-row-name`, href: c.url, title: name }, [
              icon('file'),
              el('span', {}, name),
              last ? el('span', { class: `${NS}-pill` }, 'last opened') : null,
            ]),
            el('span', { class: `${NS}-muted ${NS}-ellipsis` }, pick(rr, COMMIT_MSGS)),
            el('span', { class: `${NS}-muted ${NS}-row-ago` }, fileDate(i)),
          ]);
        }),
      );
    })
    .catch(() => docs.replaceChildren(el('li', { class: `${NS}-muted ${NS}-row-note` }, 'Failed to load files')));
}

/** @param {string} ico @param {string} name @param {string} msg @param {string} when */
function row(ico, name, msg, when) {
  return el('li', { class: `${NS}-row` }, [
    el('span', { class: `${NS}-row-name` }, [icon(ico), el('span', {}, name)]),
    el('span', { class: `${NS}-muted ${NS}-ellipsis` }, msg),
    el('span', { class: `${NS}-muted ${NS}-row-ago` }, when),
  ]);
}
