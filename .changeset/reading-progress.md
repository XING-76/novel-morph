---
'novel-morph': minor
---

Reading progress: each book remembers the chapter and paragraph where you stopped. Reopening that chapter returns to the paragraph, opening an earlier chapter shows a "Continue from" prompt (without overwriting your progress unless you read on), the book page marks the last opened file, and `Ctrl+K` lists recently read books before you type. Progress is kept in Tampermonkey storage, so it is shared by all supported sites; updating may show a notice about the new storage permission.

The morphed view also renders reliably on pages where the "DOM ready" event was occasionally missed, which could leave an empty page.
