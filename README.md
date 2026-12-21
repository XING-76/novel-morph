# novel-morph

把小說章節頁轉換成程式碼倉庫風格文件頁的 userscript：每一章變成 `docs/part-NN-<topic>.md`，目錄變成左側檔案樹，按一下老闆鍵就切換成 TypeScript 原始碼畫面。另外提供跨站搜尋，把不同網站上的同一本書合併在一起。

> 介面是從零自繪的通用倉庫風格（自製圖示，不使用任何第三方標誌）。

## 功能

- **章節頁轉換**：正文排成 Markdown 文件，穿插程式碼、提示框、表格、終端機輸出、圖表等區塊（密度可調）；章節列表變成檔案樹，支援上下篇與檔案篩選。
- **老闆鍵**：`Esc` 切換到一份完整的 TypeScript 原始碼畫面，不含任何小說文字。
- **分頁偽裝**：從頁面載入一開始就替換分頁標題與 favicon，原標題不會閃出來。
- **跨站搜尋**：`Ctrl+K` 同時搜尋所有支援的網站，同一本書合成一列並顯示來源數，點選直接進入第一章的轉換頁面。
- **行為一致**：轉換畫面顯示時，原網站自己的滾輪翻頁、鍵盤快捷鍵等行為會被攔下，各網站操作方式相同。

支援網站：czbooks.net、hetubook.com、haodoo.net（線上閱讀頁）。

## 安裝（Chrome + Tampermonkey）

1. 在 Chrome 線上應用程式商店安裝 **Tampermonkey**。
2. 開 `chrome://extensions`：
   - Chrome 138 以上：點 Tampermonkey 的「詳細資料」，開啟 **「允許使用者指令碼 (Allow User Scripts)」**。
   - 較舊版本：打開右上角 **開發人員模式**。
   - 沒做這步，腳本會裝好但完全不執行。
3. 建置腳本（需要 Node.js 20 以上）：

   ```bash
   npm ci
   npm run build   # 產出 dist/novel-morph.user.js
   ```

   `src/` 是多個模組，不能直接安裝，請用 `dist/` 的建置結果。

4. 點瀏覽器右上角拼圖圖示 → Tampermonkey → **建立新腳本**（或 Dashboard 的 `+` 分頁）。
5. 刪掉編輯器裡的預設內容，貼上整份 `dist/novel-morph.user.js`，按 `Ctrl+S` 存檔。
6. 打開任一章節頁，例如 `https://czbooks.net/n/<book>/<chapter>?chapterNumber=N`。Tampermonkey 圖示出現數字 1 即代表已套用。
7. 第一次跨站搜尋時，Tampermonkey 會詢問是否允許連到其他網站（`GM_xmlhttpRequest` / `@connect`），選允許。

**更新**：Dashboard 點腳本名稱 → 全選貼上新版 → `Ctrl+S`。版本號（`@version`）較新時 Tampermonkey 才會視為更新。

## 快捷鍵

| 鍵            | 作用                                                                    |
| ------------- | ----------------------------------------------------------------------- |
| `←` / `→`     | 上一章 / 下一章                                                         |
| `Esc`         | 老闆鍵：切換 Preview（文章）/ Code（`lru.ts` 原始碼，不含任何小說文字） |
| `T`           | 亮 / 暗主題                                                             |
| `C`           | 混入區塊密度循環切換：關 / 低 / 中（預設）/ 高                          |
| `/`           | 聚焦左側「Go to file」篩選                                              |
| `Ctrl+K`      | 跨站搜尋書籍（支援網站的任何頁面都能用；Mac 為 `⌘K`）                   |
| `Alt+Shift+B` | 切回原始網站（再按一次切回）                                            |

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

### 專案結構

```
scripts/
  build.mjs        rolldown 打包 + 產生 userscript header
  header.mjs       @match / @connect / @grant 等 metadata（新增網站要改這裡）
src/
  main.js          啟動：判斷網站與章節頁、接管分頁、渲染
  sites/           每個網站一個 adapter：判斷章節頁、解析正文 / 目錄、搜尋、找第一章
  render/          文件頁、Markdown 混入區塊、程式碼上色
  search/          跨站搜尋、同書分組、搜尋浮層
  fake/            偽裝用的主題、程式碼、表格等素材
  shield.js        攔下原網站的捲動 / 滾輪 / 鍵盤事件
  tab-guard.js     分頁標題與 favicon 接管
  style.js         樣式
```

新增網站：在 `src/sites/` 加一個 adapter（介面見 `src/types.d.ts` 的 `SiteAdapter`），登記到 `src/sites/index.js`，並在 `scripts/header.mjs` 加上 `@match` / `@connect`。

### 網站選擇器（改版時檢查這裡）

| 網站     | 章節頁                           | 正文                                                       | 目錄                                | 搜尋                         |
| -------- | -------------------------------- | ---------------------------------------------------------- | ----------------------------------- | ---------------------------- |
| czbooks  | `/n/<book>/<ch>?chapterNumber=N` | `.chapter-detail .content`                                 | `/n/<book>` 的 `#chapter-list a`    | `/s/<keyword>`               |
| hetubook | `/book[2]/<id>/<ch>.html`        | `#content > div`（等站上腳本重排段落；略過隱藏浮水印元素） | `index.html` 的 `#dir dd a`         | `/search/?keyword=`          |
| haodoo   | `/?M=u&P=<code>:<N>&L=<module>`  | `#SourceText`（直排標點轉回橫排）                          | `:0` 頁的 `#SourceText`（一行一章） | 分類頁 `/?M=hd&P=<category>` |

## License

MIT © XING，見 [LICENSE](LICENSE)。
