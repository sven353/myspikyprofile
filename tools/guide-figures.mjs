// Stage 34: figures for GUIDE-03 (Spiky Profile examples) and GUIDE-04 (How to create your own Spiky Profile).
// One data source for the on-page figures, the standalone SVG and PNG downloads, the CSV exports, the alt text and the accessible tables, so they cannot disagree.
// Every value is invented. Nothing here is participant data, a population average or a measurement. The renderer calculates nothing: no means, totals or areas.
// Layout: activities are rows in a fixed order, the ease scale runs left to right from 1 (feels more demanding) to 7 (feels easier), the midpoint 4 is marked.
// The comparison series is a grey dashed line with square markers; the main series is an orange solid line with round markers, so colour is never the only cue.
import { C, exportSimple } from "./graphics.mjs";
import { radarSvg } from "./radar.mjs";
import { PROFILES } from "./profile.mjs";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const FONT = "Inter, 'Helvetica Neue', Arial, sans-serif";
export const ACTS = ["Connecting ideas", "Starting routine tasks", "Exploring a topic deeply", "Returning after interruptions", "Explaining ideas in writing", "Working with unclear expectations"];
export const SCALE_TXT = "Scale from 1, very demanding, to 7, very easy. Four means neither particularly demanding nor easy. It is a midpoint, not an average.";
export const QUAL_TXT = "Fictional perceived-ease ratings. Not a measurement, a diagnostic pattern or a typical profile of any group.";

// Invented values, in the fixed activity order above.
export const PEOPLE = {
  Alex: [7, 2, 6, 3, 6, 4], Sam: [6, 6, 7, 2, 6, 6], Maya: [6, 5, 5, 4, 7, 2], Robin: [5, 7, 6, 5, 5, 2], Jordan: [5, 4, 5, 4, 5, 5], Morgan: [4, 1, 3, 1, 4, 2],
  TaylorQuiet: [6, 3, 7, 5, 5, 3], TaylorInterrupted: [6, 2, 6, 1, 5, 3], AlexContexts: [7, 3, 6, 5, 6, 4],
};
const one = (n, who) => ({ main: { name: n, vals: PEOPLE[who || n] } });
const two = (a, av, b, bv) => ({ main: { name: a, vals: av }, cmp: { name: b, vals: bv } });
const SINGLE = (n) => `${n}: fictional perceived-ease ratings, not a diagnostic pattern.`;

