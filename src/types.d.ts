// 跨模組共用的型別（只用在 JSDoc 型別檢查）

export interface TocItem {
  title: string;
  url: string;
}

export interface ParsedChapter {
  lines: string[];
  prev: string | null;
  next: string | null;
}

export interface Chapter extends ParsedChapter {
  chapterNumber: number;
  indexUrl: string;
  /** 目前章節在目錄的位置；不知道時為 null（改用網址比對） */
  tocIndex: number | null;
}

export interface SearchHit {
  title: string;
  author: string;
  url: string;
}

export type GetText = (url: string) => Promise<string>;

/**
 * 每個站一個 adapter。除了 ready（要等站上 JS 處理完 DOM）之外都是純函式：
 * 只吃傳進來的 URL / Document / HTML 字串，不讀全域 location，方便之後換成別的執行環境。
 */
export interface SiteAdapter {
  id: string;
  label: string;
  origin: string;
  hosts: string[];
  /** true：解析章節前要先有目錄（上下章或章節號要靠目錄才知道） */
  needsToc: boolean;
  isChapter(url: URL): boolean;
  indexUrl(url: URL): string;
  /** 檔案樹用的章節號；URL 看不出來又沒有目錄時回傳 null */
  chapterNumber(url: URL, toc: TocItem[] | null): number | null;
  ready?(doc: Document): Promise<void>;
  parseChapter(doc: Document, url: URL, toc: TocItem[] | null): ParsedChapter | null;
  parseToc(html: string, indexUrl: string): TocItem[];
  search(query: string, get: GetText): Promise<SearchHit[]>;
  /** 搜尋結果的書頁 → 第一章章節頁網址（直接進偽裝頁用）；找不到回傳 null */
  firstChapter(bookUrl: string, get: GetText): Promise<string | null>;
}
