// Stage 24: conceptual figures for the two GUIDE-01 editions. Plain HTML and inline SVG, no scripts, so the figures are complete without JavaScript
// and their text stays real text at 320 px. Every value here is invented for illustration and every figure says so. No figure draws study data.
// The interactive linear and radar graphs and the same-average figure are not rebuilt here: they come from the existing figure library.
// Usage in a guide: {{hubfig:name|caption text}}. The caption is the figure marker text from the editorial master document.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const PROV = JSON.parse(fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src/content/hub/assessment-providers.json"), "utf8"));
export function createHubFigures({ esc }) {
  const fig = (id, kicker, body, caption, note, details = "") => `<figure class="fig gf gf-${id}" id="fig-${id}" aria-labelledby="fig-${id}-k">
<p class="fig-kicker" id="fig-${id}-k">${esc(kicker)}</p>
${body}
<figcaption>${esc(caption)} <span class="fig-note">${esc(note)}</span></figcaption>${details}</figure>`;
  const tbl = (head, rows, cap) => `<details class="data"><summary>Show the values as a table</summary><div class="table-wrap" tabindex="0" role="region" aria-label="${esc(cap)}"><table><caption class="visually-hidden">${esc(cap)}</caption><thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></details>`;

  // ---------- line chart without text inside the SVG, so nothing shrinks on a phone ----------
  const lineChart = (series, { title, desc, w = 560, h = 240, top = 1, bottom = 7 }) => {
    const px = 28, py = 18, x = (i, n) => px + (i * (w - 2 * px)) / (n - 1), y = (v) => py + ((bottom - v) * (h - 2 * py)) / (bottom - top);
    const grid = [1, 2, 3, 4, 5, 6, 7].map((v) => `<line class="gf-grid${v === 4 ? " gf-mid" : ""}" x1="${px}" x2="${w - px}" y1="${y(v)}" y2="${y(v)}"/>`).join("");
    const lines = series.map((s, k) => `<polyline class="gf-line gf-s${k}" points="${s.values.map((v, i) => `${x(i, s.values.length).toFixed(1)},${y(v).toFixed(1)}`).join(" ")}"/>${s.values.map((v, i) => `<circle class="gf-dot gf-s${k}" cx="${x(i, s.values.length).toFixed(1)}" cy="${y(v).toFixed(1)}" r="5.5"/>`).join("")}`).join("");
    return `<svg class="gf-chart" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="t${title.length}-${series.length} d${title.length}-${series.length}" focusable="false"><title id="t${title.length}-${series.length}">${esc(title)}</title><desc id="d${title.length}-${series.length}">${esc(desc)}</desc>${grid}${lines}</svg>`;
  };
  const scale = `<p class="gf-scale"><span>Feels more demanding</span><span aria-hidden="true">to</span><span>Feels easier</span></p>`;

  // ---------- same dispersion, different elevation ----------
  const A = [7, 4, 6, 3, 7, 4, 6, 3], B = A.map((v) => v - 2), mean = (a) => (a.reduce((p, c) => p + c, 0) / a.length).toFixed(1), range = (a) => Math.max(...a) - Math.min(...a);
  const elevation = (cap) => fig("same-shape-different-level",
    "Same unevenness. Different overall level.",
    `<ul class="gf-key"><li><span class="gf-sw gf-s0" aria-hidden="true"></span>Profile A: higher overall level, mean ${mean(A)}</li><li><span class="gf-sw gf-s1" aria-hidden="true"></span>Profile B: lower overall level, mean ${mean(B)}</li></ul>
${lineChart([{ values: A }, { values: B }], { title: "Two fictional profiles with the same shape at different overall levels", desc: `Eight fictional ratings from 1, feels more demanding, to 7, feels easier. Profile A: ${A.join(", ")}. Profile B sits two points lower at every activity: ${B.join(", ")}. Both have a range of ${range(A)}.` })}${scale}`,
    cap, "Invented ratings for illustration. Not scores, not clinical data and not a research result.",
    tbl(["Activity", "Profile A", "Profile B"], [...A.map((v, i) => [`Activity ${i + 1}`, String(v), String(B[i])]), ["Arithmetic mean", mean(A), mean(B)], ["Range", String(range(A)), String(range(B))]], "Eight fictional ratings for two profiles. Profile B is two points lower than Profile A at every activity, so the range is the same and the mean is different."));

  // ---------- paired qualitative meters ----------
  const meter = (label, level) => `<span class="gf-meter" role="img" aria-label="${esc(label)}: ${["", "very low", "low", "medium", "high", "very high"][level]} in this illustration"><i class="gf-w${level}"></i></span>`;
  const pair = (cols, rows, id) => `<div class="gf-pair" role="group" aria-label="${esc(cols[0].t)} compared with ${esc(cols[1].t)}">
<div class="gf-pair-h"><p class="gf-col"><strong>${esc(cols[0].t)}</strong><span>${esc(cols[0].s)}</span></p><p class="gf-col"><strong>${esc(cols[1].t)}</strong><span>${esc(cols[1].s)}</span></p></div>
${rows.map(([l, a, b, ta, tb]) => `<div class="gf-row"><p class="gf-rl">${esc(l)}</p><div class="gf-cell"><span class="gf-ct">${esc(ta)}</span>${a ? meter(`${cols[0].t}, ${l}`, a) : `<span class="gf-meter gf-meter--full" aria-hidden="true"><i></i></span>`}</div><div class="gf-cell"><span class="gf-ct">${esc(tb)}</span>${b ? meter(`${cols[1].t}, ${l}`, b) : `<span class="gf-meter gf-meter--full" aria-hidden="true"><i></i></span>`}</div></div>`).join("")}</div>`;

  const outcomes = (cap) => {
    const rows = [["Visible result", 0, 0, "Successful presentation", "Successful presentation"], ["Ease while doing it", 5, 2, "Feels natural", "Requires conscious monitoring"], ["Effort and preparation", 2, 5, "Relatively modest", "Considerable preparation and concentration"], ["Energy afterwards", 5, 2, "Energised", "Satisfied but exhausted"]];
    return fig("same-outcome-different-experience", "Same result. Different experience.", pair([{ t: "Individual A", s: "Familiar audience, flexible format" }, { t: "Individual B", s: "Unfamiliar audience, rigid format" }], rows),
      cap, "Fictional individuals. The bars are illustrative levels, not measurements, and they do not show what causes the difference.",
      tbl(["Lens", "Individual A", "Individual B"], rows.map((r) => [r[0], r[3], r[4]]), "Two fictional individuals deliver equally successful presentations and describe them differently."));
  };
  const conditions = (cap) => {
    const rows = [["Ease while doing it", 5, 2, "Absorbing", "Fragmented"], ["Effort", 2, 5, "Steady", "Heavy"], ["Energy afterwards", 4, 1, "Satisfied", "Depleted"]];
    return fig("same-person-different-conditions", "Same person. Same task. Different operating conditions.", pair([{ t: "Quiet room", s: "Uninterrupted time, clear objectives" }, { t: "Busy day", s: "Messages, unexpected meetings, changing instructions" }], rows),
      cap, "Fictional example of one person writing the same report. The bars are illustrative levels, not measurements.",
      tbl(["Lens", "Quiet room", "Busy day"], rows.map((r) => [r[0], r[3], r[4]]), "One fictional person writes the same report under two sets of operating conditions."));
  };

  // ---------- five lenses: four aspects of experience inside operating conditions ----------
  const lenses = (cap) => {
    const cells = [["Ability and observed outcome", "What can the person produce or achieve?"], ["Ease", "How naturally does it feel while doing it?"], ["Effort", "How much concentration, regulation or preparation does it need?"], ["Energy", "How does the person feel afterwards?"]];
    return fig("five-lens-framework", "Four aspects of experience, inside their operating conditions.",
      `<div class="gf-lens" role="group" aria-label="Operating conditions surround four aspects of experience"><p class="gf-lens-h">Operating conditions</p><ul class="gf-lens-g">${cells.map(([t, q], i) => `<li><span class="gf-ln" aria-hidden="true">${i + 1}</span><strong>${esc(t)}</strong><span>${esc(q)}</span></li>`).join("")}</ul><p class="gf-lens-f">Noise, interruptions, time pressure, autonomy, instructions, social expectations and available support.</p></div>`,
      cap, "A conceptual framework developed by the author for reflection. It has not been validated as a measure.");
  };

  // ---------- cross-domain dispersion versus temporal variability ----------
  const D = [7, 3, 6, 2, 5, 4], T = [5, 3, 6, 4, 2, 5];
  const dots = (vals, id) => lineChart([{ values: vals }], { title: id, desc: `Six fictional values: ${vals.join(", ")}.`, w: 300, h: 220 }).replace('<polyline class="gf-line gf-s0"', '<polyline class="gf-line gf-s0 gf-none"');
  const dispersion = (cap) => fig("dispersion-across-domains-and-time", "Two kinds of variability.",
    `<div class="gf-two"><div class="gf-panel"><p class="gf-ph"><strong>Across domains</strong><span>One occasion, six different domains</span></p>${dots(D, "Cross-domain dispersion: six domains on one occasion")}</div>
<div class="gf-panel"><p class="gf-ph"><strong>Across time</strong><span>One domain, six occasions</span></p>${lineChart([{ values: T }], { title: "Temporal variability: one domain on six occasions", desc: `Six fictional values over time: ${T.join(", ")}.`, w: 300, h: 220 })}</div></div>${scale}`,
    cap, "Fictional data. Each dot on the left is a different domain. Each dot on the right is a later occasion.",
    tbl(["Position", "Across domains", "Across time"], D.map((v, i) => [`${i + 1}`, String(v), String(T[i])]), "Six fictional values per panel, from 1, feels more demanding, to 7, feels easier."));

  // ---------- selected developments ----------
  const TL = [["2000", "Miyake and colleagues", "Executive functions are related yet separable."], ["2003", "Schretlen and colleagues", "Marked within-person differences occur in adults without significant health problems."], ["2007", "Dawson and colleagues", "Two different tests gave different impressions of the same autistic children."], ["2018", "McGill, Dombrowski and Canivez", "A review of continued concerns about cognitive profile analysis."], ["2020", "Doyle", "Uses the term Spiky Profile in a biopsychosocial account of neurodiversity."], ["2024", "Wilson", "A meta-analysis of Wechsler profiles in autism and ADHD."]];
  const timeline = (cap) => fig("selected-research-developments", "Selected developments, and what is still unresolved.",
    `<ol class="gf-tl"><li class="gf-tl-open"><span class="gf-y">Before 2020</span><strong>Origin of the term</strong><span>Not established. Doyle (2020) refers to earlier chapters by Grant (2009) and Doyle (2017), which have not been examined here.</span></li>${TL.map(([y, who, what]) => `<li><span class="gf-y">${y}</span><strong>${esc(who)}</strong><span>${esc(what)}</span></li>`).join("")}</ol>`,
    cap, "Publication years are those of the cited papers. The list is a selection, not a complete history, and does not show who first used the term.");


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

  // ---------- GUIDE-02: six complementary methods, equal visual weight, no ranking ----------
  const methods = (cap) => fig("six-complementary-methods", "Six methods, six different questions.",
    `<ol class="gf-methods">${PROV.methods.map(([t, q], i) => `<li><span class="gf-ln" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span><strong>${esc(t)}</strong><span>${esc(q)}</span></li>`).join("")}</ol>`,
    cap, "The numbers identify the methods. They are not ranks, and no method is universally preferable.");

  // ---------- GUIDE-02: same outcome, different cost, labelled bars ----------
  const costRows = [["Observed performance", 5, 5, "High", "High"], ["Subjective ease", 5, 1, "High", "Low"], ["Effort required", 1, 5, "Low", "High"], ["Energy afterwards", 5, 1, "High", "Low"]];
  const outcomecost = (cap) => fig("same-outcome-different-cost", "Same outcome. Different cost.",
    pair([{ t: "Colleague A", s: "Finds the activity easy" }, { t: "Colleague B", s: "Needs preparation and recovery" }], costRows),
    cap, "Fictional example. Bar lengths are illustrative, not measured data or assessment scores.",
    tbl(["Lens", "Colleague A", "Colleague B"], costRows.map((r) => [r[0], r[3], r[4]]), "Two fictional colleagues deliver equally excellent presentations with different internal experiences."));

  return { providers, methods, outcomecost, elevation, outcomes, conditions, lenses, dispersion, timeline };
}
