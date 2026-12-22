import { settings } from '../core.js';
import { repo } from './repo/index.js';

/** @typedef {import('../types.js').Skin} Skin */

/** @type {Record<string, Skin>} */
const SKINS = { [repo.id]: repo };

/** The skin chosen in settings; unknown ids fall back to the repository look */
export const currentSkin = () => SKINS[settings.skin] || repo;
