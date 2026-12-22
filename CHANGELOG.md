# novel-morph

## 0.6.0

### Minor Changes

- 7ae47e9: Chapters switch instantly on czbooks and haodoo: the previous and next chapters are fetched in the background, and `←` / `→`, the prev / next links and the file tree swap the chapter in place instead of reloading the whole site page. Back and forward work as before, and `Alt+Shift+B` after such a switch reloads so the original site shows the current chapter. hetubook keeps full page loads.
- 3fa3236: Reading progress: each book remembers the chapter and paragraph where you stopped. Reopening that chapter returns to the paragraph, opening an earlier chapter shows a "Continue from" prompt (without overwriting your progress unless you read on), the book page marks the last opened file, and `Ctrl+K` lists recently read books before you type. Progress is kept in Tampermonkey storage, so it is shared by all supported sites; updating may show a notice about the new storage permission.

  The morphed view also renders reliably on pages where the "DOM ready" event was occasionally missed, which could leave an empty page.

## 0.5.0

### Minor Changes

- c0e8fbf: Book pages are now shown as a repository root: the chapter list becomes the `docs/` folder with one file per chapter (click to open, `/` to filter), next to a generated README and an About column that names the book and its author. The tab uses the same repository name as the book's chapter pages, and the chapter list is reused by the chapter pages without another request.

  Links in the morphed view (file tree, book page, breadcrumbs) no longer get caught by the site's own click handlers, which could cancel the navigation and leave an empty page.

- a726072: Search results, category and home pages of supported sites (and haodoo's book info page) are now covered too: the tab title and favicon are replaced from the start of loading and a neutral repository list is shown instead of the site. `Ctrl+K` search, `T` theme and `Alt+Shift+B` (view the original page) work there as well.

## 0.4.1

First public release.

- Morphs novel chapter pages into a code-repository style docs page: the chapter becomes a Markdown file with code, callouts, tables, terminal output and charts mixed in (adjustable density), and the chapter list becomes a file tree.
- `Esc` switches to a TypeScript source view; the tab title and favicon are replaced from the moment the page starts loading; dark theme by default.
- Supports czbooks, hetubook and haodoo.
- `Ctrl+K` cross-site search groups the same book from different sites, shows how many sources it has, and opens the first chapter directly in the morphed view.
- haodoo's vertical-form punctuation is converted to horizontal; the site's own wheel paging and keyboard handlers are blocked while the morphed view is shown, so chapters no longer skip unexpectedly.
