import { czbooks } from './czbooks.js';
import { haodoo } from './haodoo.js';
import { hetubook } from './hetubook.js';

/** @typedef {import('../types.js').SiteAdapter} SiteAdapter */

/** @type {SiteAdapter[]} */
export const SITES = [czbooks, hetubook, haodoo];

/** @param {URL} url @returns {SiteAdapter | null} */
export const siteOf = (url) => SITES.find((s) => s.hosts.includes(url.hostname)) || null;
