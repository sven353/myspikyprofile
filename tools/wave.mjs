// Shared wave graphs: "Every mind has its own shape" (even against spiky) and "Same mind. Different conditions."
// One implementation for the homepage and the explainer. The renderer is the local port of the Neurodisruptors graph
// source (src/assets/js/spiky-charts.js); the values and wording are My Spiky Profile's own (graphics.mjs).
import fs from "node:fs";
import { C, ACTIVITIES, SPIKY, EVEN, STATES, SAME_A, SAME_B, SAME_LABELS, SAME_MEAN, logoGroup } from "./graphics.mjs";

const mod = { exports: {} };
new Function("module", fs.readFileSync(new URL("../src/assets/js/spiky-charts.js", import.meta.url), "utf8"))(mod);
export const { render, wrap } = mod.exports;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const attr = (o) => esc(JSON.stringify(o));
const FONT = "Inter, 'Helvetica Neue', Arial, sans-serif";

export const AXIS = { title: "How it feels", ticks: ["Feels easier", "", "Midpoint", "", "Feels more demanding"] };
export const SCALE = "Scale from 1, feels more demanding, to 7, feels easier. The dashed line marks the midpoint of the scale, not an average.";
const NUM = ACTIVITIES.map((_, i) => String(i + 1));

// One configuration per layout. Wave: direct labels at peaks and valleys. Rows: a stable label column for narrow screens.
const wavecfg = (extra = {}) => ({ layout: "wave", fs: 14.5, tfs: 12.5, labels: ACTIVITIES, yAxis: AXIS, clean: true, avoidLine: true, ...extra });
const rowscfg = (extra = {}) => ({ layout: "rows", fs: 15, tfs: 13, labels: ACTIVITIES, yAxis: AXIS, clean: true, avoidLine: true, ...extra });

// Pre-rendered markup, readable without JavaScript. data-* attributes let the browser redraw at the exact type size.
export function waveSvgs({ plot = false, id, title, desc, sets, state = "natural", cmp = null, cmpStates = null, avg = null, avgLabel = "", cond = false, compact = false, localSide = false, cmpAware = false, labels = ACTIVITIES, plotMob = false }) {
  const vals = sets[state], showCmp = cmp && (!cmpStates || cmpStates.includes(state)), extra = { labels, ...(showCmp ? { cmp } : {}), ...(avg ? { avg, avgLabel } : {}), ...(localSide ? { localSide: true } : {}), ...(cmpAware ? { cmpAware: true } : {}) };
  const one = (layout, cls, cfg) => {
    const r = render({ ...cfg, ...(cond && state !== "natural" ? { ref: sets.natural } : {}) }, vals);
    return `<svg class="sig ${cls}" id="${id}-${layout}" viewBox="${r.viewBox}" role="img" aria-labelledby="${id}-${layout}-t" aria-describedby="${id}-${layout}-d" data-layout="${layout}" data-avoid-line${cfg.numScale ? " data-num-scale" : ""}${localSide ? " data-local-side" : ""}${cmpAware ? " data-cmp-aware" : ""}${cond ? " data-cond-chart" : ""} data-labels="${attr(labels)}" data-axis="${attr(AXIS)}" data-sets="${attr(sets)}"${cmp ? ` data-cmp="${attr(cmp)}"` : ""}${cmpStates ? ` data-cmp-states="${attr(cmpStates)}"` : ""}${avg ? ` data-avg="${avg}" data-avg-label="${esc(avgLabel)}" data-avg-on` : ""} data-state="${state}"><title id="${id}-${layout}-t">${esc(title)}</title><desc id="${id}-${layout}-d">${esc(desc)}</desc>${r.inner}</svg>`;
  };
  if (plot && plotMob) return one("plot", "sig-plot sig-desk", { layout: "plot", fs: 14, tfs: 12, labels: ACTIVITIES, yAxis: AXIS, clean: true, ...extra }) + one("rows", "sig-mob", rowscfg({ ...extra, numScale: true }));
  if (plot) return one("plot", "sig-plot sig-always", { layout: "plot", fs: 14, tfs: 12, labels: ACTIVITIES, yAxis: AXIS, clean: true, ...extra });
  return (compact ? "" : one("wave", "sig-desk", wavecfg(extra))) + one("rows", compact ? "sig-mob sig-always" : "sig-mob", rowscfg(extra));
}
export const spikyDesc = () => `Perceived ease across eight activities, from 1, feels more demanding, to 7, feels easier. Illustrative Spiky Profile, then the relatively even comparison in brackets: ${ACTIVITIES.map((a, i) => `${a}, ${SPIKY[i]} (${EVEN[i]})`).join("; ")}.`;
export const condDesc = () => `Perceived ease across eight activities, from 1, feels more demanding, to 7, feels easier, under three conditions. ${Object.values(STATES).map((s) => `${s.label}: ${s.values.join(", ")}`).join(". ")}.`;

