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
