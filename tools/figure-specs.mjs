// Stage 26: conceptual figures for the Knowledge Hub guides. One authoritative spec per figure feeds the on-page figure, the standalone SVG (and from it
// the PNG), the CSV and the registry, so the page and the downloads can never disagree. Everything here is fictional or conceptual and says so.
// Plain HTML and inline SVG with class based styling (the site CSP forbids inline styles and scripts). Chart text sits in HTML or at 1:1 scale.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { logoGroup, SAME_A, SAME_B, ICONS } from "./graphics.mjs";
const PROV = JSON.parse(fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src/content/hub/assessment-providers.json"), "utf8"));
const FONT = "Inter, 'Helvetica Neue', Arial, sans-serif", INK = "#222625", OR = "#D45B2C", ORT = "#B04A21", PAPER = "#F7F5F0", MUTED = "#62645F";
export const x = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const wr = (t, n) => { const out = []; let l = ""; for (const w of String(t).split(/\s+/)) { if ((l + " " + w).trim().length > n && l) { out.push(l); l = w; } else l = (l + " " + w).trim(); } if (l) out.push(l); return out; };
const tsp = (t, n, X, lh) => wr(t, n).map((l, i) => `<tspan x="${X}" dy="${i ? lh : 0}">${x(l)}</tspan>`).join("");

// ---------- statistics, computed from the data and never typed ----------
export const stats = (v) => { const n = v.length, m = v.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / n); return { n, sum: v.reduce((a, b) => a + b, 0), mean: m, min: Math.min(...v), max: Math.max(...v), range: Math.max(...v) - Math.min(...v), sd }; };
const f1 = (n) => n.toFixed(1), f2 = (n) => n.toFixed(2);
const ELEV_A = [7, 4, 6, 3, 7, 4, 6, 3], ELEV_B = ELEV_A.map((v) => v - 2);
const DISP_D = [7, 3, 6, 2, 5, 4], DISP_T = [5, 3, 6, 4, 2, 5];
const LV = ["", "Low", "Medium", "High"];
const SD_NOTE = "Range is the highest rating minus the lowest. Standard deviation is the population standard deviation: the square root of the average squared distance of each rating from the mean, dividing by the number of ratings. A larger value means the ratings are more spread out. These are descriptions of fictional ratings, not tests of anything.";

// ---------- shared chart group: y axis 1 to 7 on the left, activity numbers below, mean lines labelled ----------
export function chartGroup(series, { w = 320, h = 270, means = true, dots = true, ax = "Activity", n = series[0].vals.length } = {}) {
  const L = 34, R = means ? 84 : 10, T = 12, B = 40, pw = w - L - R, ph = h - T - B, X = (i) => L + (n === 1 ? pw / 2 : (i * pw) / (n - 1)), Y = (v) => T + ((7 - v) * ph) / 6, o = [];
  for (let v = 1; v <= 7; v++) o.push(`<line class="gf-grid${v === 4 ? " gf-mid" : ""}" x1="${L}" x2="${w - R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="gf-tk" x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`);
  for (let i = 0; i < n; i++) o.push(`<text class="gf-tk" x="${X(i)}" y="${h - 20}" text-anchor="middle">${i + 1}</text>`);
  o.push(`<text class="gf-tk gf-tk--t" x="${L + pw / 2}" y="${h - 3}" text-anchor="middle">${x(ax)}</text>`);
  series.forEach((s, k) => {
    if (means) { const m = stats(s.vals).mean; o.push(`<line class="gf-avg gf-k${k}" x1="${L}" x2="${w - R}" y1="${Y(m)}" y2="${Y(m)}"/><text class="gf-ml gf-k${k}" x="${w - R + 12}" y="${(Y(m) + 5).toFixed(1)}">Mean ${f1(m)}</text>`); }
    o.push(`<polyline class="gf-line gf-k${k}" points="${s.vals.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(" ")}"/>`);
    if (dots) o.push(s.vals.map((v, i) => k ? `<rect class="gf-mk gf-k${k}" x="${(X(i) - 5).toFixed(1)}" y="${(Y(v) - 5).toFixed(1)}" width="10" height="10"/>` : `<circle class="gf-mk gf-k${k}" cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="5.5"/>`).join(""));
  });
  return o.join("");
}
const chartSvg = (series, o, title, desc) => `<svg class="gf-chart" viewBox="0 0 ${o.w || 320} ${o.h || 270}" role="img" aria-label="${x(title)}. ${x(desc)}" focusable="false">${chartGroup(series, o)}</svg>`;
const statLine = (s) => `Range ${s.range}, standard deviation ${f2(s.sd)}`;

