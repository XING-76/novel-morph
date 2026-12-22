import { NS } from './core.js';

// Rules that do not depend on the look: hide the original page while morphed, the resume prompt and the search overlay (shared by
// every look; it reads the colour variables each skin defines on html.${NS}-on and #${NS}-sq).
const BASE = `
html.${NS}-on body > *:not(#${NS}-root):not(#${NS}-sq){display:none!important}
html.${NS}-on > *:not(head):not(body):not(#${NS}-sq){display:none!important}
html:not(.${NS}-on) #${NS}-root{display:none!important}
#${NS}-root .${NS}-toast{position:fixed;right:24px;bottom:24px;z-index:10;display:flex;align-items:center;gap:6px;padding:10px 12px 10px 16px;border:1px solid var(--line);border-radius:8px;background:var(--bg-subtle);color:var(--fg);font-size:13px;box-shadow:0 8px 24px #0003}
#${NS}-root .${NS}-toast a{color:var(--accent)!important;font-weight:600}
#${NS}-root .${NS}-toast button{border:0;background:transparent;color:var(--muted);font-size:16px;line-height:1;padding:0 4px;cursor:pointer}
#${NS}-sq{position:fixed;inset:0;z-index:2147483647;color:var(--fg);font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans TC","Microsoft JhengHei",Helvetica,Arial,sans-serif;text-align:left}
#${NS}-sq[hidden]{display:none!important}
#${NS}-sq *{box-sizing:border-box}
#${NS}-sq a{color:var(--fg);text-decoration:none}
#${NS}-sq button{font:inherit;color:inherit;cursor:pointer}
#${NS}-sq .${NS}-ico{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round;vertical-align:text-bottom;flex:none}
#${NS}-sq .${NS}-muted{color:var(--muted)}
#${NS}-sq .${NS}-strong{font-weight:600}
#${NS}-sq .${NS}-grow{flex:1}
#${NS}-sq .${NS}-counter{display:inline-block;min-width:20px;margin-left:6px;padding:0 6px;border-radius:2em;background:var(--bg-muted);font-size:12px;font-weight:500;line-height:18px;text-align:center}
.${NS}-sq-backdrop{position:absolute;inset:0;background:#1f232866}
.${NS}-sq-panel{position:relative;display:flex;flex-direction:column;width:min(720px,calc(100vw - 32px));max-height:min(640px,calc(100vh - 96px));margin:64px auto 0;border:1px solid var(--line);border-radius:12px;background:var(--bg);box-shadow:0 8px 24px #1f23283d;overflow:hidden}
.${NS}-sq-bar{display:flex;align-items:center;gap:8px;padding:12px 16px;border-bottom:1px solid var(--line);color:var(--muted)}
.${NS}-sq-input{flex:1;min-width:0;height:28px;border:0!important;outline:none!important;background:transparent!important;color:var(--fg)!important;font-family:inherit!important;font-size:16px!important;line-height:28px!important;box-shadow:none!important;padding:0!important;margin:0!important}
.${NS}-sq-bar kbd,.${NS}-sq-foot kbd{font:11px ui-monospace,Consolas,monospace;border:1px solid var(--line);border-radius:4px;padding:0 4px}
.${NS}-sq-chips{display:flex;flex-wrap:wrap;gap:6px;padding:10px 16px 6px}
.${NS}-sq-chip{display:inline-flex;align-items:center;height:28px;padding:0 10px;border:1px solid var(--line);border-radius:2em;background:var(--btn);font-size:12px!important;font-weight:500}
.${NS}-sq-chip:hover{background:var(--btn-hover)}
.${NS}-sq-chip-on{border-color:var(--accent);background:var(--sel)!important;color:var(--accent)!important}
.${NS}-sq-status{display:flex;flex-wrap:wrap;gap:12px;padding:2px 16px 10px;font:12px ui-monospace,Consolas,monospace;color:var(--muted);border-bottom:1px solid var(--line)}
.${NS}-sq-st-ok{color:var(--al-tip)}.${NS}-sq-st-error{color:var(--al-caution)}
.${NS}-sq-list{flex:1;margin:0;padding:6px;list-style:none;overflow:auto}
.${NS}-sq-item{padding:8px 10px;border-radius:6px}
.${NS}-sq-item:hover{background:var(--bg-subtle)}
.${NS}-sq-sel{background:var(--sel)!important}
.${NS}-sq-row{display:flex;align-items:center;gap:6px;min-width:0}
.${NS}-sq-row > .${NS}-ico{color:var(--muted)}
.${NS}-sq-count{flex:none;padding:0 8px;border:1px solid var(--line);border-radius:2em;font-size:12px;line-height:20px;color:var(--muted)}
.${NS}-sq-count-multi{border-color:var(--al-tip);color:var(--al-tip);font-weight:600}
.${NS}-sq-warn{flex:none;font-size:12px;color:var(--al-warn)}
.${NS}-sq-sources{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 0 22px}
.${NS}-sq-src{display:inline-flex;align-items:center;gap:4px;padding:1px 8px;border:1px solid var(--line);border-radius:6px;font:12px/20px ui-monospace,Consolas,monospace;color:var(--accent)!important}
.${NS}-sq-src:hover{border-color:var(--accent);text-decoration:none!important}
.${NS}-sq-empty{padding:24px;text-align:center;color:var(--muted)}
.${NS}-sq-foot{padding:8px 16px;border-top:1px solid var(--line);font-size:12px;color:var(--muted);background:var(--bg-subtle)}
`;

/** @param {string} skinCss The active skin's stylesheet */
export function injectStyle(skinCss) {
  const style = document.createElement('style');
  style.id = `${NS}-style`;
  style.textContent = BASE + skinCss;
  (document.head || document.documentElement).append(style);
}
