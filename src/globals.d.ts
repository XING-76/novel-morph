// Tampermonkey APIs (only the parts this script uses)
interface GMResponse {
  status: number;
  responseText: string;
}

declare function GM_xmlhttpRequest(details: {
  method: 'GET' | 'POST';
  url: string;
  timeout?: number;
  onload?: (res: GMResponse) => void;
  onerror?: () => void;
  ontimeout?: () => void;
}): void;

/** Storage shared by every site the script runs on (needs @grant GM_getValue / GM_setValue) */
declare function GM_getValue<T>(key: string, fallback: T): T;
declare function GM_setValue(key: string, value: unknown): void;
