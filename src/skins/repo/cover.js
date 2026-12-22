import { NS } from '../../core.js';
import { el, icon, rng, hash, pick, shuffle } from '../../util.js';
import { TOPICS, TAGS } from '../../fake/content.js';
import { OWNER } from '../../fake/meta.js';
import { bindCoverKeys } from '../../keys.js';
import { openSearch } from '../../search/overlay.js';
import { appBar } from './appbar.js';

/** @typedef {import('../../tab-guard.js').TabGuard} TabGuard */

const LANG = { ai: ['Python', '#3572a5'], sw: ['TypeScript', '#3178c6'] };

/**
 * Cover a non-chapter page (book page, search results, home…) with a neutral repository list, so none of the
 * site's own text shows. Contents depend only on the host, so the same site always shows the same list.
 * @param {TabGuard} guard
 */
export function renderCover(guard) {
  const r = rng(hash(location.host));
  const repos = shuffle(r, TOPICS)
    .slice(0, 6)
    .map(([topic, slug, domain], i) => {
      const [lang, color] = LANG[domain];
      return el('li', { class: `${NS}-repo` }, [
        el('div', { class: `${NS}-repo-head` }, [
          el('span', { class: `${NS}-link ${NS}-strong` }, `${slug}-notes`),
          el('span', { class: `${NS}-pill` }, i === 0 ? 'Public' : 'Private'),
        ]),
        el('p', { class: `${NS}-muted` }, topic),
        el(
          'div',
          { class: `${NS}-repo-tags` },
          [...new Set([0, 1].map(() => pick(r, TAGS[domain])))].map((tag) => el('span', { class: `${NS}-topic` }, tag)),
        ),
        el('div', { class: `${NS}-repo-meta ${NS}-muted` }, [
          el('span', {}, [el('span', { class: `${NS}-lang-dot`, style: `background:${color}` }), ` ${lang}`]),
          el('span', {}, `Updated ${1 + i * 2 + Math.floor(r() * 3)} days ago`),
        ]),
      ]);
    });

  const root = el('div', { id: `${NS}-root` }, [
    appBar([el('span', { class: `${NS}-strong` }, OWNER)]),
    el('nav', { class: `${NS}-tabs` }, [
      el('span', {}, [icon('book'), ' Overview']),
      el('span', { class: `${NS}-tab-on` }, [
        icon('code'),
        ' Repositories',
        el('span', { class: `${NS}-counter` }, String(repos.length)),
      ]),
      el('span', {}, [icon('graph'), ' Projects']),
    ]),
    el('main', { class: `${NS}-cover` }, [
      el('div', { class: `${NS}-cover-bar` }, [
        el('button', { class: `${NS}-input ${NS}-cover-find`, type: 'button', onclick: () => openSearch() }, [
          icon('search'),
          ' Find a repository…',
        ]),
      ]),
      el('ul', { class: `${NS}-repos` }, repos),
      el('footer', { class: `${NS}-foot ${NS}-muted` }, 'Ctrl+K search books · T theme · Alt+Shift+B original page'),
    ]),
  ]);

  document.body.append(root);
  bindCoverKeys(guard);
}
