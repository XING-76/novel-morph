import { NS } from './core.js';

export function injectStyle() {
  const css = `
html.${NS}-on body > *:not(#${NS}-root):not(#${NS}-sq){display:none!important}
html.${NS}-on > *:not(head):not(body):not(#${NS}-sq){display:none!important}
html:not(.${NS}-on) #${NS}-root{display:none!important}
html.${NS}-on body{margin:0!important;padding:0!important;background:var(--bg)!important;overflow-x:hidden}
html.${NS}-on,#${NS}-sq{color-scheme:light;
--bg:#ffffff;--bg-subtle:#f6f8fa;--bg-muted:#eff2f5;--fg:#1f2328;--muted:#59636e;--line:#d1d9e0;--line-muted:#d1d9e0b3;
--accent:#0969da;--sel:#ddf4ff;--tab:#fd8c73;--btn:#f6f8fa;--btn-hover:#eff2f5;
--tk-k:#cf222e;--code-inline:#818b981f;--diff-add:#dafbe1;--diff-del:#ffebe9;--al-note:#0969da;--al-tip:#1a7f37;--al-imp:#8250df;--al-warn:#9a6700;--al-caution:#d1242f;--tk-s:#0a3069;--tk-c:#59636e;--tk-n:#0550ae;--tk-t:#953800}
html.${NS}-on[data-ndb-theme="dark"],html[data-ndb-theme="dark"] #${NS}-sq{color-scheme:dark;
--bg:#0d1117;--bg-subtle:#151b23;--bg-muted:#212830;--fg:#f0f6fc;--muted:#9198a1;--line:#3d444d;--line-muted:#3d444db3;
--accent:#4493f8;--sel:#388bfd1a;--tab:#f78166;--btn:#212830;--btn-hover:#262c36;
--tk-k:#ff7b72;--code-inline:#656c7633;--diff-add:#2ea04326;--diff-del:#f8514926;--al-note:#4493f8;--al-tip:#3fb950;--al-imp:#ab7df8;--al-warn:#d29922;--al-caution:#f85149;--tk-s:#a5d6ff;--tk-c:#9198a1;--tk-n:#79c0ff;--tk-t:#ffa657}
#${NS}-root{color:var(--fg);font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans TC","Microsoft JhengHei",Helvetica,Arial,sans-serif}
#${NS}-root a{color:var(--fg);text-decoration:none}
#${NS}-root a:hover{color:var(--accent);text-decoration:underline}
#${NS}-root button{font:inherit;color:inherit;cursor:pointer}
.${NS}-ico{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round;vertical-align:text-bottom;flex:none}
.${NS}-muted{color:var(--muted)}
.${NS}-strong{font-weight:600}
.${NS}-mono{font-family:ui-monospace,SFMono-Regular,"Cascadia Code",Consolas,monospace;font-size:12px}
.${NS}-grow{flex:1}
.${NS}-ellipsis{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

.${NS}-appbar{display:flex;align-items:center;gap:12px;padding:16px 16px 8px;background:var(--bg-subtle)}
.${NS}-iconbtn{display:inline-grid;place-items:center;width:32px;height:32px;border:1px solid var(--line);border-radius:6px;background:transparent;color:var(--muted)!important}
.${NS}-iconbtn.${NS}-sm{width:28px;height:28px;border-color:transparent}
.${NS}-mark{display:inline-grid;place-items:center;width:32px;height:32px;border-radius:50%;background:var(--fg);color:var(--bg)}
.${NS}-mark .${NS}-ico{stroke-width:1.8}
.${NS}-crumbs{font-size:14px;flex:1}
.${NS}-search{display:flex;align-items:center;gap:4px;width:280px;height:32px;padding:0 10px;border:1px solid var(--line);border-radius:6px;color:var(--muted)!important;background:var(--bg);font-size:14px!important;text-align:left}
.${NS}-search:hover{border-color:var(--muted)}
.${NS}-search .${NS}-ico{margin-right:6px}
.${NS}-search kbd{font:11px ui-monospace,Consolas,monospace;border:1px solid var(--line);border-radius:4px;padding:0 4px}
.${NS}-avatar{display:inline-grid;place-items:center;width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,#54aeff,#8250df);color:#fff;font-weight:600;font-size:13px;flex:none}
.${NS}-avatar-sm{width:20px;height:20px;font-size:10px}

.${NS}-tabs{display:flex;gap:8px;padding:0 16px;background:var(--bg-subtle);border-bottom:1px solid var(--line);overflow-x:auto;overflow-y:hidden}
.${NS}-tabs > span{display:flex;align-items:center;gap:6px;padding:8px 8px 10px;white-space:nowrap;color:var(--fg);border-bottom:2px solid transparent;margin-bottom:-1px}
.${NS}-tabs .${NS}-ico{color:var(--muted)}
.${NS}-tabs .${NS}-tab-on{font-weight:600;border-bottom-color:var(--tab)}
.${NS}-counter{display:inline-block;min-width:20px;padding:0 6px;border-radius:2em;background:var(--bg-muted);font-size:12px;font-weight:500;line-height:18px;text-align:center}

.${NS}-layout{display:grid;grid-template-columns:300px minmax(0,1fr);min-height:calc(100vh - 110px)}
.${NS}-side{position:sticky;top:0;align-self:start;height:100vh;overflow:auto;padding:16px 8px 16px 16px;border-right:1px solid var(--line);box-sizing:border-box}
.${NS}-side-head{display:flex;align-items:center;justify-content:space-between;margin:0 8px 12px 0;font-size:16px}
.${NS}-branch{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:600;padding:3px 10px;border:1px solid var(--line);border-radius:6px;background:var(--btn)}
.${NS}-input{width:calc(100% - 8px);box-sizing:border-box;height:32px;padding:0 10px;margin-bottom:12px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--fg);font:inherit;outline:none}
.${NS}-input:focus{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent)}
.${NS}-tree{list-style:none;margin:0;padding:0}
.${NS}-tree li > a,.${NS}-tree li > span,.${NS}-dir-open{display:flex;align-items:center;gap:4px;padding:5px 8px;border-radius:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--fg)!important;text-decoration:none!important}
.${NS}-tree li > a:hover,.${NS}-tree li > span:hover{background:var(--bg-muted)}
.${NS}-tree:not(.${NS}-tree-static) li > a{padding-left:44px}
.${NS}-tree .${NS}-ico,.${NS}-dir-open .${NS}-ico{color:var(--muted)}
.${NS}-file-indent{padding-left:28px!important}
.${NS}-tree .${NS}-cur > a{background:var(--sel);font-weight:600;position:relative}
.${NS}-tree .${NS}-cur > a::before{content:"";position:absolute;left:0;top:6px;bottom:6px;width:4px;border-radius:2px;background:var(--accent)}

.${NS}-main{padding:16px 24px 48px;min-width:0}
.${NS}-path{display:flex;align-items:center;gap:2px;font-size:16px;margin-bottom:16px}
.${NS}-path a{color:var(--accent)!important}
.${NS}-commit{display:flex;align-items:center;gap:8px;padding:12px 16px;border:1px solid var(--line);border-radius:6px;background:var(--bg-subtle);margin-bottom:16px}
.${NS}-history{display:inline-flex;align-items:center;gap:4px;font-weight:600;margin-left:8px}
.${NS}-box{border:1px solid var(--line);border-radius:6px;overflow:hidden}
.${NS}-box-head{display:flex;align-items:center;gap:12px;padding:8px 8px 8px 16px;background:var(--bg-subtle);border-bottom:1px solid var(--line)}
.${NS}-sm-text{font-size:12px}
.${NS}-seg{display:inline-flex;padding:2px;border-radius:6px;background:var(--bg-muted)}
.${NS}-seg button{border:0;background:transparent;padding:3px 12px;border-radius:5px;font-size:12px;font-weight:500}
.${NS}-seg .${NS}-seg-on{background:var(--bg);box-shadow:0 0 0 1px var(--line)}
.${NS}-btngroup{display:inline-flex}
.${NS}-btngroup button{display:inline-grid;place-items:center;height:28px;padding:0 10px;border:1px solid var(--line);background:var(--btn);font-size:12px;font-weight:500;margin-left:-1px}
.${NS}-btngroup button:first-child{border-radius:6px 0 0 6px}
.${NS}-btngroup button:last-child{border-radius:0 6px 6px 0}
.${NS}-btngroup button:hover{background:var(--btn-hover)}

.${NS}-md{max-width:880px;padding:32px;font-size:16px;line-height:1.75;word-wrap:break-word}
.${NS}-md > :first-child{margin-top:0}
.${NS}-md h1{font-size:2em;font-weight:600;line-height:1.25;margin:24px 0 16px;padding-bottom:.3em;border-bottom:1px solid var(--line-muted)}
.${NS}-md h2{font-size:1.5em;font-weight:600;line-height:1.25;margin:24px 0 16px;padding-bottom:.3em;border-bottom:1px solid var(--line-muted)}
.${NS}-md p{margin:0 0 16px}
.${NS}-md table{display:block;width:max-content;max-width:100%;overflow:auto;border-collapse:collapse;margin:0 0 16px;font-size:14px}
.${NS}-md th,.${NS}-md td{padding:6px 13px;border:1px solid var(--line)}
.${NS}-md th{font-weight:600}
.${NS}-md tr:nth-child(2n){background:var(--bg-subtle)}
.${NS}-pre{position:relative;margin:0 0 16px}
.${NS}-pre pre{margin:0;padding:16px;overflow:auto;border-radius:6px;background:var(--bg-subtle);font:13.6px/1.45 ui-monospace,SFMono-Regular,"Cascadia Code",Consolas,monospace}
.${NS}-copy{position:absolute;top:8px;right:8px;display:grid;place-items:center;width:28px;height:28px;border:1px solid var(--line);border-radius:6px;background:var(--btn);opacity:0;transition:opacity .15s}
.${NS}-pre:hover .${NS}-copy{opacity:1}

.${NS}-source{display:none;overflow:auto}
.${NS}-code-table{border-collapse:collapse;font:12px/20px ui-monospace,SFMono-Regular,"Cascadia Code",Consolas,monospace;width:100%}
.${NS}-ln{width:1%;min-width:50px;padding:0 10px 0 16px;text-align:right;color:var(--muted);user-select:none;white-space:nowrap}
.${NS}-lc{padding:0 16px 0 10px;white-space:pre}
.${NS}-code-table tr:first-child td{padding-top:8px}
.${NS}-code-table tr:hover .${NS}-ln{color:var(--fg)}
.${NS}-tk-k{color:var(--tk-k)}.${NS}-tk-s{color:var(--tk-s)}.${NS}-tk-c{color:var(--tk-c);font-style:italic}.${NS}-tk-n{color:var(--tk-n)}.${NS}-tk-t{color:var(--tk-t)}
html.${NS}-boss-on .${NS}-preview,html.${NS}-boss-on .${NS}-pager{display:none}
html.${NS}-boss-on .${NS}-source{display:block}

.${NS}-pager{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px}
.${NS}-pager a{display:flex;flex-direction:column;gap:2px;padding:12px 16px;border:1px solid var(--line);border-radius:6px;text-decoration:none!important}
.${NS}-pager a:hover{border-color:var(--accent)}
.${NS}-pager small{color:var(--muted)}
.${NS}-pager span{font-family:ui-monospace,Consolas,monospace;font-size:13px;color:var(--accent)}
.${NS}-next{text-align:right}
.${NS}-foot{margin-top:24px;font-size:12px;text-align:center}
.${NS}-cover{max-width:1012px;margin:0 auto;padding:24px 24px 48px;box-sizing:border-box}
.${NS}-cover-bar{display:flex;padding-bottom:16px;border-bottom:1px solid var(--line)}
.${NS}-cover-find{display:flex;align-items:center;gap:8px;width:100%;margin:0;color:var(--muted)!important;text-align:left;cursor:text!important}
.${NS}-repos{list-style:none;margin:0;padding:0}
.${NS}-repo{padding:24px 0;border-bottom:1px solid var(--line)}
.${NS}-repo-head{display:flex;align-items:center;gap:8px;font-size:20px}
.${NS}-repo p{margin:8px 0;font-size:14px}
.${NS}-pill{padding:0 7px;border:1px solid var(--line);border-radius:2em;font-size:12px;font-weight:500;line-height:18px;color:var(--muted)}
.${NS}-repo-tags{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
.${NS}-topic{padding:0 10px;border-radius:2em;background:var(--sel);color:var(--accent);font-size:12px;font-weight:500;line-height:22px}
.${NS}-repo-meta{display:flex;align-items:center;gap:4px 16px;font-size:12px}
.${NS}-lang-dot{display:inline-block;width:12px;height:12px;border-radius:50%;vertical-align:-1px}
.${NS}-rr{display:grid;grid-template-columns:minmax(0,1fr) 296px;gap:24px;max-width:1280px;margin:0 auto;padding:24px;box-sizing:border-box}
.${NS}-rr-title{display:flex;align-items:center;gap:8px;font-size:20px;margin-bottom:16px}
.${NS}-rr-bar{display:flex;align-items:center;gap:8px;margin-bottom:16px}
.${NS}-rr-filter{width:240px;margin:0}
.${NS}-btn-primary{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border-radius:6px;background:#1f883d;color:#fff;font-weight:600;font-size:14px}
.${NS}-files{border:1px solid var(--line);border-radius:6px;overflow:hidden;margin-bottom:24px}
.${NS}-files-head{display:flex;align-items:center;gap:8px;padding:12px 16px;background:var(--bg-subtle);border-bottom:1px solid var(--line)}
.${NS}-rows{list-style:none;margin:0;padding:0}
.${NS}-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr) 110px;gap:16px;align-items:center;padding:8px 16px;border-top:1px solid var(--line)}
.${NS}-rows > .${NS}-row:first-child{border-top:0}
.${NS}-row:hover{background:var(--bg-subtle)}
.${NS}-row-dir{cursor:pointer}
.${NS}-row-closed .${NS}-ico:first-child{transform:rotate(-90deg)}
.${NS}-row-name{display:flex;align-items:center;gap:8px;min-width:0;color:var(--fg)!important}
.${NS}-row-name > span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.${NS}-row-name .${NS}-ico{color:var(--muted)}
.${NS}-row-ago{text-align:right;font-size:12px}
.${NS}-row-wrap{display:block}
.${NS}-rows-nested .${NS}-row-name{padding-left:32px}
.${NS}-row-note{padding:8px 16px 8px 48px;border-top:1px solid var(--line)}
.${NS}-readme .${NS}-box-head{gap:8px}
.${NS}-about h2{font-size:16px;font-weight:600;margin:0 0 12px}
.${NS}-about p{margin:0 0 12px}
.${NS}-about-list{list-style:none;margin:12px 0 24px;padding:0}
.${NS}-about-list li{display:flex;align-items:center;gap:8px;margin:6px 0}
.${NS}-langbar{display:flex;height:8px;border-radius:4px;overflow:hidden;gap:2px}
@media (max-width:1012px){.${NS}-rr{grid-template-columns:minmax(0,1fr)}.${NS}-about{display:none}.${NS}-rr-filter{width:160px}}
.${NS}-md h3{font-size:1.25em;font-weight:600;line-height:1.25;margin:24px 0 16px}
.${NS}-md ul,.${NS}-md ol{margin:0 0 16px;padding-left:2em;list-style:disc}
.${NS}-md ol{list-style:decimal}
.${NS}-md li{display:list-item}
.${NS}-md li{margin:.25em 0}
.${NS}-md blockquote{margin:0 0 16px;padding:0 1em;color:var(--muted);border-left:.25em solid var(--line)}
.${NS}-md blockquote p{margin:0}
.${NS}-md :not(pre) > code{padding:.2em .4em;font:85% ui-monospace,SFMono-Regular,"Cascadia Code",Consolas,monospace;background:var(--code-inline);border-radius:6px}
.${NS}-alert{margin:0 0 16px;padding:8px 16px;border-left:.25em solid var(--al)}
.${NS}-alert p{margin:0}
.${NS}-alert .${NS}-alert-title{display:flex;align-items:center;gap:8px;margin-bottom:4px;color:var(--al);font-weight:500}
.${NS}-alert-note{--al:var(--al-note)}.${NS}-alert-tip{--al:var(--al-tip)}.${NS}-alert-important{--al:var(--al-imp)}.${NS}-alert-warning{--al:var(--al-warn)}.${NS}-alert-caution{--al:var(--al-caution)}
.${NS}-term,.${NS}-diff{margin:0 0 16px;padding:16px;overflow:auto;border-radius:6px;background:var(--bg-subtle);font:13.6px/1.45 ui-monospace,SFMono-Regular,"Cascadia Code",Consolas,monospace;color:var(--muted)}
.${NS}-line{display:block;min-height:1.45em;white-space:pre}
.${NS}-term-cmd{color:var(--fg);font-weight:600}
.${NS}-diff{color:var(--fg)}
.${NS}-diff-add,.${NS}-diff-del{margin:0 -16px;padding:0 16px}
.${NS}-diff-add{background:var(--diff-add)}
.${NS}-diff-del{background:var(--diff-del)}
.${NS}-md ul.${NS}-tasks{list-style:none;padding-left:4px}
.${NS}-tasks input{margin:0 .4em 0 0;vertical-align:middle}
.${NS}-flow{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 16px;padding:16px;border:1px solid var(--line);border-radius:6px;background:var(--bg-subtle)}
.${NS}-flow-node{padding:6px 12px;border:1px solid var(--accent);border-radius:6px;background:var(--bg);font:13px ui-monospace,Consolas,monospace}
.${NS}-flow-arrow{color:var(--muted)}
.${NS}-chart{margin:0 0 16px;padding:16px;border:1px solid var(--line);border-radius:6px}
.${NS}-chart figcaption{margin-bottom:8px;font-size:13px;color:var(--muted)}
.${NS}-bar{display:grid;grid-template-columns:150px 1fr 48px;align-items:center;gap:10px;margin:6px 0;font-size:13px}
.${NS}-bar-track{height:10px;border-radius:5px;background:var(--bg-muted);overflow:hidden}
.${NS}-bar-track span{display:block;height:100%;background:var(--accent)}
.${NS}-bar-val{text-align:right;font-family:ui-monospace,Consolas,monospace}
.${NS}-md details{margin:0 0 16px}
.${NS}-md details[open] > summary{list-style:disclosure-open}
.${NS}-md summary{display:list-item;list-style:disclosure-closed;cursor:pointer;color:var(--accent);margin-bottom:8px}
.${NS}-md .${NS}-badges{display:flex;flex-wrap:wrap;gap:6px}
.${NS}-badge{display:inline-flex;overflow:hidden;border-radius:3px;font:11px/20px Verdana,Geneva,sans-serif;color:#fff}
.${NS}-badge > span{padding:0 6px}
.${NS}-badge > span:first-child{background:#555}
.${NS}-badge-ok{background:#2da44e}.${NS}-badge-info{background:#0b7dbe}
.${NS}-link{color:var(--accent);cursor:pointer}
.${NS}-link:hover{text-decoration:underline}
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
@media (max-width:1012px){.${NS}-layout{grid-template-columns:minmax(0,1fr)}.${NS}-side{display:none}.${NS}-search{display:none}.${NS}-md{padding:16px}}
`;
  const style = document.createElement('style');
  style.id = `${NS}-style`;
  style.textContent = css;
  (document.head || document.documentElement).append(style);
}
