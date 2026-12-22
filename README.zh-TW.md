# novel-morph

[![CI](https://github.com/XING-76/novel-morph/actions/workflows/ci.yml/badge.svg)](https://github.com/XING-76/novel-morph/actions/workflows/ci.yml)

[English](README.md) | **繁體中文**

把小說章節頁轉換成程式碼倉庫風格文件頁的 userscript：每一章變成 `docs/part-NN-<topic>.md`，目錄變成左側檔案樹，按 `Esc` 就切換成 TypeScript 原始碼畫面。另外提供跨站搜尋，把不同網站上的同一本書合併在一起。

> 介面是從零自繪的通用倉庫風格（自製圖示，不使用任何第三方標誌）。

## 功能

- **章節頁轉換**：正文排成 Markdown 文件，穿插程式碼、提示框、表格、終端機輸出、圖表等區塊（密度可調）；章節列表變成檔案樹，支援上下篇與檔案篩選。
- **瞬間換章**：czbooks 與 haodoo 會在背景預載前後章，`←` / `→`、上下篇、檔案樹換章都不重新載入頁面（瀏覽器上一頁 / 下一頁照常可用）。hetubook 的正文要等網站自己的腳本重排，維持整頁載入。
- **閱讀進度**：每本書記住讀到的章節與段落；重開該章回到原段落，開較早的章節會提示續讀，書頁標出上次開啟的檔案，`Ctrl+K` 在輸入前列出最近閱讀。存在 Tampermonkey 的儲存空間，所有支援網站共用。
- **原始碼檢視**：`Esc` 一鍵切換到一份完整的 TypeScript 原始碼畫面，不含任何小說文字。
- **分頁偽裝**：從頁面載入一開始就替換分頁標題與 favicon，原標題不會閃出來。
- **書頁 → repo 根目錄**：書頁變成檔案列表，`docs/` 資料夾裡每章一個檔案，另有一份假 README，About 欄顯示書名與作者；點檔案進入該章，`/` 篩選檔案。
- **其他頁面都蓋上**：搜尋結果、分類與首頁改顯示通用的 repo 列表，不露出原網站；可從這裡搜尋，或按 `Alt+Shift+B` 看原頁。
- **跨站搜尋**：`Ctrl+K` 同時搜尋所有支援的網站，同一本書合成一列並顯示來源數，點選直接進入第一章的轉換頁面。
- **行為一致**：轉換畫面顯示時，原網站自己的滾輪翻頁、鍵盤快捷鍵等行為會被攔下，各網站操作方式相同。

支援網站：czbooks.net、hetubook.com、haodoo.net（線上閱讀頁）。

## 安裝（Chrome + Tampermonkey）

1. 在 Chrome 線上應用程式商店安裝 **Tampermonkey**。
2. 開 `chrome://extensions`：
   - Chrome 138 以上：點 Tampermonkey 的「詳細資料」，開啟 **「允許使用者指令碼 (Allow User Scripts)」**。
   - 較舊版本：打開右上角 **開發人員模式**。
   - 沒做這步，腳本會裝好但完全不執行。
3. 取得腳本：到 [Releases](https://github.com/XING-76/novel-morph/releases/latest) 下載 `novel-morph.user.js`，或自行建置（需要 Node.js 22.24.0+、24.24.0+ 或 26.15.0+，即 2026-12 的資安修補版；Node.js 20 已停止維護）：

   每個 Release 有兩個檔，只要裝第一個：

   | 檔案                  | 內容                                                                                                          |
   | --------------------- | ------------------------------------------------------------------------------------------------------------- |
   | `novel-morph.user.js` | 完整腳本，安裝這個。                                                                                          |
   | `novel-morph.meta.js` | 只有 metadata header（名稱、版本、更新網址），Tampermonkey 用它檢查有沒有新版，不必下載整支腳本。不要安裝它。 |

   ```bash
   npm ci
   npm run build   # 產出 dist/novel-morph.user.js
   ```

   `src/` 是多個模組，不能直接安裝，請用 `dist/` 的建置結果。

4. 點瀏覽器右上角拼圖圖示 → Tampermonkey → **建立新腳本**（或 Dashboard 的 `+` 分頁）。
5. 刪掉編輯器裡的預設內容，貼上整份 `dist/novel-morph.user.js`，按 `Ctrl+S` 存檔。
6. 打開任一章節頁，例如 `https://czbooks.net/n/<book>/<chapter>?chapterNumber=N`。Tampermonkey 圖示出現數字 1 即代表已套用。
7. 第一次跨站搜尋時，Tampermonkey 會詢問是否允許連到其他網站（`GM_xmlhttpRequest` / `@connect`），選允許。

**更新**：腳本帶有 `@updateURL` / `@downloadURL`，Tampermonkey 會依自己的「檢查更新」週期（設定 → 腳本更新，預設每天一次，可改成每週或關閉）抓取 Release 上只含 header 的 `novel-morph.meta.js`，版本較新才下載完整腳本。也可以在 Dashboard 手動「檢查更新」。

## 快捷鍵

| 鍵            | 作用                                                            |
| ------------- | --------------------------------------------------------------- |
| `←` / `→`     | 上一章 / 下一章                                                 |
| `Esc`         | 切換 Preview（文章）/ Code（`lru.ts` 原始碼，不含任何小說文字） |
| `T`           | 亮 / 暗主題                                                     |
| `C`           | 混入區塊密度循環切換：關 / 低 / 中（預設）/ 高                  |
| `/`           | 聚焦左側「Go to file」篩選                                      |
| `Ctrl+K`      | 跨站搜尋書籍（支援網站的任何頁面都能用；Mac 為 `⌘K`）           |
| `Alt+Shift+B` | 切回原始網站（再按一次切回）                                    |

設定存在各網站的 localStorage（`ndb:settings`），預設暗色主題。

## 跨站搜尋

- 輸入書名或作者，同時查詢所有支援的網站。正規化（全半形、標點、空白）後書名相同且作者相同的視為同一本書，合成一列並標示「N 個來源」；只有書名相同、作者資料不完整的標「可能相同」。
- 篩選：全部 / 多來源 / 依網站。`↑ ↓` 選擇、`Enter` 開啟（優先目前所在網站）、`Ctrl+Enter` 新分頁。
- 點選結果會直接開到該書第一章的章節頁（一載入就是轉換後的畫面），找不到章節才退回書頁。
- haodoo 沒有站內搜尋，改抓分類頁建立書目索引（快取 24 小時）；搜尋結果快取 10 分鐘。

## 混入區塊

- 主題分「AI」與「一般軟體」兩類（RAG、Embedding、Agent、LoRA、KV Cache… / React、V8、Kubernetes…），依章節決定，標籤與插入的素材跟著主題走。
- 正文順序完全不變；連續對話偶爾轉成條列、偶爾放進引用框。
- 依密度每隔數段插入一個區塊：程式碼、提示框（Note / Tip / Warning…）、參數表、benchmark 表、終端機輸出、diff、待辦清單、流程圖、長條圖、可折疊 log，約一半帶 `###` 小標題。
- 文首有 badge 列，文末有參考資料。
- 同一章每次產生的結果固定（以書與章節為亂數種子）。

## 開發

```bash
npm ci
npm run verify   # oxlint → oxfmt --check → tsc (checkJs) → build
```

| Script                    | 說明                                                                                |
| ------------------------- | ----------------------------------------------------------------------------------- |
| `lint`                    | oxlint（warning 也視為失敗）                                                        |
| `format` / `format:check` | oxfmt                                                                               |
| `typecheck`               | `tsc` 以 JSDoc 型別檢查 `src/`（不輸出）                                            |
| `build`                   | rolldown 打包 `src/main.js` 成單檔，header 依 `package.json` 版本產生後輸出 `dist/` |
| `verify`                  | 依序執行以上四步                                                                    |
| `dev`                     | 監看變更自動重建，並打開手動測試入口頁（見下方）                                    |
| `changeset`               | 新增一筆給使用者看的變更說明（見下方「發版」）                                      |

手動測試：`npm run dev` 會監看變更自動重建，並打開 `http://localhost:5175` 測試入口頁，列出各支援網站的測試連結、dev 腳本是否在執行、最新建置時間。第一次依入口頁設定：到 `chrome://extensions` 開啟 Tampermonkey 的「允許存取檔案網址」、安裝 dev 載入器、測試期間停用正式版腳本。之後每次重建完重新整理分頁即可。

Git hooks（husky，`npm ci` 時自動安裝）：pre-commit 檢查 staged 檔的格式與 lint；commit-msg 檢查訊息格式（`<type>: <主旨>`，不加 scope 與 trailer，訊息一律英文）；pre-push 執行 `npm run verify`，與 CI 相同。

### 貢獻流程

1. 開 issue，標題 `<Type>: <英文主旨>`，Type 為 `Feature`、`Bug`、`Refactor`、`Perf`、`Chore`、`Docs` 之一。
2. 從 `main` 開分支 `<type>/<issue>-<slug>`，例如 `feature/12-reading-progress`（type 小寫、不用 `#`）。
3. PR 只放一顆 commit，subject 就是 PR 標題 `<Type>: [#<issue>] <英文主旨>`，body 最多三行 bullet（CI 的 PR 標題檢查會驗證格式）；要修改就 amend 後 force-push，不要疊 commit。
4. PR 內文分 Changes、Type、Related issue（`Closes #<issue>`）、How to test。
5. CI 綠燈後用 **Squash and merge** 合併，`main` 上的 commit 會是 `<Type>: [#<issue>] <主旨> (#<PR>)`。

### 發版

1. 要讓使用者知道的變更，在 PR 裡執行 `npx changeset`，選 patch / minor / major 並寫一兩句說明。
2. 合併到 `main` 後，Release workflow 會開「發布新版本」PR：把 changeset 寫進 `CHANGELOG.md` 並升 `package.json` 版本（build 時帶進 `@version`）。
3. 合併該 PR 後自動建立 GitHub Release（tag `vX.Y.Z`），附上 `novel-morph.user.js` 與 `novel-morph.meta.js`，已安裝的使用者會自動收到更新。

變更紀錄見 [CHANGELOG.md](CHANGELOG.md)。

### 專案結構

```
.github/workflows/
  ci.yml           push / PR 到 main 時檢查並建置
  release.yml      版本 PR 與 GitHub Release
.changeset/        待發版的變更說明
scripts/
  build.mjs        rolldown 打包，輸出 .user.js 與只含 header 的 .meta.js
  header.mjs       @match / @connect / @grant 等 metadata（新增網站要改這裡）
src/
  main.js          啟動：判斷網站與頁面種類、接管分頁、渲染
  nav.js           預載前後章、原地換章
  progress.js      閱讀進度與最近閱讀
  sites/           每個網站一個 adapter：判斷章節頁、解析正文 / 目錄、搜尋、找第一章
  skins/           每種外觀一個資料夾；repo/ ＝文件頁、書頁的 repo 根目錄、其他頁的覆蓋畫面、樣式與分頁標題
  render/          各外觀共用的 Markdown 混入區塊與程式碼上色
  search/          跨站搜尋、同書分組、搜尋浮層
  fake/            偽裝用的主題、程式碼、表格等素材
  shield.js        攔下原網站的捲動 / 滾輪 / 鍵盤 / 連結點擊事件
  tab-guard.js     分頁標題與 favicon 接管
  style.js         與外觀無關的樣式（隱藏原頁、搜尋浮層）
```

新增網站：在 `src/sites/` 加一個 adapter（介面見 `src/types.d.ts` 的 `SiteAdapter`），登記到 `src/sites/index.js`，並在 `scripts/header.mjs` 加上 `@match` / `@connect`。

### 網站選擇器（改版時檢查這裡）

| 網站     | 章節頁                           | 正文                                                       | 目錄                                | 搜尋                         |
| -------- | -------------------------------- | ---------------------------------------------------------- | ----------------------------------- | ---------------------------- |
| czbooks  | `/n/<book>/<ch>?chapterNumber=N` | `.chapter-detail .content`                                 | `/n/<book>` 的 `#chapter-list a`    | `/s/<keyword>`               |
| hetubook | `/book[2]/<id>/<ch>.html`        | `#content > div`（等站上腳本重排段落；略過隱藏浮水印元素） | `index.html` 的 `#dir dd a`         | `/search/?keyword=`          |
| haodoo   | `/?M=u&P=<code>:<N>&L=<module>`  | `#SourceText`（直排標點轉回橫排）                          | `:0` 頁的 `#SourceText`（一行一章） | 分類頁 `/?M=hd&P=<category>` |

## 免責聲明

novel-morph 只改變你自己瀏覽器中已開啟頁面的顯示方式，不下載、不儲存、也不散布任何內容，與所支援的網站沒有任何關係。使用時請自行遵守各網站的使用條款。

## License

MIT © XING，見 [LICENSE](LICENSE)。