// ---------- the figure specs: the single source of truth ----------
const BASE = { author: "Sven Mulfinger", published: "2026-12-06", revised: "2026-12-06", version: "1.0", licence: "All rights reserved. Reuse with attribution requires the owner's written approval (owner to confirm the licence).", resourceStatus: "embedded in article, no standalone page" };
const PAT = (v) => v.join(", ");
export const SPECS = {
  "hub-sameavg": { ...BASE, id: "fig-same-mean-different-dispersion", slug: "spiky-profile-same-mean-different-dispersion", kind: "pair-charts", classification: "mathematical demonstration with fictional ratings",
    title: "Same arithmetic mean, different patterns", question: "Can two profiles have the same average and still look completely different?",
    takeaway: "The mean is the same for both patterns. The shape and the spread are not.", source: "/guides/complete-guide-to-spiky-profiles/", pages: ["/guides/spiky-profile-scientific-evidence/"],
    scale: "Fictional ratings from 1, feels more demanding, to 7, feels easier", method: SD_NOTE,
    alt: `Two line charts of eight fictional ratings from 1 to 7. Pattern A: ${PAT(SAME_A)}. Pattern B: ${PAT(SAME_B)}. Both have an arithmetic mean of 4.0. Pattern A has a range of ${stats(SAME_A).range}, Pattern B a range of ${stats(SAME_B).range}.`,
    limits: "Invented ratings. They are not intelligence scores, clinical data or research results.", refs: [], series: [{ name: "Pattern A, even", vals: SAME_A }, { name: "Pattern B, spiky", vals: SAME_B }], axis: "Activity" },
  "hub-elevation": { ...BASE, id: "fig-same-shape-different-level", slug: "spiky-profile-same-unevenness-different-overall-level", kind: "overlay-chart", classification: "mathematical demonstration with fictional ratings",
    title: "Same unevenness, different overall level", question: "Is a person's overall level the same thing as how uneven their profile is?",
    takeaway: "Profile B sits two points below Profile A at every activity, so its mean is lower but its variation is identical.", source: "/guides/complete-guide-to-spiky-profiles/", pages: ["/guides/spiky-profile-scientific-evidence/"],
    scale: "Fictional ratings from 1, feels more demanding, to 7, feels easier", method: SD_NOTE + " Profile B is Profile A minus 2 at every activity, so their range and standard deviation are equal by construction.",
    alt: `A line chart of eight fictional ratings from 1 to 7 for two profiles. Profile A: ${PAT(ELEV_A)}, mean ${f1(stats(ELEV_A).mean)}. Profile B is two points lower at every activity: ${PAT(ELEV_B)}, mean ${f1(stats(ELEV_B).mean)}. Both have a range of ${stats(ELEV_A).range}.`,
    limits: "Invented ratings. Overall level and variability are described separately here and are not claimed to be independent in people.", refs: [], series: [{ name: "Profile A, higher overall level", vals: ELEV_A }, { name: "Profile B, lower overall level", vals: ELEV_B }], axis: "Activity" },
  "hub-dispersion": { ...BASE, id: "fig-dispersion-across-domains-and-time", slug: "cross-domain-dispersion-versus-temporal-variability", kind: "pair-charts", classification: "conceptual illustration with fictional values",
    title: "Two kinds of variability", question: "What is the difference between variation across domains and variation across time?",
    takeaway: "On the left each point is a different domain on one occasion. On the right each point is the same domain on a later occasion.", source: "/guides/spiky-profile-scientific-evidence/", pages: [],
    scale: "Fictional values from 1, feels more demanding, to 7, feels easier", method: SD_NOTE,
    alt: `Two line charts of six fictional values from 1 to 7. Across domains on one occasion: ${PAT(DISP_D)}. One domain across six occasions: ${PAT(DISP_T)}.`,
    limits: "Invented values. The figure does not show how large either kind of variability is in people.", refs: ["SCHRETLEN-2003"], series: [{ name: "Across domains, one occasion", vals: DISP_D, axis: "Domain" }, { name: "One domain, six occasions", vals: DISP_T, axis: "Occasion" }] },
  "hub-outcomes": { ...BASE, id: "fig-same-outcome-different-experience", slug: "same-outcome-different-subjective-experience-presentation", kind: "ordinal", classification: "fictional example with qualitative levels",
    title: "Same result, different experience", question: "Can two equally successful results feel very different from the inside?",
    takeaway: "The outcome is the same. Ease, effort and energy afterwards differ.", source: "/guides/complete-guide-to-spiky-profiles/", pages: ["/guides/spiky-profile-scientific-evidence/"],
    scale: "Fictional qualitative levels: Low, Medium, High. Not measurements", method: "Levels are chosen to illustrate the example. No scale was administered and no numbers were collected.",
    cols: [["Individual A", "Familiar audience, flexible format"], ["Individual B", "Unfamiliar audience, rigid format"]],
    rows: [["Visible result", null, null, "Successful presentation", "Successful presentation"], ["Ease while doing it", 3, 1, "Feels natural", "Requires conscious monitoring"], ["Effort and preparation", 1, 3, "Relatively modest", "Considerable preparation and concentration"], ["Energy afterwards", 3, 1, "Energised", "Satisfied but exhausted"]],
    alt: "Two fictional people deliver equally successful presentations. Individual A finds it easy, needs little effort and is energised afterwards. Individual B needs conscious monitoring and considerable preparation and is exhausted afterwards.", limits: "Fictional individuals. The figure does not show what causes the difference.", refs: [] },
  "hub-conditions": { ...BASE, id: "fig-same-person-different-conditions", slug: "same-person-same-task-different-operating-conditions", kind: "ordinal", classification: "fictional example with qualitative levels",
    title: "Same person, same task, different operating conditions", question: "Can the same person experience the same task very differently when the conditions change?",
    takeaway: "The task is the same. The conditions change how easy, effortful and tiring it feels.", source: "/guides/complete-guide-to-spiky-profiles/", pages: ["/guides/spiky-profile-scientific-evidence/"],
    scale: "Fictional qualitative levels: Low, Medium, High. Not measurements", method: "Levels illustrate the example. No scale was administered.",
    cols: [["Quiet room", "Clear objectives, uninterrupted time"], ["Busy day", "Interruptions, changing instructions"]],
    rows: [["Ease while doing it", 3, 1, "Absorbing", "Fragmented"], ["Effort", 1, 3, "Steady", "Heavy"], ["Energy afterwards", 3, 1, "Satisfied", "Depleted"]],
    alt: "One fictional person writes the same report in two conditions. In a quiet room it feels easy, takes little effort and leaves them satisfied. On a busy day it feels fragmented, takes heavy effort and leaves them depleted.", limits: "A fictional example of one person. It is not a finding about how conditions affect people in general.", refs: [] },
  "hub-lenses": { ...BASE, id: "fig-five-lens-framework", slug: "five-lens-framework-cognitive-experience-operating-conditions", kind: "lens", classification: "author-developed conceptual framework, not validated",
    title: "Five lenses of cognitive experience", question: "What can we ask about an activity beyond whether the person can do it?",
    takeaway: "Ability and outcome are one question. Ease, effort and energy describe how it is experienced. Operating conditions surround all four.", source: "/guides/complete-guide-to-spiky-profiles/", pages: ["/guides/spiky-profile-scientific-evidence/"],
    scale: "No scale. A diagram of concepts", method: "A synthesis for reflection and hypothesis generation developed by the author. It has not been psychometrically validated and is not a measurement model.",
    alt: "A diagram. A frame labelled operating conditions surrounds four aspects of experience: ability and observed outcome, then ease, effort and energy.", limits: "Author-developed framework. Not validated as a measure and not an established psychometric model.", refs: [] },
  "hub-timeline": { ...BASE, id: "fig-selected-research-developments", slug: "selected-research-developments-cognitive-profiles", kind: "timeline", classification: "bibliographic summary, selection not a complete history",
    title: "Selected research developments", question: "Which published work sits behind the idea of uneven cognitive profiles, and what is still unresolved?",
    takeaway: "Several lines of research describe uneven profiles. Who first used the term Spiky Profile is not established here.", source: "/guides/spiky-profile-scientific-evidence/", pages: [],
    scale: "Publication years of the cited papers", method: "Years are those of the papers in the reference list. Nothing here is dated from memory.",
    items: [["Before 2020", "Origin of the term", "Not established. Doyle (2020) refers to earlier chapters by Grant (2009) and Doyle (2017), which have not been examined here."], ["2000", "Miyake and colleagues", "Executive functions are related yet separable."], ["2003", "Schretlen and colleagues", "Marked within-person differences occur in adults without significant health problems."], ["2007", "Dawson and colleagues", "Two different tests gave different impressions of the same autistic children."], ["2018", "McGill, Dombrowski and Canivez", "A review of continued concerns about cognitive profile analysis."], ["2020", "Doyle", "Uses the term Spiky Profile in a biopsychosocial account of neurodiversity."], ["2024", "Wilson", "A meta-analysis of Wechsler profiles in autism and ADHD."]],
    alt: "A timeline of selected research from 2000 to 2024 with an open entry before 2020 stating that the origin of the term Spiky Profile is not established.", limits: "A selection. It does not show who first used the term and is not a complete history.", refs: ["MIYAKE-2000", "SCHRETLEN-2003", "DAWSON-2007", "MCGILL-2018", "DOYLE-2020", "WILSON-2024"] },
  "hub-methods": { ...BASE, id: "fig-six-complementary-methods", slug: "spiky-profile-six-assessment-methods", kind: "methods", classification: "conceptual overview",
    title: "Six methods. Six different questions.", question: "Which question does each way of exploring a cognitive profile answer?",
    takeaway: "Complementary approaches, not a ranking.", source: "/guides/spiky-profile-tests-compared/", pages: [],
    scale: "No scale and no order of merit. The six methods carry equal weight", method: "A conceptual overview written for this guide. The icons are decorative.",
    icons: ["wave", "peaks", "focus", "sliders", "rings", "clinical"],
    alt: "Six equal tiles, each with a simple icon: self-reflection, strengths profiling, trait screening, digital cognitive tasks, cognitive assessment and diagnostic assessment, each with the question it answers. The caption says these are complementary approaches, not a ranking.", limits: "A simplification. Real services can combine methods.", refs: [] },
  "hub-outcomecost": { ...BASE, id: "fig-same-outcome-different-cost", slug: "spiky-profile-performance-effort-energy-comparison", kind: "ordinal", classification: "fictional example with qualitative levels",
    title: "Same outcome. Different cost.", question: "Does an excellent result tell us what it cost the person?",
    takeaway: "Being good at something does not mean it comes easily.", source: "/guides/spiky-profile-tests-compared/", pages: [],
    scale: "Fictional qualitative levels: Low, Medium, High. Not measurements. Higher effort is neither better nor worse, it describes the cost", method: "Levels illustrate the example. No scale was administered. Observed performance is shown in grey because it is the same for both colleagues. The other three rows describe subjective experience.",
    cols: [["Colleague A", "Finds the activity easy"], ["Colleague B", "Needs preparation and recovery"]],
    rows: [["Observed performance", 3, 3, "High", "High", "What was observed"], ["Subjective ease", 3, 1, "High", "Low", "How it was experienced"], ["Effort required", 1, 3, "Low", "High", "How it was experienced"], ["Energy afterwards", 3, 1, "High", "Low", "How it was experienced"]],
    alt: "Fictional example in segmented levels. Two colleagues both deliver an excellent presentation, observed performance high for both. Subjective experience differs. Colleague A finds it easy, needs little effort and has high energy afterwards. Colleague B finds it harder, needs high effort and has low energy afterwards.", limits: "Fictional, qualitative example. Levels are illustrative, not measured data or assessment scores.", refs: [] },
};
export const REFTXT = { "SCHRETLEN-2003": "Schretlen et al. (2003)", "MIYAKE-2000": "Miyake et al. (2000)", "DAWSON-2007": "Dawson et al. (2007)", "MCGILL-2018": "McGill et al. (2018)", "DOYLE-2020": "Doyle (2020)", "WILSON-2024": "Wilson (2024)" };
export const citeText = (k) => { const s = SPECS[k]; return `Mulfinger, S. (2026). ${s.title}. [Figure, fictional or conceptual illustration, version ${s.version}, revised ${s.revised}]. My Spiky Profile. https://myspikyprofile.com${s.source}#${s.id}`; };

