import { NS } from '../core.js';
import { el } from '../util.js';

/** @param {string} src */
export function sourceTable(src) {
  const rows = src
    .replace(/\n$/, '')
    .split('\n')
    .map((line, i) =>
      el('tr', {}, [el('td', { class: `${NS}-ln` }, String(i + 1)), el('td', { class: `${NS}-lc` }, highlight(line))]),
    );
  return el('table', { class: `${NS}-code-table` }, el('tbody', {}, rows));
}

// Minimal syntax highlighting: spans built from text nodes, never innerHTML
export const TOKEN_RE =
  /(\/\/.*$|\/\*[\s\S]*?\*\/|^\s*\*.*$|#.*$|--.*$)|('(?:\\.|[^'])*'|"(?:\\.|[^"])*"|`(?:\\.|[^`])*`)|\b(import|from|export|interface|class|extends|private|readonly|constructor|super|if|else|return|const|let|function|new|throw|while|for|of|break|this|type|typeof|async|await|func|select|case|fn|def|in|with|as|None|True|False|self|lambda|yield|not|and|or|is|true|false|null|SELECT|FROM|WHERE|ORDER|BY|DESC|LIMIT|EXPLAIN|ANALYZE)\b|\b(\d+(?:\.\d+)?)\b|\b([A-Z][A-Za-z0-9]+)\b/gm;
/** @param {string} code */
export function highlight(code) {
  const frag = document.createDocumentFragment();
  let last = 0;
  for (const m of code.matchAll(TOKEN_RE)) {
    const idx = m.index ?? 0;
    if (idx > last) frag.append(code.slice(last, idx));
    const kind = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'k' : m[4] ? 'n' : 't';
    frag.append(el('span', { class: `${NS}-tk-${kind}` }, m[0]));
    last = idx + m[0].length;
  }
  frag.append(code.slice(last));
  return frag;
}
