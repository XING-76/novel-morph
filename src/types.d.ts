// Types shared across modules (used by JSDoc type checking only)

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
  /** Position of the current chapter in the TOC; null when unknown (match by URL instead) */
  tocIndex: number | null;
}

export interface SearchHit {
  title: string;
  author: string;
  url: string;
}

export interface BookInfo {
  title: string;
  author: string;
}

export type GetText = (url: string) => Promise<string>;

/**
 * One adapter per site. Everything except ready (which waits for the site's own JS to finish with the DOM)
 * is a pure function of the URL / Document / HTML passed in and never reads the global location, so the
 * adapters can move to another runtime later.
 */
export interface SiteAdapter {
  id: string;
  label: string;
  origin: string;
  hosts: string[];
  /** true: the TOC is needed before parsing a chapter (prev / next or the chapter number depend on it) */
  needsToc: boolean;
  isChapter(url: URL): boolean;
  /** The book page that lists its chapters (its URL is the book's indexUrl) */
  isIndex(url: URL): boolean;
  indexUrl(url: URL): string;
  /** Chapter number for the file tree; null when neither the URL nor a TOC tells */
  chapterNumber(url: URL, toc: TocItem[] | null): number | null;
  ready?(doc: Document): Promise<void>;
  parseChapter(doc: Document, url: URL, toc: TocItem[] | null): ParsedChapter | null;
  parseToc(html: string, indexUrl: string): TocItem[];
  /** Title and author on the book page; siteTitle is the page's own <title>, already replaced in the document */
  parseBook(doc: Document, siteTitle: string): BookInfo | null;
  search(query: string, get: GetText): Promise<SearchHit[]>;
  /** Book page from a search result → URL of its first chapter (to open the morphed view directly); null if not found */
  firstChapter(bookUrl: string, get: GetText): Promise<string | null>;
}