// ---------- data exports ----------
export const hubCsv = (k) => { const s = SPECS[k], q = (v) => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v;
  if (s.series) return ["series,position,rating", ...s.series.flatMap((r) => r.vals.map((v, i) => [q(r.name), i + 1, v].join(",")))].join("\n") + "\n" + ["", "series,mean,minimum,maximum,range,population_sd", ...s.series.map((r) => { const t = stats(r.vals); return [q(r.name), f2(t.mean), t.min, t.max, t.range, f2(t.sd)].join(","); })].join("\n") + "\n";
  if (s.rows) return ["indicator,column,qualitative_level,description", ...s.rows.flatMap((r) => [[r[0], s.cols[0][0], r[1] ? LV[r[1]] : "not graded", r[3]], [r[0], s.cols[1][0], r[2] ? LV[r[2]] : "not graded", r[4]]].map((a) => a.map(q).join(",")))].join("\n") + "\n";
  if (s.items) return ["year,source,statement", ...s.items.map((r) => r.map(q).join(","))].join("\n") + "\n";
  if (k === "hub-methods") return ["method,question", ...PROV.methods.map((m) => [q(m[0]), q(m[1])].join(","))].join("\n") + "\n";
  return null; };
export const hasCsv = (k) => hubCsv(k) !== null;

