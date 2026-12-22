// Development build for manual testing in Tampermonkey.
// - Rebuilds dist/dev/novel-morph.dev.js whenever src/ changes.
// - Writes a loader userscript (install once) whose @require points at that local file; with "Allow access to
//   file URLs" enabled for Tampermonkey, reloading a page runs the latest build.
// - Serves a launcher page on localhost with test links for every supported site and opens it in the browser.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { watch } from 'node:fs';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { rolldown } from 'rolldown';
import { userscriptHeader } from './header.mjs';

const ENTRY = 'src/main.js';
const DIR = 'dist/dev';
const BUNDLE = `${DIR}/novel-morph.dev.js`;
const LOADER = `${DIR}/novel-morph.dev.user.js`;
const PORT = 5175;
const ORIGIN = `http://localhost:${PORT}`;
const DEBOUNCE_MS = 150;

/** Test pages per site: [label, url]. Chapter pages check the docs view; the rest check the cover. */
const PAGES = [
  {
    site: 'czbooks',
    pages: [
      ['Home', 'https://czbooks.net/'],
      ['Book page', 'https://czbooks.net/n/ucp684'],
      ['Search results', 'https://czbooks.net/s/%E4%BF%AE%E4%BB%99'],
      ['Chapter', 'https://czbooks.net/n/ucp684/ucpgk8jk?chapterNumber=0'],
    ],
  },
  {
    site: 'hetubook',
    pages: [
      ['Home', 'https://hetubook.com/'],
      ['Book page', 'https://hetubook.com/book/5763/index.html'],
      ['Search results', 'https://hetubook.com/search/?keyword=%E4%BF%AE%E4%BB%99'],
      ['Chapter', 'https://hetubook.com/book/5763/4327466.html'],
    ],
  },
  {
    site: 'haodoo',
    pages: [
      ['Home', 'https://haodoo.net/'],
      ['Category', 'https://haodoo.net/?M=hd&P=wisdom'],
      ['Book info', 'https://haodoo.net/?M=book&P=17S4'],
      ['Table of contents (:0)', 'https://haodoo.net/?M=u&P=B17S4:0&L=book'],
      ['Chapter', 'https://haodoo.net/?M=u&P=B17S4:1&L=book'],
    ],
  },
];

