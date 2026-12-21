# novel-morph

## 0.4.1

First public release.

- Morphs novel chapter pages into a code-repository style docs page: the chapter becomes a Markdown file with code, callouts, tables, terminal output and charts mixed in (adjustable density), and the chapter list becomes a file tree.
- `Esc` switches to a TypeScript source view; the tab title and favicon are replaced from the moment the page starts loading; dark theme by default.
- Supports czbooks, hetubook and haodoo.
- `Ctrl+K` cross-site search groups the same book from different sites, shows how many sources it has, and opens the first chapter directly in the morphed view.
- haodoo's vertical-form punctuation is converted to horizontal; the site's own wheel paging and keyboard handlers are blocked while the morphed view is shown, so chapters no longer skip unexpectedly.
