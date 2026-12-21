// Bundle src/ into a single userscript (IIFE) with rolldown, prepend the header generated from package.json, write dist/
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { rolldown } from 'rolldown';
import { userscriptHeader } from './header.mjs';

const ENTRY = 'src/main.js';
const OUT = 'dist/novel-morph.user.js';
const META = 'dist/novel-morph.meta.js';

const pkg = JSON.parse(await readFile('package.json', 'utf8'));
if (!/^\d+\.\d+\.\d+$/.test(pkg.version)) throw new Error(`invalid package.json version: ${pkg.version}`);

const bundle = await rolldown({ input: ENTRY, platform: 'browser' });
const { output } = await bundle.generate({ format: 'iife', minify: false, intro: "'use strict';" });
await bundle.close();

const header = userscriptHeader(pkg.version);
const code = `${header}\n\n${output[0].code}`;
await mkdir('dist', { recursive: true });
// meta.js holds only the header, for @updateURL version checks
await Promise.all([writeFile(OUT, code), writeFile(META, `${header}\n`)]);
console.log(`built ${OUT} (v${pkg.version}, ${(code.length / 1024).toFixed(1)} KB)`);
