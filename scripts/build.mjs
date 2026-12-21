// 用 rolldown 把 src/ 打包成單一 userscript（IIFE），header 依 package.json 版本產生後輸出到 dist/
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { rolldown } from 'rolldown';
import { userscriptHeader } from './header.mjs';

const ENTRY = 'src/main.js';
const OUT = 'dist/novel-morph.user.js';

const pkg = JSON.parse(await readFile('package.json', 'utf8'));
if (!/^\d+\.\d+\.\d+$/.test(pkg.version)) throw new Error(`invalid package.json version: ${pkg.version}`);

const bundle = await rolldown({ input: ENTRY, platform: 'browser' });
const { output } = await bundle.generate({ format: 'iife', minify: false, intro: "'use strict';" });
await bundle.close();

const code = `${userscriptHeader(pkg.version)}\n\n${output[0].code}`;
await mkdir('dist', { recursive: true });
await writeFile(OUT, code);
console.log(`built ${OUT} (v${pkg.version}, ${(code.length / 1024).toFixed(1)} KB)`);