// key = FIGURES key. page = host page. caption = visible figure caption (also the text used in the CSV and alt text).
export const GF = {
  "g3-alex-robin": { id: "fig-examples-alex-robin", slug: "spiky-profile-example-alex-and-robin", title: "Spiky Profile examples: Alex and Robin", page: "/guides/spiky-profile-examples/", guide: "GUIDE-03", num: 1, ...two("Alex", PEOPLE.Alex, "Robin", PEOPLE.Robin), caption: "Alex (orange) and Robin (grey, dashed). Same activities and scale; different invented experiences." },
  "g3-alex": { id: "fig-examples-alex", slug: "spiky-profile-example-alex", title: "Spiky Profile example: Alex", page: "/guides/spiky-profile-examples/", guide: "GUIDE-03", num: 2, ...one("Alex"), caption: SINGLE("Alex") },
  "g3-sam": { id: "fig-examples-sam", slug: "spiky-profile-example-sam", title: "Spiky Profile example: Sam", page: "/guides/spiky-profile-examples/", guide: "GUIDE-03", num: 3, ...one("Sam"), caption: SINGLE("Sam") },
  "g3-maya": { id: "fig-examples-maya", slug: "spiky-profile-example-maya", title: "Spiky Profile example: Maya", page: "/guides/spiky-profile-examples/", guide: "GUIDE-03", num: 4, ...one("Maya"), caption: SINGLE("Maya") },
  "g3-robin": { id: "fig-examples-robin", slug: "spiky-profile-example-robin", title: "Spiky Profile example: Robin", page: "/guides/spiky-profile-examples/", guide: "GUIDE-03", num: 5, ...one("Robin"), caption: SINGLE("Robin") },
  "g3-jordan": { id: "fig-examples-jordan", slug: "spiky-profile-example-jordan", title: "Spiky Profile example: Jordan", page: "/guides/spiky-profile-examples/", guide: "GUIDE-03", num: 6, ...one("Jordan"), caption: SINGLE("Jordan") },
  "g3-morgan": { id: "fig-examples-morgan", slug: "spiky-profile-example-morgan", title: "Spiky Profile example: Morgan", page: "/guides/spiky-profile-examples/", guide: "GUIDE-03", num: 7, ...one("Morgan"), caption: SINGLE("Morgan") },
  "g3-jordan-morgan": { id: "fig-examples-jordan-morgan", slug: "spiky-profile-example-jordan-and-morgan-comparison", title: "Spiky Profile examples: Jordan and Morgan compared", page: "/guides/spiky-profile-examples/", guide: "GUIDE-03", num: 8, ...two("Jordan", PEOPLE.Jordan, "Morgan", PEOPLE.Morgan), caption: "Jordan (orange) and Morgan (grey, dashed). Relative differences are visible without exceptional peaks. Neither line establishes personal value." },
  "g3-taylor": { id: "fig-examples-taylor-settings", slug: "spiky-profile-example-taylor-quieter-and-interrupted-settings", title: "Spiky Profile example: Taylor in two settings", page: "/guides/spiky-profile-examples/", guide: "GUIDE-03", num: 10, ...two("Quieter setting", PEOPLE.TaylorQuiet, "More interrupted setting", PEOPLE.TaylorInterrupted), who: "Taylor", caption: "Taylor: quieter setting (orange), more interrupted setting (grey, dashed). Invented observations, not an intervention effect." },
  "g9-taylor": { id: "fig-friction-taylor-settings", slug: "why-difficult-things-taylor-quieter-and-interrupted-settings", title: "Taylor in two settings: same activities, different conditions", page: "/guides/why-difficult-things-feel-easy/", guide: "GUIDE-09", num: 5, ...two("Quieter setting", PEOPLE.TaylorQuiet, "More interrupted setting", PEOPLE.TaylorInterrupted), who: "Taylor", caption: "Taylor, a fictional example: quieter setting (orange), more interrupted setting (grey, dashed). Invented ratings from the examples guide, not an intervention effect." },
  "g4-alex": { id: "fig-create-alex-ratings", slug: "create-spiky-profile-worked-example-alex", title: "Worked example: Alex's invented ratings", page: "/guides/how-to-create-your-own-spiky-profile/", guide: "GUIDE-04", num: 1, ...one("Alex"), caption: "Alex's invented ratings, consistent with the examples guide." },
  "g4-linear": { id: "fig-create-linear-view", slug: "create-spiky-profile-linear-view", title: "How to draw a Spiky Profile: linear view", page: "/guides/how-to-create-your-own-spiky-profile/", guide: "GUIDE-04", num: 8, ...one("Alex"), caption: "Linear view: activities are separate rows, not time points." },
  "g4-contexts": { id: "fig-create-alex-contexts", slug: "create-spiky-profile-alex-two-hypothetical-contexts", title: "Alex in two hypothetical contexts", page: "/guides/how-to-create-your-own-spiky-profile/", guide: "GUIDE-04", num: 7, ...two("Hypothetical context: clearer first steps and protected focus", PEOPLE.AlexContexts, "Original week", PEOPLE.Alex), who: "Alex", caption: "Alex in two hypothetical contexts: clearer first steps and protected focus (orange), original week (grey, dashed). Not observed improvement." },
};

// Stage 40: four recognition cards in GUIDE-04. They reuse the datasets of the existing condition profiles (tools/profile.mjs), not new values.
const REC = (k, num, slug, title, caption) => { const p = PROFILES[k]; return { id: `fig-create-${k}-card`, slug, title, page: "/guides/how-to-create-your-own-spiky-profile/", guide: "GUIDE-04", num, acts: p.activities, who: p.person, ...two(p.scenarios[0].label, p.a, p.scenarios[1].label, p.b), caption }; };
GF["g4-adhd"] = REC("adhd", 2, "create-spiky-profile-recognition-card-adhd-related", "Fictional example for the ADHD-related card: Alex in two contexts", "Alex, a fictional person: engaging project (orange), routine task (grey, dashed). Not a typical profile and not a diagnostic pattern. This Alex is a different person from the worked example.");
GF["g4-autism"] = REC("autism", 3, "create-spiky-profile-recognition-card-autistic-experiences", "Fictional example for the autistic experiences card: Sam in two environments", "Sam, a fictional person: quiet and predictable (orange), busy and changing (grey, dashed). Not a typical profile and not a diagnostic pattern.");
GF["g4-dyslexia"] = REC("dyslexia", 4, "create-spiky-profile-recognition-card-dyslexic-experiences", "Fictional example for the dyslexic experiences card: Jordan in two formats", "Jordan, a fictional person: written information (orange), accessible format (grey, dashed). Not a typical profile and not a diagnostic pattern.");
GF["g4-gifted"] = REC("gifted", 5, "create-spiky-profile-recognition-card-giftedness", "Fictional example for the giftedness card: Taylor in two situations", "Taylor, a fictional person: complex challenge (orange), routine demands (grey, dashed). Not a typical profile and not a diagnostic pattern.");
export const RADAR = { id: "fig-create-radar-view", slug: "create-spiky-profile-radar-view", key: "g4-radar", title: "How to draw a Spiky Profile: radar view", page: "/guides/how-to-create-your-own-spiky-profile/", guide: "GUIDE-04", num: 6, main: { name: "Alex", vals: PEOPLE.Alex }, caption: "Radar view of the same six ratings. Axis numbers follow Figure 1 from top, clockwise. Outer ring = 7; innermost ring = 1." };
export const ALL_KEYS = [...Object.keys(GF), "g4-radar"];
export const spec = (key) => (key === "g4-radar" ? RADAR : GF[key]);
const actsOf = (f) => (f && f.acts) || ACTS;

