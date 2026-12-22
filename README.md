# novel-morph

[![CI](https://github.com/XING-76/novel-morph/actions/workflows/ci.yml/badge.svg)](https://github.com/XING-76/novel-morph/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/XING-76/novel-morph)](https://github.com/XING-76/novel-morph/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**English** | [繁體中文](README.zh-TW.md)

A userscript that morphs web-novel chapter pages into a code-repository style documentation page. Each chapter becomes `docs/part-NN-<topic>.md`, the chapter list becomes a file tree, and `Esc` flips the view to a TypeScript source file. A cross-site search finds the same book on every supported site and opens it straight in the morphed view.

> The UI is a generic repository look-alike drawn from scratch: own icons, no third-party logos.

## Features

- **Chapter → docs page** — the chapter text is laid out as a Markdown document with code blocks, callouts, tables, terminal output and charts mixed in (density adjustable); the table of contents becomes a file tree with prev / next navigation and a file filter.
- **Instant chapter changes** — on czbooks and haodoo the neighbouring chapters are fetched in the background, so `←` / `→`, prev / next and the file tree switch chapters without reloading the page (back / forward work as usual). hetubook keeps full page loads because its text is rearranged by the site's own script.
- **Reading progress** — each book remembers the chapter and the paragraph where you stopped; reopening that chapter returns to the paragraph, opening an earlier chapter offers to continue, the book page marks the last opened file, and `Ctrl+K` lists recently read books before you type. Kept in Tampermonkey storage, so it is shared by every supported site.
- **Code view** — `Esc` switches to a complete TypeScript source file that contains no novel text.
- **Tab title & favicon** — replaced from the moment the page starts loading, so the original title never flashes.
- **Book page → repository root** — the book page becomes a file list whose `docs/` folder holds one file per chapter, with a generated README and the book's title and author in the About column; click a file to open that chapter, `/` filters the files.
- **Every other page covered** — search results, category and home pages show a neutral repository list instead of the site, with search and `Alt+Shift+B` to view the original.
- **Cross-site search** — `Ctrl+K` searches every supported site at once, groups the same book into one row with its source count, and opens the first chapter directly.
- **Consistent behavior** — while the morphed view is shown, the site's own wheel paging and keyboard shortcuts are blocked, so every site behaves the same.
- **Auto update** — installs from GitHub Releases update themselves through Tampermonkey.

Supported sites: czbooks.net, hetubook.com, haodoo.net (online reader pages).

## Installation

1. Install **[Tampermonkey](https://www.tampermonkey.net/)** in Chrome.
2. Open `chrome://extensions`:
   - Chrome 138+: open Tampermonkey's **Details** and turn on **Allow User Scripts**.
   - Older versions: turn on **Developer mode** (top right).
   - Without this step the script installs but never runs.
3. Open the [latest release](https://github.com/XING-76/novel-morph/releases/latest) and click `novel-morph.user.js`; Tampermonkey shows an install page.

   Each release has two files — install only the first:

   | File                  | What it is                                                                                                                                                         |
   | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
   | `novel-morph.user.js` | The full userscript. Install this one.                                                                                                                             |
   | `novel-morph.meta.js` | Only the metadata header (name, version, update URLs). Tampermonkey reads it to check for a newer version without downloading the whole script. Do not install it. |

4. Open any chapter page, e.g. `https://czbooks.net/n/<book>/<chapter>?chapterNumber=N`. A badge with `1` on the Tampermonkey icon means the script is active.
5. The first cross-site search asks for permission to connect to the other sites (`GM_xmlhttpRequest` / `@connect`); allow it.

### Updates

The script declares `@updateURL` / `@downloadURL`. Tampermonkey checks the tiny header-only `novel-morph.meta.js` on the latest release on its own schedule (Settings → Script Update → Check interval; daily by default, can be weekly or off) and downloads the full script only when the version is newer. You can also run **Check for updates** from the dashboard.

## Usage

| Key           | Action                                                                        |
| ------------- | ----------------------------------------------------------------------------- |
| `←` / `→`     | Previous / next chapter                                                       |
| `Esc`         | Toggle Preview (chapter) / Code (`lru.ts`, no novel text)                     |
| `T`           | Light / dark theme                                                            |
| `C`           | Cycle filler block density: off / low / medium (default) / high               |
| `/`           | Focus the "Go to file" filter                                                 |
| `Ctrl+K`      | Cross-site book search (works on any page of a supported site; `⌘K` on macOS) |
| `Alt+Shift+B` | Show the original site (press again to switch back)                           |

Settings are stored in each site's localStorage (`ndb:settings`); the default theme is dark.

### Cross-site search

- Searches every supported site for a title or author. Results with the same normalized title (width, punctuation and whitespace ignored) and the same author are grouped as one book with an "N sources" count; same title with incomplete author data is marked "possible match".
- Filter by all / multiple sources / site. `↑ ↓` to select, `Enter` to open (the current site's copy first), `Ctrl+Enter` for a new tab.
- Opening a result goes straight to the book's first chapter, already morphed; it falls back to the book page only when no chapter can be found.
- haodoo has no search of its own, so its category pages are indexed (cached for 24 hours). Search results are cached for 10 minutes.

### Filler blocks

- Each chapter gets a topic from either "AI" (RAG, embeddings, agents, LoRA, KV cache…) or "general software" (React, V8, Kubernetes…); tags and inserted material follow the topic.
- Paragraph order never changes; runs of dialogue sometimes become a list or a blockquote.
- Every few paragraphs (per density) one block is inserted: code, callout (Note / Tip / Warning…), options table, benchmark table, terminal output, diff, checklist, flow diagram, bar chart or a collapsible log, about half with a `###` heading.
- A badge row at the top, references at the bottom.
- The output for a chapter is deterministic (seeded by book and chapter).

## Development

Requires Node.js 22.24.0+, 24.24.0+ or 26.15.0+ — the December 2026 security releases (Node.js 20 is end-of-life). `.node-version` pins 24.24.0, and `engine-strict` makes `npm ci` refuse older versions.

```bash
npm ci
npm run verify   # oxlint → oxfmt --check → tsc (checkJs) → build
```

The build writes `dist/novel-morph.user.js` (install it in Tampermonkey to try local changes) and `dist/novel-morph.meta.js`.

| Script                    | Description                                                                             |
| ------------------------- | --------------------------------------------------------------------------------------- |
| `lint`                    | oxlint (warnings fail)                                                                  |
| `format` / `format:check` | oxfmt                                                                                   |
| `typecheck`               | `tsc` checks `src/` through JSDoc (no emit)                                             |
| `build`                   | Bundle `src/main.js` with rolldown and prepend the header generated from `package.json` |
| `verify`                  | All of the above, in order                                                              |
| `dev`                     | Rebuild on every change and open a local launcher for manual testing (see below)        |
| `changeset`               | Add a user-facing change note (see [Releasing](#releasing))                             |

Manual testing: `npm run dev` rebuilds on every change and opens a launcher at `http://localhost:5175` with test links for every supported site, the dev script status and the latest build time. Set up once from the launcher: enable "Allow access to file URLs" for Tampermonkey in `chrome://extensions`, install the dev loader, and turn off the released script while testing. After a rebuild, reload the tab.

Git hooks (husky, installed by `npm ci`): **pre-commit** checks formatting and lint on staged files; **commit-msg** enforces `<type>: <summary>` (no scope, no trailers, English only); **pre-push** runs `npm run verify`, the same as CI.

### Contributing

1. Open an issue titled `<Type>: <summary>`, where Type is one of `Feature`, `Bug`, `Refactor`, `Perf`, `Chore`, `Docs`.
2. Branch from `main` as `<type>/<issue>-<slug>`, e.g. `feature/12-reading-progress` (lower-case type, no `#`).
3. Keep the PR to a single commit whose subject is the PR title, `<Type>: [#<issue>] <summary>`, with up to three bullets in the body (the PR title check in CI enforces the format). Amend and force-push the branch instead of stacking commits.
4. The PR description has Changes, Type, Related issue (`Closes #<issue>`) and How to test.
5. Merge with **Squash and merge** once CI is green; the commit on `main` becomes `<Type>: [#<issue>] <summary> (#<PR>)`.

### Project structure

```
.github/workflows/
  ci.yml           checks and builds on push / PR to main
  release.yml      release PR and GitHub Release
.changeset/        pending change notes
scripts/
  build.mjs        rolldown bundle; writes .user.js and the header-only .meta.js
  header.mjs       userscript metadata (@match / @connect / @grant…)
src/
  main.js          boot: detect site and page kind, take over the tab, render
  nav.js           preload neighbouring chapters and switch chapters in place
  progress.js      reading progress and recently read books
  sites/           one adapter per site: chapter detection, text / TOC parsing, search, first chapter
  skins/           one folder per look; repo/ = docs page, repository root for book pages, cover for other pages, its styles and tab titles
  render/          Markdown filler blocks and syntax highlighting shared by every look
  search/          cross-site search, grouping, search overlay
  fake/            topics, code, tables and other filler material
  shield.js        keeps the site's scroll / wheel / key / link-click handlers out while morphed
  tab-guard.js     tab title and favicon takeover
  style.js         look-independent styles (hiding the original page, search overlay)
```

### Adding a site

1. Add an adapter in `src/sites/` implementing `SiteAdapter` (see `src/types.d.ts`).
2. Register it in `src/sites/index.js`.
3. Add its `@match` / `@connect` entries in `scripts/header.mjs`.

Selectors used today (check these when a site changes its layout):

| Site     | Chapter page                     | Text                                                              | TOC                                  | Search                               |
| -------- | -------------------------------- | ----------------------------------------------------------------- | ------------------------------------ | ------------------------------------ |
| czbooks  | `/n/<book>/<ch>?chapterNumber=N` | `.chapter-detail .content`                                        | `#chapter-list a` on `/n/<book>`     | `/s/<keyword>`                       |
| hetubook | `/book[2]/<id>/<ch>.html`        | `#content > div` (after the site reorders it; watermarks skipped) | `#dir dd a` on `index.html`          | `/search/?keyword=`                  |
| haodoo   | `/?M=u&P=<code>:<N>&L=<module>`  | `#SourceText` (vertical punctuation converted)                    | `#SourceText` on `:0` (one per line) | category pages `/?M=hd&P=<category>` |

### Releasing

1. For changes users should know about, run `npx changeset` in the PR, pick patch / minor / major and describe the change in a sentence or two.
2. After merging into `main`, the Release workflow opens a "release new version" PR that writes the changesets into `CHANGELOG.md` and bumps `package.json` (the build carries it into `@version`).
3. Merging that PR creates a GitHub Release (tag `vX.Y.Z`) with `novel-morph.user.js` and `novel-morph.meta.js`; installed copies pick it up automatically.

See [CHANGELOG.md](CHANGELOG.md) for the release history.

## Disclaimer

novel-morph only changes how a page that is already open in your own browser is displayed. It does not download, store or redistribute any content, and the project is not affiliated with any of the supported sites. You are responsible for following the terms of the sites you visit.

## License

[MIT](LICENSE) © XING
