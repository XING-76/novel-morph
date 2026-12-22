---
'novel-morph': minor
---

Book pages are now shown as a repository root: the chapter list becomes the `docs/` folder with one file per chapter (click to open, `/` to filter), next to a generated README and an About column that names the book and its author. The tab uses the same repository name as the book's chapter pages, and the chapter list is reused by the chapter pages without another request.

Links in the morphed view (file tree, book page, breadcrumbs) no longer get caught by the site's own click handlers, which could cancel the navigation and leave an empty page.