// ---------- Standalone exports (dark canvas, embedded style, no external dependencies) ----------
export const STYLE = `.sig-mid{stroke:rgba(245,242,236,.45);stroke-width:1;stroke-dasharray:6 7}.sig-line{fill:none;stroke:${C.bright};stroke-width:3;stroke-linejoin:round;stroke-linecap:round}.sig-dot{fill:${C.bright}}.sig-dot--valley{fill:${C.ink};stroke:${C.bright};stroke-width:2.5}.sig-plabel{font-family:${FONT};font-size:14px;font-weight:500;fill:#F2F0EB;paint-order:stroke;stroke:${C.ink};stroke-width:6px;stroke-linejoin:round}.sig-tick{font-family:${FONT};font-size:11px;fill:#B5B7B3}.sig-tick--t{font-size:11.5px;letter-spacing:.06em;text-transform:uppercase;fill:#D4D6D2}.sig-axisline{stroke:rgba(245,242,236,.3)}.sig-ref{fill:none;stroke:rgba(245,242,236,.7);stroke-width:1.75;stroke-dasharray:3 5;stroke-linecap:round}.sig-cmp__l{fill:none;stroke:#A7ABA8;stroke-width:2;stroke-linejoin:round}.sig-cmp__d{fill:${C.ink};stroke:#A7ABA8;stroke-width:1.5}.sig-avg{stroke:#DCE4DA;stroke-width:2.25}.sig-avg__t{font-family:${FONT};font-size:14px;font-weight:600;fill:#DCE4DA;paint-order:stroke;stroke:${C.ink};stroke-width:5px}`;
const key = (x, y, kind, label) => {
  const line = kind === "avg" ? `<line x1="${x}" x2="${x + 34}" y1="${y}" y2="${y}" stroke="#DCE4DA" stroke-width="2.5"/>` : kind === "ref" ? `<line x1="${x}" x2="${x + 34}" y1="${y}" y2="${y}" stroke="rgba(245,242,236,.8)" stroke-width="2" stroke-dasharray="3 5"/>` : kind === "cmp" ? `<line x1="${x}" x2="${x + 34}" y1="${y}" y2="${y}" stroke="#A7ABA8" stroke-width="2"/><circle cx="${x + 17}" cy="${y}" r="4" fill="${C.ink}" stroke="#A7ABA8" stroke-width="1.5"/>` : `<line x1="${x}" x2="${x + 34}" y1="${y}" y2="${y}" stroke="${C.bright}" stroke-width="3"/><circle cx="${x + 17}" cy="${y}" r="5" fill="${C.bright}"/>`;
  return `${line}<text x="${x + 44}" y="${y + 5}" font-size="16" fill="#ECEAE4">${esc(label)}</text>`;
};
function frame({ title, sub, foot, panels, legend = [] }) {
  const W = 1200, s = 1080 / 916, nSub = wrap(sub, 100, 3).length, ly = 116 + (nSub - 1) * 24 + 40, top = ly + 24; let y = top;
  legend = legend.map(([x, kind, label]) => key(x, ly, kind, label)).join(""); const body = [];
  for (const p of panels) {
    const r = render({ ...wavecfg(), ...p.cfg }, p.vals), h = +r.viewBox.split(" ")[3] * s;
    if (p.heading) { body.push(`<text x="60" y="${y + 18}" font-size="20" font-weight="650" fill="#fff">${esc(p.heading)}</text>`); y += 30; }
    body.push(`<g transform="translate(60 ${y}) scale(${s.toFixed(4)})">${r.inner}</g>`); y += h + 14;
  }
  const H = Math.round(y + 130), logo = logoGroup({ my: "#fff", accent: C.bright, x: 60, y: H - 28, h: 18 }).g;
  const wrapT = (t, n) => wrap(t, n, 3).map((l, i) => `<tspan x="60" dy="${i ? 24 : 0}">${esc(l)}</tspan>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${FONT}" role="img"><title>${esc(title)}</title><desc>${esc(sub)}</desc><style>${STYLE}</style>
<rect width="${W}" height="${H}" fill="${C.ink}"/>
<text x="60" y="78" font-size="40" font-weight="700" letter-spacing="-0.5" fill="#fff">${esc(title)}</text>
<text x="60" y="116" font-size="19" fill="${C.onInk}">${wrapT(sub, 100)}</text>
<g>${legend}</g>${body.join("")}
<text x="60" y="${H - 70}" font-size="14.5" fill="${C.onInk}">${wrap(foot, 150, 2).map((l, i) => `<tspan x="60" dy="${i ? 20 : 0}">${esc(l)}</tspan>`).join("")}</text>
<line x1="60" x2="${W - 60}" y1="${H - 34}" y2="${H - 34}" stroke="rgba(255,255,255,.25)"/>${logo}
<text x="${W - 60}" y="${H - 12}" font-size="14" fill="${C.onInk}" text-anchor="end">myspikyprofile.com · Illustrative graphic, not personal results</text></svg>`;
}
export function exportSpiky() {
  return frame({ title: "Every mind has its own shape.", sub: "Different cognitive activities can feel very different within the same mind. " + SCALE,
    legend: [[60, "line", "Illustrative Spiky Profile"], [390, "cmp", "Fictional comparison"]],
    panels: [{ vals: SPIKY, cfg: { cmp: EVEN, localSide: true } }],
    foot: "Illustrative patterns, not population averages, a neurotypical baseline or diagnostic profiles. The grey line is a fictional comparison. Neither shape is better." });
}
const CFOOT = "Conceptual illustration of operating variability. Actual experiences differ between people and situations. Support does not produce a guaranteed improvement.";
export function exportConditions() {
  return frame({ title: "Same mind. Different conditions.", sub: "How you operate can change with your environment, energy, interest, sleep, pressure and available support. " + SCALE,
    panels: Object.entries(STATES).map(([k, s]) => ({ heading: s.label, vals: s.values, cfg: { plotH: 150, localSide: true } })), foot: CFOOT });
}
export function exportConditionState(k) {
  const st = STATES[k];
  return frame({ title: `Same mind. ${st.label} conditions.`, sub: st.text + " " + SCALE,
    legend: [[60, "line", st.label], ...(k === "natural" ? [] : [[330, "ref", "Natural, for reference"]])],
    panels: [{ vals: st.values, cfg: k === "natural" ? { localSide: true } : { localSide: true, ref: STATES.natural.values } }], foot: CFOOT });
}

export const SCALE_SAME = "Scale from 1, feels more demanding, to 7, feels easier. The shared average sits on the midpoint of the scale.";
export const sameDesc = () => `Eight fictional ratings on a scale from 1, feels more demanding, to 7, feels easier. Pattern A, even: ${SAME_A.join(", ")}. Pattern B, spiky: ${SAME_B.join(", ")}. Both patterns add up to 32, so both have an arithmetic mean of ${SAME_MEAN.toFixed(1)}.`;
export function exportSameAverage() {
  return frame({ title: "Same average. Different patterns.", sub: `Two fictional sets of ratings can have the same arithmetic mean while showing very different patterns. Both have a mean of ${SAME_MEAN.toFixed(1)}. ${SCALE_SAME}`,
    legend: [[60, "line", "Pattern B, spiky"], [330, "cmp", "Pattern A, even"], [600, "avg", `Shared average ${SAME_MEAN.toFixed(1)}`]],
    panels: [{ vals: SAME_B, cfg: { cmp: SAME_A, labels: SAME_LABELS, avg: SAME_MEAN, localSide: true } }],
    foot: "Illustrative ratings only. These are not IQ scores, clinical data or results from a research study. A summary can be useful, but it does not describe every individual difference." });
}

// Stage 15: linear export of one educational profile (both scenarios), same frame as the other exports.
export function exportProfileLinear(p, QUAL) {
  return frame({ title: p.heading, sub: `${p.person} is a fictional person. ${SCALE}`,
    legend: [[60, "line", p.scenarios[0].label], [360, "cmp", p.scenarios[1].label]],
    panels: [{ vals: p.a, cfg: { cmp: p.b, localSide: true, cmpAware: true, labels: p.activities } }], foot: `${QUAL} Activities keep the same fixed order as the radar view.` });
}
