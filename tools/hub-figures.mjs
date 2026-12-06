// Stage 26: on-page rendering of the Knowledge Hub figures. All data, statistics and wording come from tools/figure-specs.mjs, the same source that produces
// the standalone SVG, PNG, CSV and JSON files and the figure registry, so the page and the downloads cannot disagree. Plain HTML and class-styled SVG
// (the site CSP forbids inline styles and scripts), complete without JavaScript. Every value is fictional or conceptual and each figure says so.
// Usage in a guide: {{hubfig:name#N|caption text}}. N is the figure number shown in the label, the caption is the figure marker text from the master document.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { SPECS, stats, chartGroup, exportHub, REFTXT } from "./figure-specs.mjs";
const PROV = JSON.parse(fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src/content/hub/assessment-providers.json"), "utf8"));
const LVN = ["", "Low", "Medium", "High"], f1 = (n) => n.toFixed(1), f2 = (n) => n.toFixed(2);
const svgDims = (k) => { const m = exportHub(k).match(/viewBox="0 0 (\d+) (\d+)"/); return [+m[1], +m[2]]; };
export function createHubFigures({ esc, downloads }) {
  const tbl = (head, rows, cap) => `<details class="data"><summary>Show the values as a table</summary><div class="table-wrap" tabindex="0" role="region" aria-label="${esc(cap)}"><table><caption class="visually-hidden">${esc(cap)}</caption><thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></details>`;
  const methodBox = (s) => `<details class="gf-meth"><summary>Method and limitations</summary><dl><dt>What kind of figure</dt><dd>${esc(s.classification)}</dd><dt>Scale</dt><dd>${esc(s.scale)}</dd><dt>How it was made</dt><dd>${esc(s.method)}</dd><dt>Limitations</dt><dd>${esc(s.limits)}</dd><dt>Scientific sources</dt><dd>${s.refs.length ? s.refs.map((r) => esc(REFTXT[r] || r)).join("; ") + ". Full references are in the reference list of this guide." : "None. This figure illustrates a concept and does not report research findings."}</dd><dt>Author and version</dt><dd>${esc(s.author)}, version ${esc(s.version)}, revised ${esc(s.revised)}.</dd></dl></details>`;
  const standalone = (key, s) => { const [w, h] = svgDims(key); return `<details class="gf-img"><summary>Standalone image</summary><a href="/downloads/${s.slug}.png"><img src="/downloads/${s.slug}.png" width="${w}" height="${h}" loading="lazy" decoding="async" alt="${esc(s.alt)}"></a><p class="small">The same figure as a self-contained image with its title, scale and disclaimer.</p></details>`; };
  const fig = (key, num, body, cap, extra = "") => { const s = SPECS[key];
    return `<figure class="fig gf gf-${s.kind}" id="${s.id}" aria-labelledby="${s.id}-k">
<p class="fig-kicker" id="${s.id}-k">${num ? `Figure ${num} · ` : ""}${esc(s.title)}</p>
<p class="gf-q">${esc(s.question)}</p>
${body}
<p class="gf-take"><span class="gf-take-l">Takeaway</span> ${esc(s.takeaway)}</p>
<figcaption>${esc(cap)} <span class="fig-note">${esc(s.limits)}</span></figcaption>${extra}${standalone(key, s)}${methodBox(s)}${downloads(key)}</figure>`; };
  const seriesTable = (s) => { const n = s.series[0].vals.length, st = s.series.map((r) => stats(r.vals));
    return tbl(["", ...s.series.map((r) => r.name)], [...Array.from({ length: n }, (_, i) => [`${s.series[0].axis || s.axis || "Activity"} ${i + 1}`, ...s.series.map((r) => String(r.vals[i]))]), ["Arithmetic mean", ...st.map((t) => f1(t.mean))], ["Range", ...st.map((t) => String(t.range))], ["Standard deviation (population)", ...st.map((t) => f2(t.sd))]], `${s.title}: the fictional ratings with their mean, range and standard deviation.`); };
  const chart = (series, o) => `<svg class="gf-chart" viewBox="0 0 ${o.w} ${o.h}" role="img" aria-label="${esc(o.label)}" focusable="false">${chartGroup(series, o)}</svg>`;
  const scaleP = `<p class="gf-scale gf-scale--s">Scale: 1 feels more demanding, 7 feels easier. The numbers under the lines identify the activities.</p>`;
  const NUM = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"];
  const pairCharts = (key) => (cap, num) => { const s = SPECS[key];
    const panels = s.series.map((r, i) => { const t = stats(r.vals), ax = r.axis || s.axis;
      return `<div class="gf-panel"><p class="gf-ph"><strong><span class="gf-sw gf-k${i}" aria-hidden="true"></span>${esc(r.name)}</strong><span class="gf-st">Mean ${f1(t.mean)} · range ${t.range} · standard deviation ${f2(t.sd)}</span></p>${chart([r], { w: 380, h: 280, ax, label: `${r.name}. ${NUM[r.vals.length]} fictional ratings from 1 to 7: ${r.vals.join(", ")}. Mean ${f1(t.mean)}, range ${t.range}.` })}</div>`; }).join("");
    return fig(key, num, `<div class="gf-two">${panels}</div>${scaleP}`, cap, seriesTable(s)); };
  const overlay = (key) => (cap, num) => { const s = SPECS[key];
    const keyl = s.series.map((r, i) => { const t = stats(r.vals); return `<li><span class="gf-sw gf-k${i}" aria-hidden="true"></span><span><strong>${esc(r.name)}</strong>: mean ${f1(t.mean)}, range ${t.range}, standard deviation ${f2(t.sd)}</span></li>`; }).join("");
    return fig(key, num, `<ul class="gf-key">${keyl}</ul>${chart(s.series, { w: 640, h: 310, ax: s.axis, label: s.alt })}${scaleP}`, cap, seriesTable(s)); };
  const seg = (n) => `<span class="gf-seg-w" aria-hidden="true">${[1, 2, 3].map((j) => `<i class="gf-seg${j <= n ? " on" : ""}"></i>`).join("")}</span>`;
  const ord = (key) => (cap, num) => { const s = SPECS[key], cell = (lv, d, who, row, i) => lv ? `<div class="gf-cell gf-c${i}"><span class="gf-who">${esc(who)}</span><span class="gf-seg-w" role="img" aria-label="${esc(who)}, ${esc(row)}: ${LVN[lv].toLowerCase()} in this fictional example">${[1, 2, 3].map((j) => `<i class="gf-seg${j <= lv ? " on" : ""}"></i>`).join("")}</span><span class="gf-lvt">${LVN[lv]}</span>${d === LVN[lv] ? "" : `<span class="gf-ct">${esc(d)}</span>`}</div>` : `<div class="gf-cell gf-same"><span class="gf-who">${esc(who)}</span><span class="gf-ct">${esc(d)}</span></div>`;
    const body = `<div class="gf-pair" role="group" aria-label="${esc(s.cols[0][0])} compared with ${esc(s.cols[1][0])}"><div class="gf-pair-h">${s.cols.map((c, i) => `<p class="gf-col gf-c${i}"><strong>${esc(c[0])}</strong><span>${esc(c[1])}</span></p>`).join("")}</div>${s.rows.map((r) => `<div class="gf-row"><p class="gf-rl">${esc(r[0])}</p>${cell(r[1], r[3], s.cols[0][0], r[0], 0)}${cell(r[2], r[4], s.cols[1][0], r[0], 1)}</div>`).join("")}</div><p class="gf-legend"><span class="gf-lg">${seg(1)} Low</span> <span class="gf-lg">${seg(2)} Medium</span> <span class="gf-lg">${seg(3)} High</span> Fictional qualitative levels, not measurements.</p>`;
    return fig(key, num, body, cap, tbl(["Indicator", s.cols[0][0], s.cols[1][0]], s.rows.map((r) => [r[0], r[1] && r[3] !== LVN[r[1]] ? `${LVN[r[1]]}: ${r[3]}` : r[3], r[2] && r[4] !== LVN[r[2]] ? `${LVN[r[2]]}: ${r[4]}` : r[4]]), `${s.title}: the fictional qualitative levels for each column.`)); };
  const lenses = (cap, num) => { const cells = [["Ease", "How naturally does it feel while doing it?"], ["Effort", "How much concentration, regulation or preparation does it need?"], ["Energy", "How does the person feel afterwards?"]];
    return fig("hub-lenses", num, `<div class="gf-lens" role="group" aria-label="Operating conditions surround ability and observed outcome, and the experience of ease, effort and energy"><p class="gf-lens-h">Operating conditions</p><div class="gf-lens-in"><div class="gf-lbox"><strong>Ability and observed outcome</strong><span>What can the person produce or achieve?</span></div><span class="gf-arrow" aria-hidden="true"></span><div class="gf-lexp"><p class="gf-lens-sub">How it is experienced</p><ul>${cells.map(([t, q]) => `<li><strong>${esc(t)}</strong><span>${esc(q)}</span></li>`).join("")}</ul></div></div><p class="gf-lens-f">Noise, interruptions, time pressure, autonomy, instructions, social expectations and available support.</p></div>`, cap); };
  const timeline = (cap, num) => { const s = SPECS["hub-timeline"];
    return fig("hub-timeline", num, `<ol class="gf-tl"><li class="gf-tl-open"><span class="gf-y">${esc(s.items[0][0])}</span><strong>${esc(s.items[0][1])}</strong><span>${esc(s.items[0][2])}</span></li>${s.items.slice(1).map(([y, w, t]) => `<li><span class="gf-y">${y}</span><strong>${esc(w)}</strong><span>${esc(t)}</span></li>`).join("")}</ol>`, cap); };
  const methods = (cap, num) => fig("hub-methods", num, `<ol class="gf-methods">${PROV.methods.map(([t, q], i) => `<li><span class="gf-ln" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span><strong>${esc(t)}</strong><span>${esc(q)}</span></li>`).join("")}</ol>`, cap);

  // ---------- GUIDE-02: comparison table with an optional finder. The table is complete without JavaScript; the controls are unhidden by script. ----------
  const providers = (cap) => {
    const P = PROV.providers, M = PROV.methods;
    const row = (p) => `<tr data-free="${p.free ? "1" : "0"}" data-methods="${p.methods.join(" ")}"><th scope="row">${p.url ? `<a class="ext" href="${esc(p.url)}" rel="noopener">${esc(p.name)}</a>` : esc(p.name)}</th><td>${esc(p.type)}</td><td>${esc(p.format)}</td><td>${esc(p.price)}${p.priceNote ? ' <a href="#price-note" aria-label="Price note">*</a>' : ""}</td><td>${esc(p.purpose)}</td><td>${esc(p.output)}</td></tr>`;
    return `<div class="gt-find" id="prov-find" hidden><p class="gt-h" id="prov-h">What would you like to understand?</p>
<div class="gt-ctl"><label for="prov-obj">Question</label><select id="prov-obj"><option value="">All questions</option>${M.map((m, i) => `<option value="${i + 1}">${esc(m[1])} (${esc(m[0])})</option>`).join("")}</select>
<label class="gt-chk"><input type="checkbox" id="prov-free"> Show free tools only</label></div>
<p class="gt-count" id="prov-count" role="status" aria-live="polite"></p><p class="gt-empty" id="prov-empty" hidden>No provider matches both choices. Clear one of them to see more.</p></div>
<div class="table-wrap wide" tabindex="0" role="region" aria-label="${esc(cap)}"><table id="prov-table"><caption class="visually-hidden">${esc(cap)}</caption><thead><tr>${["Tool", "Assessment type", "Format and duration", "Advertised price", "Main purpose", "Main output"].map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${P.map(row).join("")}</tbody></table></div>
<p class="small" id="price-note">* ${esc(P.find((p) => p.priceNote).priceNote)}</p>`;
  };


  return { providers, methods, outcomecost: ord("hub-outcomecost"), sameavg: pairCharts("hub-sameavg"), elevation: overlay("hub-elevation"), outcomes: ord("hub-outcomes"), conditions: ord("hub-conditions"), lenses, dispersion: pairCharts("hub-dispersion"), timeline };
}