// ---------- standalone SVG: complete outside the site (title, question, scale, legend, takeaway, disclaimer, attribution) ----------
const SSTYLE = `text{font-family:${FONT};fill:${INK}}.t{font-size:36px;font-weight:700}.q{font-size:20px;fill:${MUTED}}.b{font-weight:700}.m{fill:${MUTED}}.gf-grid{stroke:#D9D5CB;stroke-width:1}.gf-mid{stroke:#A9A498;stroke-width:1.5}.gf-tk{font-size:14px;fill:${MUTED}}.gf-tk--t{font-size:14px;font-weight:600;fill:${INK}}.gf-line{fill:none;stroke-width:3}.gf-avg{stroke-width:2;stroke-dasharray:2 6;stroke-linecap:round}.gf-ml{font-size:14px;font-weight:700;stroke:none}.gf-k0{stroke:${INK};fill:${INK}}.gf-k1{stroke:${ORT};fill:${ORT}}.gf-line.gf-k1{stroke-dasharray:9 5}.gf-line.gf-k0{fill:none}.gf-avg.gf-k0,.gf-avg.gf-k1{fill:none}.gf-ml.gf-k0{fill:${INK};stroke:none}.gf-ml.gf-k1{fill:${ORT};stroke:none}.box{fill:#fff;stroke:#CFCABD;stroke-width:1.5}.on{fill:${INK}}.off{fill:none;stroke:${INK};stroke-width:1.5}.on1{fill:${ORT}}.onn{fill:#8A8C86}.offn{fill:none;stroke:#8A8C86;stroke-width:1.5}.off1{fill:none;stroke:${ORT};stroke-width:1.5}.or{fill:${ORT};font-weight:700}.rule{stroke:#D9D5CB;stroke-width:1}.frame{fill:#FBF9F4;stroke:${ORT};stroke-width:2;stroke-dasharray:8 6}`;
const T = (X, Y, txt, o = {}) => `<text x="${X}" y="${Y}"${o.c ? ` class="${o.c}"` : ""}${o.s ? ` font-size="${o.s}"` : ""}${o.a ? ` text-anchor="${o.a}"` : ""}>${o.n ? tsp(txt, o.n, X, o.lh || 22) : x(txt)}</text>`;
const iconInner = (n) => ICONS[n].replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "").replace(/currentColor/g, INK).replace(/var\(--paper\)/g, PAPER);
const nl = (t, n) => wr(t, n).length;
function sContent(k, s, P, Y0) {
  const o = []; let h = 0;
  if (s.kind === "pair-charts") {
    s.series.forEach((r, i) => { const gx = P + i * 560, t = stats(r.vals);
      o.push(T(gx, Y0 + 16, r.name, { c: "b", s: 19 }), `<g transform="translate(${gx} ${Y0 + 28})">${chartGroup([{ ...r }], { w: 520, h: 300, ax: r.axis || s.axis, dots: true })}</g>`, T(gx, Y0 + 28 + 300 + 26, statLine(t).replace("Range", "Mean " + f1(t.mean) + ", range"), { s: 17 })); });
    h = 28 + 300 + 40;
  } else if (s.kind === "overlay-chart") {
    s.series.forEach((r, i) => { const t = stats(r.vals), yy = Y0 + 16 + i * 30;
      o.push(i ? `<rect class="gf-k1" x="3" y="${yy - 7}" width="12" height="12" transform="translate(${P} 0)"/>` : `<circle class="gf-k0" cx="${P + 9}" cy="${yy - 1}" r="6"/>`, T(P + 28, yy + 4, `${r.name}: mean ${f1(t.mean)}, ${statLine(t).toLowerCase()}`, { s: 18 })); });
    o.push(`<g transform="translate(${P} ${Y0 + 76})">${chartGroup(s.series, { w: 1080, h: 340, ax: s.axis })}</g>`); h = 76 + 340 + 14;
  } else if (s.kind === "ordinal") {
    const cx = [P + 300, P + 720]; s.cols.forEach((c, i) => o.push(T(cx[i], Y0 + 22, c[0], { c: "b", s: 21 }), T(cx[i], Y0 + 46, c[1], { s: 16, n: 40, lh: 20, c: "m" })));
    let yy = Y0 + 84; o.push(`<line class="rule" x1="${P}" x2="${1200 - P}" y1="${yy - 18}" y2="${yy - 18}"/>`);
    let lastG = null;
    for (const r of s.rows) { if (r[5] && r[5] !== lastG) { lastG = r[5]; o.push(T(P, yy - 2, r[5].toUpperCase(), { c: "or", s: 14 })); yy += 26; }
      o.push(T(P, yy + 12, r[0], { c: "b", s: 18, n: 22, lh: 22 }));
      [1, 2].forEach((ci, i) => { const lv = r[ci], d = r[ci + 2]; let yy2 = yy;
        if (lv) { for (let j = 1; j <= 3; j++) o.push(`<rect class="${j <= lv ? (r[5] === "What was observed" ? "onn" : i ? "on1" : "on") : (r[5] === "What was observed" ? "offn" : i ? "off1" : "off")}" x="${cx[i] + (j - 1) * 42}" y="${yy}" width="36" height="16" rx="3"/>`); o.push(T(cx[i] + 138, yy + 14, LV[lv], { c: "b", s: 17 })); yy2 = yy + 38; } else yy2 = yy + 12;
        if (d !== LV[lv]) o.push(T(cx[i], yy2 + 4, d, { s: 17, n: 36, lh: 22 })); });
      yy += 104; o.push(`<line class="rule" x1="${P}" x2="${1200 - P}" y1="${yy - 22}" y2="${yy - 22}"/>`); }
    h = yy - Y0;
  } else if (s.kind === "lens") {
    const fh = 330; o.push(`<rect class="frame" x="${P}" y="${Y0}" width="1080" height="${fh}" rx="14"/>`, T(P + 24, Y0 + 34, "Operating conditions", { c: "or", s: 21 }),
      `<rect class="box" x="${P + 30}" y="${Y0 + 66}" width="300" height="170" rx="10"/>`, T(P + 50, Y0 + 106, "Ability and observed outcome", { c: "b", s: 20, n: 20, lh: 25 }), T(P + 50, Y0 + 170, "What can the person produce or achieve?", { s: 17, n: 26, lh: 22, c: "m" }),
      `<path d="M${P + 336} ${Y0 + 151} H${P + 420}" stroke="${INK}" stroke-width="3" fill="none"/><path d="M${P + 412} ${Y0 + 143} L${P + 424} ${Y0 + 151} L${P + 412} ${Y0 + 159}" stroke="${INK}" stroke-width="3" fill="none"/>`,
      T(P + 440, Y0 + 70, "How it is experienced", { c: "b", s: 18 }));
    [["Ease", "How naturally does it feel while doing it?"], ["Effort", "How much concentration or preparation does it need?"], ["Energy", "How does the person feel afterwards?"]].forEach(([t, q], i) => o.push(`<rect class="box" x="${P + 440}" y="${Y0 + 82 + i * 52}" width="610" height="44" rx="8"/>`, T(P + 458, Y0 + 110 + i * 52, t, { c: "b", s: 18 }), T(P + 560, Y0 + 110 + i * 52, q, { s: 16, c: "m" })));
    o.push(T(P + 24, Y0 + fh - 22, "Noise, interruptions, time pressure, autonomy, instructions, social expectations and available support.", { s: 16, c: "m" })); h = fh + 10;
  } else if (s.kind === "timeline") {
    let yy = Y0 + 10; for (const [yr, who, what] of s.items) { const n = nl(what, 78); o.push(T(P, yy + 18, yr, { c: "or", s: 19 }), T(P + 170, yy + 18, who, { c: "b", s: 19 }), T(P + 170, yy + 44, what, { s: 17, n: 78, lh: 22 })); yy += 44 + n * 22 + 14; o.push(`<line class="rule" x1="${P}" x2="${1200 - P}" y1="${yy - 18}" y2="${yy - 18}"/>`); } h = yy - Y0;
  } else if (k === "hub-methods") {
    PROV.methods.forEach(([t, q], i) => { const c = i % 3, r = Math.floor(i / 3), gx = P + c * 365, gy = Y0 + r * 190;
      o.push(`<rect class="box" x="${gx}" y="${gy}" width="350" height="172" rx="12"/>`, `<g transform="translate(${gx + 20} ${gy + 20}) scale(1.05)" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${iconInner(s.icons[i])}</g>`, T(gx + 20, gy + 94, t, { c: "b", s: 21 }), T(gx + 20, gy + 124, q, { s: 17, n: 34, lh: 22, c: "m" })); }); h = 372;
  }
  return { svg: o.join(""), h };
}
export function exportHub(k) {
  const s = SPECS[k], W = 1200, P = 60, ql = nl(s.question, 88), Y0 = 112 + ql * 26 + 26, c = sContent(k, s, P, Y0), fy = Y0 + c.h + 24, tl = nl("Takeaway: " + s.takeaway, 92);
  const H = fy + 28 + tl * 28 + 26 + 22 * (nl(s.scale, 120) + nl(s.limits, 120)) + 100, logo = logoGroup({ my: INK, accent: OR, x: P, y: H - 34, h: 18 }).g;
  let y = fy + 28; const foot = [`<text x="${P}" y="${y}" class="b" font-size="21">${tsp("Takeaway: " + s.takeaway, 92, P, 28)}</text>`]; y += tl * 28 + 14;
  foot.push(`<text x="${P}" y="${y}" class="m" font-size="16">${tsp("Scale: " + s.scale + ".", 120, P, 22)}</text>`); y += nl(s.scale, 120) * 22 + 6;
  foot.push(`<text x="${P}" y="${y}" class="m" font-size="16">${tsp(s.limits + " " + (s.classification.includes("fictional") || s.classification.includes("mathematical") ? "Fictional data, for illustration only." : "Conceptual illustration."), 120, P, 22)}</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img"><title>${x(s.title)}</title><desc>${x(s.alt)}</desc><style>${SSTYLE}</style><rect width="${W}" height="${H}" fill="${PAPER}"/>${T(P, 70, s.title, { c: "t" })}<text x="${P}" y="112" class="q">${tsp(s.question, 88, P, 26)}</text>${c.svg}${foot.join("")}<line class="rule" x1="${P}" x2="${W - P}" y1="${H - 62}" y2="${H - 62}"/>${logo}<text x="${W - P}" y="${H - 30}" font-size="14" class="m" text-anchor="end">Source: myspikyprofile.com · ${x(s.author)} · Version ${s.version}</text></svg>`;
}
export const registry = () => Object.entries(SPECS).map(([key, s]) => ({ key, id: s.id, title: s.title, description: s.question, alt: s.alt, caption: s.takeaway, takeaway: s.takeaway, author: s.author, datePublished: s.published, dateRevised: s.revised, version: s.version, sourceArticle: s.source, alsoUsedIn: s.pages, classification: s.classification, data: s.series ? s.series.map((r) => ({ name: r.name, values: r.vals, ...Object.fromEntries(Object.entries(stats(r.vals)).filter(([a]) => ["mean", "min", "max", "range", "sd"].includes(a))) })) : s.rows ? { columns: s.cols.map((c) => c[0]), rows: s.rows.map((r) => ({ indicator: r[0], levels: [r[1] ? LV[r[1]] : null, r[2] ? LV[r[2]] : null], description: [r[3], r[4]] })) } : s.items ? s.items.map(([y, w, t]) => ({ year: y, source: w, statement: t })) : null, scale: s.scale, calculation: s.method, references: s.refs.map((r) => REFTXT[r] || r), referenceIds: s.refs, interpretation: s.takeaway, limitations: s.limits, licence: s.licence, citation: citeText(key), permanentUrl: `https://myspikyprofile.com${s.source}#${s.id}`, plannedResourceUrl: `/visuals/${s.slug}/`, resourceStatus: s.resourceStatus, assets: { svg: `/downloads/${s.slug}.svg`, png: `/downloads/${s.slug}.png`, csv: hasCsv(key) ? `/downloads/${s.slug}.csv` : null, json: `/downloads/${s.slug}.json` } }));
export const hubJson = (k) => JSON.stringify(registry().find((r) => r.key === k), null, 2) + "\n";