const pkg = JSON.parse(await readFile('package.json', 'utf8'));
await mkdir(DIR, { recursive: true });
await writeFile(
  LOADER,
  `${userscriptHeader(`${pkg.version}-dev`, {
    require: pathToFileURL(resolve(BUNDLE)).href,
    match: [`${ORIGIN}/*`], // lets the launcher see whether the dev script is running
  })}\n`,
);

let builtAt = '';
let buildError = '';

async function build() {
  const t0 = Date.now();
  try {
    const bundle = await rolldown({ input: ENTRY, platform: 'browser' });
    const { output } = await bundle.generate({ format: 'iife', minify: false, intro: "'use strict';" });
    await bundle.close();
    const stamp = new Date().toLocaleTimeString('en-GB');
    // The log line tells the tester which build the page is running
    await writeFile(BUNDLE, `console.info('[ndb] dev build ${stamp}');\n${output[0].code}`);
    builtAt = stamp;
    buildError = '';
    console.log(`[${stamp}] built ${BUNDLE} in ${Date.now() - t0} ms`);
  } catch (err) {
    buildError = err instanceof Error ? err.message : String(err);
    console.error(`build failed: ${buildError}`);
  }
}

/** @param {string} s */
const esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

function launcher() {
  const sites = PAGES.map(
    ({ site, pages }) => `
    <section>
      <h2>${site}</h2>
      <ul>${pages
        .map(
          ([label, url]) =>
            `<li><a href="${esc(url)}" target="_blank" rel="noreferrer">${esc(label)}</a><code>${esc(url)}</code></li>`,
        )
        .join('')}
      </ul>
    </section>`,
  ).join('');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>novel-morph dev</title>
<style>
body{margin:0;font:14px/1.6 system-ui,"Segoe UI","Microsoft JhengHei",sans-serif;background:#0d1117;color:#e6edf3}
main{max-width:960px;margin:0 auto;padding:32px 24px}
h1{font-size:22px;margin:0 0 4px}h2{font-size:16px;margin:0 0 8px}
.bar{display:flex;flex-wrap:wrap;gap:12px;margin:16px 0 24px}
.chip{padding:4px 12px;border:1px solid #3d444d;border-radius:2em}
.ok{border-color:#3fb950;color:#3fb950}.bad{border-color:#f85149;color:#f85149}
details{margin:0 0 24px;padding:12px 16px;border:1px solid #3d444d;border-radius:8px}
summary{cursor:pointer;font-weight:600}
ol{margin:8px 0 0;padding-left:20px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px}
section{padding:16px;border:1px solid #3d444d;border-radius:8px;background:#151b23}
ul{list-style:none;margin:0;padding:0}li{margin:6px 0}
a{color:#4493f8;font-weight:600;text-decoration:none}a:hover{text-decoration:underline}
code{display:block;font-size:11px;color:#9198a1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.btn{display:inline-block;margin-top:8px;padding:6px 14px;border-radius:6px;background:#238636;color:#fff}
</style></head><body><main>
<h1>novel-morph dev</h1>
<div class="bar">
  <span class="chip" id="script">Checking dev script…</span>
  <span class="chip" id="build">Latest build: ${builtAt || '—'}</span>
</div>
<details id="setup"><summary>One-time setup</summary>
<ol>
  <li>Open <code style="display:inline">chrome://extensions</code> → Tampermonkey → Details → turn on <b>Allow access to file URLs</b>.</li>
  <li>Install the dev loader: <a class="btn" href="/novel-morph.dev.user.js">Install Novel Morph (dev)</a></li>
  <li>In the Tampermonkey dashboard, turn off the released <b>Novel Morph</b> while testing.</li>
  <li>Reload this page: the first chip turns green.</li>
</ol>
</details>
<div class="grid">${sites}</div>
<p style="color:#9198a1">Each link opens in a new tab. After a rebuild, reload the tab. The console shows <code style="display:inline">[ndb] dev build &lt;time&gt;</code> for the build in use.</p>
</main>
<script>
addEventListener('load', () => setTimeout(() => {
  const on = !!document.getElementById('ndb-style');
  const chip = document.getElementById('script');
  chip.textContent = on ? 'Dev script running' : 'Dev script not running: see setup';
  chip.className = 'chip ' + (on ? 'ok' : 'bad');
  document.getElementById('setup').open = !on;
}, 300));
setInterval(async () => {
  try {
    const s = await (await fetch('/status')).json();
    const chip = document.getElementById('build');
    chip.textContent = s.error ? 'Build failed: ' + s.error : 'Latest build: ' + s.builtAt;
    chip.className = 'chip ' + (s.error ? 'bad' : '');
  } catch {}
}, 2000);
</script>
</body></html>`;
}

await build();

createServer(async (req, res) => {
  const path = new URL(req.url || '/', ORIGIN).pathname;
  if (path === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(launcher());
  } else if (path === '/status') {
    res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ builtAt, error: buildError }));
  } else if (path === '/novel-morph.dev.user.js') {
    res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' }).end(await readFile(LOADER));
  } else {
    res.writeHead(404).end();
  }
}).listen(PORT, '127.0.0.1', () => {
  console.log(`Launcher: ${ORIGIN}  (test links for every site, install link, build status)\nWatching src/ …`);
  openBrowser(ORIGIN);
});

/** @param {string} url */
function openBrowser(url) {
  const [cmd, args] =
    process.platform === 'win32'
      ? ['cmd', ['/c', 'start', '', url]]
      : process.platform === 'darwin'
        ? ['open', [url]]
        : ['xdg-open', [url]];
  spawn(cmd, args, { stdio: 'ignore', detached: true }).unref();
}

/** @type {ReturnType<typeof setTimeout> | undefined} */
let timer;
watch('src', { recursive: true }, () => {
  clearTimeout(timer);
  timer = setTimeout(build, DEBOUNCE_MS);
});
