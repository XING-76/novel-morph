// Tampermonkey 提供的 API（只宣告用到的部分）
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
