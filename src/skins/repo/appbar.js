import { NS } from '../../core.js';
import { el, icon } from '../../util.js';
import { toggleTheme } from '../../keys.js';
import { openSearch } from '../../search/overlay.js';

/** Top bar shared by every morphed view @param {Array<Node | string | null>} crumbs */
export function appBar(crumbs) {
  return el('header', { class: `${NS}-appbar` }, [
    el('button', { class: `${NS}-iconbtn`, 'aria-label': 'Menu' }, icon('menu')),
    el('span', { class: `${NS}-mark` }, icon('mark')),
    el('nav', { class: `${NS}-crumbs` }, crumbs),
    el('button', { class: `${NS}-search`, type: 'button', onclick: () => openSearch() }, [
      icon('search'),
      el('span', {}, 'Type '),
      el('kbd', {}, 'Ctrl'),
      el('kbd', {}, 'K'),
      el('span', {}, ' to search'),
    ]),
    el('button', { class: `${NS}-iconbtn`, title: 'Toggle theme (T)', onclick: toggleTheme }, icon('sun')),
    el('span', { class: `${NS}-avatar` }, 'D'),
  ]);
}

/** Repository tab row; Code is the active tab */
export function repoTabs() {
  return el('nav', { class: `${NS}-tabs` }, [
    tab('code', 'Code', null, true),
    tab('issue', 'Issues', 12),
    tab('pr', 'Pull requests', 3),
    tab('play', 'Actions'),
    tab('book', 'Wiki'),
    tab('shield', 'Security'),
    tab('graph', 'Insights'),
  ]);
}

/** @param {string} ico @param {string} label @param {number | null} [count] @param {boolean} [active] */
function tab(ico, label, count = null, active = false) {
  return el('span', { class: active ? `${NS}-tab-on` : '' }, [
    icon(ico),
    ` ${label}`,
    count != null ? el('span', { class: `${NS}-counter` }, String(count)) : null,
  ]);
}
