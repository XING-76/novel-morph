import { NS } from './ns.js';
import { safeJSON } from './util.js';

export { NS };
export const html = document.documentElement;
export const STORE_KEY = `${NS}:settings`;
/** @type {{enabled: boolean, theme: 'light' | 'dark', density: number, codeBlocks?: boolean}} */
export const settings = {
  enabled: true,
  theme: 'dark',
  density: 2, // 0 關 / 1 低 / 2 中 / 3 高
  ...safeJSON(localStorage.getItem(STORE_KEY)),
};
// 舊版設定 codeBlocks:false 對應到「關」
if (settings.codeBlocks === false && settings.density === 2) settings.density = 0;
delete settings.codeBlocks;
export const DENSITY_LABEL = ['關', '低', '中', '高'];
export const save = () => localStorage.setItem(STORE_KEY, JSON.stringify(settings));
