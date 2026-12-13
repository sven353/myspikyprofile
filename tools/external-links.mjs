// Stage 28: global external-link policy, applied to every generated page by the build (no client script needed).
// External = http(s) link whose host is not myspikyprofile.com. Neurodisruptors, Mulfinger and Kuma Partners are external.
// Adds target="_blank" and rel="noopener" (existing rel tokens are kept, nothing is added that is not needed), an accessible
// "opens in a new tab" note and, in running text only, the existing external-link icon. Internal links, anchors, mailto, tel,
// downloads (download attribute) and non-http actions are untouched. Plain crawlable <a href> elements remain.
const OWN = /(^|\.)myspikyprofile\.com$/i;
export const isExternal = (href) => { const m = /^https?:\/\/([^\/?#:]+)/i.exec(href || ""); return !!m && !OWN.test(m[1]); };
const NOTE = "opens in a new tab";
const CHROME = /(<(?:header|footer|nav|table)\b[\s\S]*?<\/(?:header|footer|nav|table)>)/gi;
const ICON = `<svg class="ext-ico" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M4 2h6v6M10 2 3 9" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`;
function fix(a, open, inner, icon, NOTE) {
  const href = (/\shref="([^"]*)"/.exec(open) || [])[1];
  if (!isExternal(href) || /\sdownload(\s|=|>)/.test(open)) return a;
  let o = open;
  if (!/\starget="/.test(o)) o = o.replace(/>$/, ' target="_blank">');
  const rel = /\srel="([^"]*)"/.exec(o);
  if (rel) { const t = new Set(rel[1].split(/\s+/).filter(Boolean)); t.add("noopener"); o = o.replace(rel[0], ` rel="${[...t].join(" ")}"`); } else o = o.replace(/>$/, ' rel="noopener">');
  let i = inner;
  const label = /\saria-label="([^"]*)"/.exec(o);
  if (label) { if (!/new tab/i.test(label[1])) o = o.replace(label[0], ` aria-label="${label[1]} (${NOTE})"`); }
  else if (/\(external site\)/.test(i)) i = i.replace("(external site)", `(external site, ${NOTE})`);
  else if (/\(continues on [^)]*\)/.test(i)) i = i.replace(/\(continues on ([^)]*)\)/, `(continues on $1, ${NOTE})`);
  else if (!/new tab/i.test(i)) i += `<span class="visually-hidden"> (${NOTE})</span>`;
  if (icon && !/ext-ico/.test(i) && !/<(img|svg)\b/.test(i) && !/class="[^"]*\bbtn\b/.test(o)) i = i.replace(/(<span class="visually-hidden")/, ICON + "$1");
  return o + i + "</a>";
}
export function externalLinks(html, note = NOTE) {
  return html.split(CHROME).map((seg, n) => { const icon = n % 2 === 0; // odd segments are header, footer, nav and tables
    return seg.replace(/(<a\b[^>]*>)([\s\S]*?)<\/a>/gi, (a, open, inner) => fix(a, open, inner, icon, note)); }).join("");
}
export function auditExternal(html) { const bad = []; for (const m of html.matchAll(/<a\b[^>]*>/gi)) { const o = m[0], href = (/\shref="([^"]*)"/.exec(o) || [])[1]; if (isExternal(href) && !/\sdownload(\s|=|>)/.test(o)) { if (!/\starget="_blank"/.test(o) || !/\srel="[^"]*\bnoopener\b/.test(o)) bad.push(href); } else if (href && !isExternal(href) && /\starget="_blank"/.test(o) && /^(\/|#)/.test(href)) bad.push("internal opens new tab: " + href); } return bad; }