const who = (f) => f.who || f.main.name;
export const altFor = (key) => { const f = spec(key); if (key === "g4-radar") return `Radar chart of Alex's six invented ratings of perceived ease, from 1, very demanding, at the innermost ring to 7, very easy, at the outer ring: ${ACTS.map((a, i) => `${i + 1}, ${a}, ${f.main.vals[i]}`).join("; ")}`;
  const A = actsOf(f);
  return f.cmp ? `Horizontal line graph of invented perceived-ease ratings for six activities from 1, very demanding, to 7, very easy. ${f.main.name}: ${f.main.vals.join(", ")}. ${f.cmp.name}: ${f.cmp.vals.join(", ")}. Activity order: ${A.join("; ")}`
    : `Horizontal line graph of ${who(f)}'s six invented perceived-ease ratings from 1, very demanding, to 7, very easy: ${A.map((a, i) => `${a} ${f.main.vals[i]}`).join("; ")}`; };

const has = (v) => typeof v === "number" && Number.isFinite(v);
const wrapLabel = (t, max) => { const out = []; let l = ""; for (const w of String(t).split(" ")) { if ((l + " " + w).trim().length > max && l) { out.push(l); l = w; } else l = (l + " " + w).trim(); } if (l) out.push(l); return out; };
let uid = 0;

