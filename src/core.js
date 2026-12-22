import { NS } from './ns.js';
import { safeJSON } from './util.js';

export { NS };
export const html = document.documentElement;
export const STORE_KEY = `${NS}:settings`;
/** @type {{enabled: boolean, theme: 'light' | 'dark', density: number, skin: string, codeBlocks?: boolean}} */
export const settings = {
  enabled: true,
  theme: 'dark',
  density: 2, // 0 off / 1 low / 2 medium / 3 high
  skin: 'repo',
  ...safeJSON(localStorage.getItem(STORE_KEY)),
};
// Legacy setting: codeBlocks:false maps to "off"
if (settings.codeBlocks === false && settings.density === 2) settings.density = 0;
delete settings.codeBlocks;
export const DENSITY_LABEL = ['off', 'low', 'medium', 'high'];
export const save = () => localStorage.setItem(STORE_KEY, JSON.stringify(settings));
