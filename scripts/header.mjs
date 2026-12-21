// Userscript metadata. Supported sites live here: @match decides where the script runs,
// @connect decides which domains the cross-site search may reach.
const SITES = [
  { match: ['https://czbooks.net/*'], connect: ['czbooks.net'] },
  { match: ['https://hetubook.com/*', 'https://www.hetubook.com/*'], connect: ['hetubook.com'] },
  { match: ['https://haodoo.net/*', 'https://www.haodoo.net/*'], connect: ['haodoo.net'] },
];

// Updates come from GitHub Releases: Tampermonkey fetches the small header-only meta file on its own schedule
// and downloads the full script only when the version is newer
const RELEASE = 'https://github.com/XING-76/novel-morph/releases/latest/download';

/** @param {string} version */
export function userscriptHeader(version) {
  /** @type {Array<[string, string]>} */
  const meta = [
    ['name', 'Novel Morph'],
    ['namespace', 'novel-morph'],
    ['version', version],
    [
      'description',
      'Morphs novel chapter pages into a code-repository style docs page (file tree, code view, tab title), with cross-site book search',
    ],
    ...SITES.flatMap((s) => s.match.map((m) => /** @type {[string, string]} */ (['match', m]))),
    ...SITES.flatMap((s) => s.connect.map((c) => /** @type {[string, string]} */ (['connect', c]))),
    ['updateURL', `${RELEASE}/novel-morph.meta.js`],
    ['downloadURL', `${RELEASE}/novel-morph.user.js`],
    ['run-at', 'document-start'],
    ['grant', 'GM_xmlhttpRequest'],
  ];
  const width = Math.max(...meta.map(([k]) => k.length)) + 2;
  return ['// ==UserScript==', ...meta.map(([k, v]) => `// @${k.padEnd(width - 1)}${v}`), '// ==/UserScript=='].join(
    '\n',
  );
}