// Horizontal rows chart. compact = narrow layout with each label above its own track (readable at 320 px).
export function hbarSvg(key, { compact = false, className = "gfx gfx-graph" } = {}) {
  const f = spec(key), M = f.main, K = f.cmp, ACTS = actsOf(f), n = ACTS.length, ink = C.ink, mut = C.muted, grid = C.rule;
  const W = compact ? 360 : 760, x0 = compact ? 28 : 300, x1 = compact ? 332 : 716, dx = (x1 - x0) / 6, px = (v) => x0 + (v - 1) * dx;
  const top = compact ? 74 : 78, rh = compact ? 62 : 54, H = top + n * rh + (compact ? 44 : 52), fs = compact ? 14 : 15;
  const cy = (i) => top + i * rh + (compact ? 40 : rh / 2), id = `hb${++uid}`;
  const parts = [], late = [];
  // header: scale numbers and end labels
  parts.push(`<text x="${x0}" y="${compact ? 40 : 44}" font-size="${compact ? 12.5 : 13}" fill="${mut}">Demanding</text><text x="${x1}" y="${compact ? 40 : 44}" font-size="${compact ? 12.5 : 13}" text-anchor="end" fill="${mut}">Easy</text>`);
  for (let v = 1; v <= 7; v++) parts.push(`<text x="${px(v)}" y="${top - 6}" font-size="${compact ? 13 : 14}" font-weight="650" text-anchor="middle" fill="${ink}">${v}</text>`);
  for (let v = 1; v <= 7; v++) for (let i = 0; i < n; i++) { const yc = top + i * rh + (compact ? 40 : rh / 2), a = compact ? yc - 16 : top + i * rh, b = compact ? yc + 16 : top + (i + 1) * rh; parts.push(`<line x1="${px(v)}" x2="${px(v)}" y1="${a}" y2="${b}" stroke="${v === 4 ? C.greyLight : grid}" stroke-width="${v === 4 ? 1.6 : 1}"${v === 4 ? ' stroke-dasharray="6 5"' : ""}/>`); }
  for (let i = 0; i < n; i++) {
    const y = cy(i);
    if (i % 2 === 0) parts.unshift(`<rect x="0" y="${top + i * rh}" width="${W}" height="${rh}" fill="#EFECE4" fill-opacity=".55"/>`);
    parts.push(`<line x1="${x0}" x2="${x1}" y1="${y}" y2="${y}" stroke="${grid}" stroke-width="1"/>`);
    if (compact) late.push(`<text x="${x0 - 8}" y="${top + i * rh + 20}" font-size="${fs}" fill="${ink}" stroke="#F5F3EC" stroke-width="5" stroke-linejoin="round" paint-order="stroke">${i + 1}. ${esc(ACTS[i])}</text>`);
    else { const L = wrapLabel(`${i + 1}. ${ACTS[i]}`, 27); parts.push(`<text font-size="${fs}" fill="${ink}">${L.map((l, j) => `<tspan x="16" y="${y - (L.length - 1) * 9 + j * 18 + 5}">${esc(l)}</tspan>`).join("")}</text>`); }
  }
  // series: gaps are never joined, a missing value is never drawn as zero
  const line = (s, stroke, dash, w) => { let out = "", run = []; const flush = () => { if (run.length > 1) out += `<polyline points="${run.join(" ")}" fill="none" stroke="${stroke}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ""} stroke-linejoin="round" stroke-linecap="round"/>`; run = []; }; s.vals.forEach((v, i) => { if (has(v)) run.push(`${px(v)},${cy(i)}`); else flush(); }); flush(); return out; };
  const dots = (s, kind) => s.vals.map((v, i) => !has(v) ? `<text x="${x0}" y="${cy(i) + 5}" font-size="13" fill="${mut}">Not rated</text>` : kind === "cmp" ? `<rect x="${px(v) - 8}" y="${cy(i) - 8}" width="16" height="16" fill="${C.paper}" stroke="${C.grey}" stroke-width="2.5"/>` : `<circle cx="${px(v)}" cy="${cy(i)}" r="9.5" fill="${C.orange}" stroke="${C.paper}" stroke-width="2"/>`).join("");
  if (K) parts.push(line(K, C.grey, "8 6", 3), dots(K, "cmp"));
  parts.push(line(M, C.orange, "", 3.5), dots(M, "main"));
  parts.push(...late);
  // legend and axis title
  const ly = top + n * rh + 28;
  const lg = [];
  if (K) { const w1 = Math.min(M.name.length * 7.2 + 56, W / 2); lg.push(`<line x1="${compact ? 16 : 16}" x2="${compact ? 46 : 46}" y1="${ly}" y2="${ly}" stroke="${C.orange}" stroke-width="3.5"/><circle cx="${compact ? 31 : 31}" cy="${ly}" r="6.5" fill="${C.orange}"/><text x="54" y="${ly + 5}" font-size="13.5" fill="${ink}">${esc(M.name)}</text>`);
    const gx = 16; const gy = ly + 24; /* Stage 37: entries are stacked at every width so a long legend label cannot collide with the second entry */ lg.push(`<line x1="${gx}" x2="${gx + 30}" y1="${gy}" y2="${gy}" stroke="${C.grey}" stroke-width="3" stroke-dasharray="7 5"/><rect x="${gx + 7}" y="${gy - 6}" width="12" height="12" fill="${C.paper}" stroke="${C.grey}" stroke-width="2.5"/><text x="${gx + 38}" y="${gy + 5}" font-size="13.5" fill="${ink}">${esc(compact ? short(K.name) : K.name)}</text>`); }
  else lg.push(`<text x="16" y="${ly + 5}" font-size="13.5" fill="${mut}">Perceived ease | invented ratings</text>`);
  const Hh = K ? H + 24 : H;
  const title = `${f.title}: perceived ease across six activities`, desc = altFor(key);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" class="${className} ${compact ? "gh-mob" : "gh-desk"}" role="img" aria-labelledby="${id}-t ${id}-d" font-family="${FONT}"><title id="${id}-t">${esc(title)}</title><desc id="${id}-d">${esc(desc)}</desc>${parts.join("")}${lg.join("")}</svg>`;
}
const short = (s) => (s.length > 34 ? s.replace(/^Hypothetical context: /, "Hypothetical context") .replace(/ and protected focus/, "") : s);

const THEME = { ink: C.ink, muted: C.muted, rule: C.rule, profile: C.orange, comparison: C.grey, comparisonSoft: C.greyLight, bg: C.paper };
// Radar for GUIDE-04. Axes carry numbers that follow the linear figure; the numbered list under the figure names them. Missing values (null) break the outline.
export function radarFig(vals = RADAR.main.vals, { compact = false } = {}) {
  // Ring numbers are drawn here, midway between axes 1 and 2, so they never touch an axis number or a marker (Stage 35).
  const g = compact ? { cx: 260, cy: 360, R: 118, fs: 14 } : { cx: 380, cy: 336, R: 170, fs: 13 }, a = -Math.PI / 3;
  const ringText = [1, 4, 7].map((v) => `<text x="${(g.cx + (g.R * v / 7) * Math.cos(a) + 5).toFixed(1)}" y="${(g.cy + (g.R * v / 7) * Math.sin(a) + 4).toFixed(1)}" font-size="${g.fs}" fill="${THEME.muted}" stroke="${THEME.bg}" stroke-width="3" paint-order="stroke" aria-hidden="true">${v}</text>`).join("");
  return radarSvg({ dimensions: ACTS.map((_, i) => String(i + 1)), scale: { min: 1, max: 7, rings: [1, 4, 7], low: "very demanding", high: "very easy" },
    series: [{ key: "a", label: "Alex", values: vals, kind: "profile" }], compare: false, compact, ringLabels: false, theme: THEME, className: `gfx gfx-graph ${compact ? "gh-mob" : "gh-desk"}`,
    text: { title: "Alex: radar view of perceived ease", desc: altFor("g4-radar"), profileLegend: "Alex, invented ratings", comparisonLegend: "", note: ["Invented values from 1 (very demanding)", "to 7 (very easy). Not a measurement."] } }).replace("</svg>", ringText + "</svg>");
}

export const dataRows = (key) => { const f = spec(key), ACTS = actsOf(f); return ACTS.map((a, i) => [`${i + 1}. ${a}`, ...[f.main, f.cmp].filter(Boolean).map((s) => (has(s.vals[i]) ? String(s.vals[i]) : "Not rated"))]); };
export const csv = (key) => { const f = spec(key), ACTS = actsOf(f), h = ["activity_number", "activity", ...[f.main, f.cmp].filter(Boolean).map((s) => `${s.name} (perceived ease, 1 to 7)`)];
  return [h, ...ACTS.map((a, i) => [i + 1, a, ...[f.main, f.cmp].filter(Boolean).map((s) => (has(s.vals[i]) ? s.vals[i] : ""))])].map((r) => r.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : c)).join(",")).join("\n") + "\n"; };
export const exportFig = (key) => { const f = spec(key);
  return exportSimple(() => (key === "g4-radar" ? radarFig() : hbarSvg(key)), f.title, `${f.caption} ${SCALE_TXT}`, `${QUAL_TXT} The connecting line is a visual aid, not a timeline.`, key === "g4-radar" ? 760 : 860); };

// On-page figure. `downloads` is the existing figure download block from build.mjs, `table` the shared accessible table helper.
export function createGuideFigures({ downloads, table }) {
  return (key, caption) => {
    const f = spec(key), cols = ["Activity", ...[f.main, f.cmp].filter(Boolean).map((s) => s.name)], cap = `${f.title}. Invented values from 1, very demanding, to 7, very easy.`;
    const legend = f.cmp ? `<ul class="gh-key"><li><span class="gh-sw gh-sw-main" aria-hidden="true"></span>${esc(f.main.name)}: orange, solid line, round markers</li><li><span class="gh-sw gh-sw-cmp" aria-hidden="true"></span>${esc(f.cmp.name)}: grey, dashed line, square markers</li></ul>` : "";
    const body = key === "g4-radar"
      ? `<div class="gh-radar">${radarFig()}${radarFig(undefined, { compact: true })}</div><ol class="gh-axes">${ACTS.map((a) => `<li>${esc(a)}</li>`).join("")}</ol>`
      : `<div class="gh-chart">${hbarSvg(key)}${hbarSvg(key, { compact: true })}</div>`;
    const kick = `Figure ${f.num}`;
    return `<figure class="fig gh-fig" id="${f.id}" aria-labelledby="${f.id}-c">${body}<figcaption id="${f.id}-c"><span class="fig-lead">${kick}. ${esc(caption || f.caption)}</span> <span class="fig-note">${QUAL_TXT} ${key === "g4-radar" ? "Radar area and size have no established meaning here." : "The connecting line is a visual aid, not a timeline."}</span></figcaption><details class="data"><summary>Show ${key === "g4-radar" ? "the values" : f.cmp ? "both sets of values" : "the values"} as a table</summary>${table(cols, dataRows(key), cap)}</details>${downloads(key)}</figure>`;
  };
}
