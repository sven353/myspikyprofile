// My Spiky Profile: the signature graphics library.
// Every graphic is an original SVG drawn from the values below. Inline versions sit in the pages; export versions
// (title, legend, explanation, attribution) are written to /downloads/ by the build and rendered to PNG by
// tools/export-png.cjs. All values are illustrative: none of them is participant data or a population average.

export const C = {
  paper: "#F7F5F0", ink: "#222625", orange: "#D45B2C", orangeText: "#B04A21", bright: "#F18A4D",
  muted: "#62645F", grey: "#858884", greyLight: "#A7ABA8", rule: "#D8D5CF", green: "#718C79", onInk: "#C9CBC7", white: "#FFFFFF",
};
const FONT = "Inter, 'Helvetica Neue', Arial, sans-serif";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
let uid = 0; const nid = (p) => `${p}-${++uid}`;

export const ACTIVITIES = [
  "Connecting unrelated ideas", "Starting routine tasks", "Finding clarity in chaos", "Estimating and tracking time",
  "Deep focus on interesting work", "Holding several instructions in mind", "Sensing emotions and unspoken dynamics", "Finishing work when novelty fades",
];
export const SPIKY = [7, 1, 6, 2, 7, 2, 6, 1];
export const EVEN = [4.2, 3.8, 4.5, 4.0, 4.3, 3.7, 4.2, 3.9];
export const STATES = {
  natural: { label: "Natural", values: [6, 2, 6, 2, 7, 2, 6, 1], text: "How cognitive activities might feel under familiar, everyday conditions." },
  supported: { label: "Supported", values: [7, 4, 7, 3, 7, 4, 7, 3], text: "Appropriate support, sufficient recovery, autonomy and a suitable environment may make some activities feel more manageable." },
  overloaded: { label: "Overloaded", values: [4, 1, 3, 1, 5, 1, 4, 1], text: "Sleep deprivation, sustained pressure, excessive stimulation or competing demands may make some activities feel more difficult." },
};

function wrap(text, max) {
  const out = []; let line = "";
  for (const w of text.split(" ")) { if ((line + " " + w).trim().length > max && line) { out.push(line); line = w; } else line = (line + " " + w).trim(); }
  if (line) out.push(line); return out;
}
function tspans(lines, x, lh) { return lines.map((l, i) => `<tspan x="${x}" dy="${i ? lh : 0}">${esc(l)}</tspan>`).join(""); }
function open(w, h, title, desc, cls = "", extra = "") {
  const t = nid("t"), d = nid("d");
  return [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" class="gfx ${cls}" role="img" aria-labelledby="${t} ${d}" font-family="${FONT}"${extra}>`,
    `<title id="${t}">${esc(title)}</title><desc id="${d}">${esc(desc)}</desc>`];
}

// ---------- Plot used by graphics A and B ----------
function plot({ x0, x1, y0, y1, dark }) {
  const sx = (i) => x0 + (i * (x1 - x0)) / 7, sy = (v) => y1 - ((v - 1) * (y1 - y0)) / 6;
  const gridC = dark ? "rgba(255,255,255,.14)" : C.rule, labC = dark ? C.onInk : C.muted;
  const g = [];
  for (let v = 1; v <= 7; v++) g.push(`<line x1="${x0}" x2="${x1}" y1="${sy(v)}" y2="${sy(v)}" stroke="${gridC}" stroke-width="1"/>`);
  g.push(`<line x1="${x0}" x2="${x1}" y1="${sy(4)}" y2="${sy(4)}" stroke="${dark ? "rgba(255,255,255,.4)" : C.greyLight}" stroke-width="1.2" stroke-dasharray="2 4"/>`);
  for (const v of [1, 4, 7]) g.push(`<text x="${x0 - 12}" y="${sy(v) + 5}" text-anchor="end" font-size="14" fill="${labC}">${v}</text>`);
  for (let i = 0; i < 8; i++) {
    g.push(`<line x1="${sx(i)}" x2="${sx(i)}" y1="${y0}" y2="${y1}" stroke="${gridC}" stroke-width="1" stroke-dasharray="1 5"/>`);
    g.push(`<text x="${sx(i)}" y="${y1 + 26}" text-anchor="middle" font-size="15" font-weight="650" fill="${labC}">${i + 1}</text>`);
  }
  return { sx, sy, grid: g.join("") };
}
const pts = (vals, sx, sy) => vals.map((v, i) => `${sx(i).toFixed(1)},${sy(v).toFixed(1)}`).join(" ");
function series(vals, sx, sy, { colour, dash, marker, width = 3 }) {
  const m = vals.map((v, i) => marker === "square"
    ? `<rect x="${(sx(i) - 4.5).toFixed(1)}" y="${(sy(v) - 4.5).toFixed(1)}" width="9" height="9" fill="${C.paper}" stroke="${colour}" stroke-width="2"/>`
    : `<circle cx="${sx(i).toFixed(1)}" cy="${sy(v).toFixed(1)}" r="5.5" fill="${colour}" stroke="${C.paper}" stroke-width="2"/>`).join("");
  return `<polyline${dash ? "" : ' class="ln" pathLength="1"'} points="${pts(vals, sx, sy)}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linejoin="miter" stroke-linecap="square"${dash ? ` stroke-dasharray="${dash}"` : ""}/>${m}`;
}

// Graphic A: relatively even versus Spiky Profile (inline)
export function spikyGraph({ compact = false } = {}) {
  const W = 540, H = compact ? 300 : 340, x0 = 40, x1 = 524, y0 = 30, y1 = H - 52;
  const { sx, sy, grid } = plot({ x0, x1, y0, y1 });
  const [o, ...r] = open(W, H, "Every mind has its own shape: an illustrative relatively even profile and an illustrative Spiky Profile",
    "Two lines across eight numbered cognitive activities on a scale from 1, feels more demanding, to 7, feels easier. The dashed grey line, a relatively even profile, stays close to the midpoint between 3.7 and 4.5. The solid orange line, a Spiky Profile, alternates between peaks of 6 or 7 and troughs of 1 or 2. Illustrative values, not participant data.", "gfx-graph gfx-draw");
  return [o, ...r, grid,
    `<text x="${x0 - 30}" y="${y0 - 12}" font-size="13" fill="${C.muted}">Feels easier</text>`,
    `<text x="${x0 - 30}" y="${y1 + 48}" font-size="13" fill="${C.muted}">Feels more demanding</text>`,
    series(EVEN, sx, sy, { colour: C.grey, dash: "7 5", marker: "square", width: 2.5 }),
    series(SPIKY, sx, sy, { colour: C.orange, marker: "circle" }), "</svg>"].join("");
}

// Graphic B: same mind, different conditions (inline, interactive on dark)
export function conditionsGraph() {
  const W = 540, H = 330, x0 = 40, x1 = 524, y0 = 30, y1 = H - 52;
  const { sx, sy, grid } = plot({ x0, x1, y0, y1, dark: true });
  const [o, ...r] = open(W, H, "Same mind, different conditions: one illustrative profile under three conditions",
    "Eight numbered cognitive activities on a scale from 1, feels more demanding, to 7, feels easier. Natural: 6, 2, 6, 2, 7, 2, 6, 1. Supported: 7, 4, 7, 3, 7, 4, 7, 3. Overloaded: 4, 1, 3, 1, 5, 1, 4, 1. When Supported or Overloaded is shown, the Natural line is shown as a dashed reference unless the Compare with Natural button is turned off. Conceptual illustration, not participant data.", "gfx-graph gfx-dark", ` data-geo="${x0} ${x1} ${y0} ${y1}" data-states="${esc(JSON.stringify(Object.fromEntries(Object.entries(STATES).map(([k, v]) => [k, v.values]))))}"`);
  const ref = `<g class="cond-ref" data-ref hidden>${series(STATES.natural.values, sx, sy, { colour: "rgba(255,255,255,.55)", dash: "5 5", marker: "square", width: 2 })}</g>`;
  const states = Object.entries(STATES).map(([k, s]) => `<g class="cond-state" data-state="${k}"${k === "natural" ? "" : " hidden"}>${series(s.values, sx, sy, { colour: C.bright, marker: "circle" })}</g>`).join("");
  return [o, ...r, grid,
    `<text x="${x0 - 30}" y="${y0 - 12}" font-size="13" fill="${C.onInk}">Feels easier</text>`,
    `<text x="${x0 - 30}" y="${y1 + 48}" font-size="13" fill="${C.onInk}">Feels more demanding</text>`, ref, states, "</svg>"].join("").replace(/stroke="#F7F5F0"/g, `stroke="${C.ink}"`).replace(/fill="#F7F5F0"/g, `fill="${C.ink}"`);
}

// Graphic C: same result, different cost. Person B's effort bar has five qualitative levels; the outcome never changes.
export const EFFORT_LEVELS = [
  { label: "Little effort", w: 60, text: "Person B reaches the same result with little effort." },
  { label: "Moderate effort", w: 110, text: "Person B reaches the same result with moderate effort, about the same as Person A." },
  { label: "Noticeable effort", w: 170, text: "Person B reaches the same result, but it takes noticeably more effort than it does for Person A." },
  { label: "Considerable effort", w: 250, text: "Person B reaches the same result, but it takes considerable effort. Someone watching would see only the result." },
  { label: "Very high effort", w: 330, text: "Person B reaches the same result at a very high cost in effort. The result looks the same, the experience is not." },
];
export const EFFORT_DEFAULT = 3; // index shown without JavaScript and when the page loads
export function effortGraph() {
  const W = 640, H = 300; const [o, ...r] = open(W, H, "Similar outcomes. Different effort.",
    "Two illustrative people complete the same task, and their outcome bars are the same length. Person A reports moderate effort. Person B's hatched effort bar starts at considerable effort, and a slider below the graph can change it from little to very high effort while the outcome stays the same. Conceptual bars without numbers.", "gfx-graph gfx-effort");
  const pid = nid("hatch"), L = 170, R = 600, lv = EFFORT_LEVELS[EFFORT_DEFAULT];
  const bar = (y, len, fill, lab, attr = "") => `<rect x="${L}" y="${y}" width="${len}" height="22" fill="${fill}"${attr ? ` data-b-bar` : ""}/><text x="${L + len + 10}" y="${y + 16}" font-size="12.5" fill="${C.muted}"${attr ? ` data-b-label` : ""}>${lab}</text>`;
  const row = (y, name, effort, hatch, lab) => [`<text x="24" y="${y + 18}" font-size="15" font-weight="650" fill="${C.ink}">${name}</text>`,
    `<text x="24" y="${y + 40}" font-size="12" fill="${C.muted}">Outcome</text>${bar(y + 26, 260, C.ink, "Task completed")}`,
    `<text x="24" y="${y + 74}" font-size="12" fill="${C.muted}">Reported effort</text>${bar(y + 60, effort, hatch ? `url(#${pid})` : C.orange, lab, hatch ? "b" : "")}`].join("");
  return [o, ...r, `<defs><pattern id="${pid}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="${C.orange}"/><line x1="0" y1="0" x2="0" y2="8" stroke="${C.paper}" stroke-width="3"/></pattern></defs>`,
    row(20, "Person A", 110, false, "Moderate effort"), `<line x1="24" x2="${R + 16}" y1="140" y2="140" stroke="${C.rule}"/>`, row(152, "Person B", lv.w, true, lv.label), "</svg>"].join("");
}

// Graphic D: ease and energy matrix
export function matrixGraph() {
  const W = 560, H = 520, x0 = 90, x1 = 530, y0 = 30, y1 = 450, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  const [o, ...r] = open(W, H, "Ease and energy are different",
    "A two-by-two matrix. The horizontal axis runs from feels more difficult on the left to feels easier on the right. The vertical axis runs from drains energy at the bottom to gives energy at the top. Quadrants: top right, easier and energising; bottom right, easier and draining; top left, more difficult and energising; bottom left, more difficult and draining. Difficult activities do not always drain energy.", "gfx-graph");
  const q = (x, y, a, b, fill, key) => `<g data-g="${key}"><rect x="${x}" y="${y}" width="${(x1 - x0) / 2}" height="${(y1 - y0) / 2}" fill="${fill}"/><text x="${x + 22}" y="${y + 40}" font-size="17" font-weight="650" fill="${C.ink}">${tspans([a, b], x + 22, 22)}</text></g>`;
  return [o, ...r,
    q(x0, y0, "More difficult", "and energising", "#F1E3D9", "de"), q(mx, y0, "Easier and", "energising", "#F6DCCD", "ee"),
    q(x0, my, "More difficult", "and draining", "#ECEAE4", "dd"), q(mx, my, "Easier and", "draining", "#F2EFE8", "ed"),
    `<line x1="${x0}" x2="${x1}" y1="${my}" y2="${my}" stroke="${C.ink}" stroke-width="1.5"/><line x1="${mx}" x2="${mx}" y1="${y0}" y2="${y1}" stroke="${C.ink}" stroke-width="1.5"/>`,
    `<path d="M${x0} ${y1 + 26} H${x1}" stroke="${C.muted}" stroke-width="1.2" marker-end="url(#ar)"/>`,
    `<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="${C.muted}"/></marker></defs>`,
    `<text x="${x0}" y="${y1 + 50}" font-size="13" fill="${C.muted}">Feels more difficult</text><text x="${x1}" y="${y1 + 50}" font-size="13" fill="${C.muted}" text-anchor="end">Feels easier</text>`,
    `<path d="M${x0 - 30} ${y1} V${y0}" stroke="${C.muted}" stroke-width="1.2" marker-end="url(#ar)"/>`,
    `<text transform="translate(${x0 - 42} ${y1}) rotate(-90)" font-size="13" fill="${C.muted}">Drains energy</text><text transform="translate(${x0 - 42} ${y0}) rotate(-90)" font-size="13" fill="${C.muted}" text-anchor="end">Gives energy</text>`,
    "</svg>"].join("").replace(/id="ar"/g, `id="ar-${uid}"`).replace(/url\(#ar\)/g, `url(#ar-${uid})`);
}

// Graphic E: both can be true
export function vennGraph() {
  const W = 560, H = 320; const [o, ...r] = open(W, H, "Both can be true",
    "Two overlapping circles. The left circle is labelled gives me energy, the right circle drains my energy, and the shared area both can be true. The same activity may feel energising or draining depending on the circumstances.", "gfx-graph");
  return [o, ...r, `<circle cx="205" cy="160" r="130" fill="${C.orange}" fill-opacity=".16" stroke="${C.orange}" stroke-width="2"/>`,
    `<circle cx="355" cy="160" r="130" fill="${C.green}" fill-opacity=".16" stroke="${C.green}" stroke-width="2" stroke-dasharray="7 5"/>`,
    `<text x="140" y="165" text-anchor="middle" font-size="17" font-weight="650" fill="${C.ink}">${tspans(["Gives me", "energy"], 140, 22)}</text>`,
    `<text x="420" y="165" text-anchor="middle" font-size="17" font-weight="650" fill="${C.ink}">${tspans(["Drains my", "energy"], 420, 22)}</text>`,
    `<text x="280" y="160" text-anchor="middle" font-size="14" font-weight="700" fill="${C.orangeText}">${tspans(["Both can", "be true"], 280, 19)}</text>`, "</svg>"].join("");
}

// Graphic F: three dimensions of discovery
export function dimensionsGraph() {
  const W = 560, H = 420; const [o, ...r] = open(W, H, "One mind. Different dimensions.",
    "Three overlapping circles labelled cognitive landscape, energy and effort, and operating conditions. Where all three meet is the label one mind.", "gfx-graph");
  const c = (x, y, col, dash) => `<circle cx="${x}" cy="${y}" r="120" fill="${col}" fill-opacity=".12" stroke="${col}" stroke-width="2"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
  return [o, ...r, c(280, 140, C.orange), c(210, 260, C.green, "7 5"), c(350, 260, C.ink, "2 4"),
    `<text x="280" y="82" text-anchor="middle" font-size="16" font-weight="650" fill="${C.ink}">${tspans(["Cognitive", "landscape"], 280, 20)}</text>`,
    `<text x="160" y="300" text-anchor="middle" font-size="16" font-weight="650" fill="${C.ink}">${tspans(["Energy and", "effort"], 160, 20)}</text>`,
    `<text x="400" y="300" text-anchor="middle" font-size="16" font-weight="650" fill="${C.ink}">${tspans(["Operating", "conditions"], 400, 20)}</text>`,
    `<text x="280" y="225" text-anchor="middle" font-size="13" font-weight="700" fill="${C.orangeText}">One mind</text>`, "</svg>"].join("");
}

// Graphic G: from self-awareness to relationships
export const FOUR = [
  ["01", "Self-awareness", "Recognising your own patterns, needs and experiences."],
  ["02", "Self-regulation", "Exploring how to manage your attention, energy, responses and operating conditions."],
  ["03", "Other-awareness", "Recognising that other people may experience the same situations differently."],
  ["04", "Other-regulation", "Adapting your communication, collaboration and leadership to support more effective interactions."],
];
export function relationshipsGraph({ dark = false } = {}) {
  const W = 640, H = 460, ink = dark ? C.white : C.ink, mut = dark ? C.onInk : C.muted, ruleC = dark ? "rgba(255,255,255,.25)" : C.rule;
  const [o, ...r] = open(W, H, "From self-awareness to relationships",
    "Four quadrants. Columns: yourself and others. Rows: awareness and regulation. Self-awareness: recognising your own patterns, needs and experiences. Self-regulation: exploring how to manage your attention, energy, responses and operating conditions. Other-awareness: recognising that other people may experience the same situations differently. Other-regulation: adapting your own communication, collaboration and leadership to support more effective interactions. In the centre: understanding creates possibilities. An educational framework, not assessment scores.", "gfx-graph");
  const pos = [[30, 70], [30, 290], [372, 70], [372, 290]];
  const cells = FOUR.map(([n, t, d], i) => { const [x, y] = pos[i]; return `<text x="${x}" y="${y}" font-size="12" font-weight="600" fill="${dark ? C.bright : C.orangeText}">${n}</text><text x="${x}" y="${y + 26}" font-size="19" font-weight="650" fill="${ink}">${esc(t)}</text><text x="${x}" y="${y + 52}" font-size="13" fill="${mut}">${tspans(wrap(d, 31), x, 18)}</text>`; }).join("");
  return [o, ...r, `<text x="30" y="34" font-size="12" letter-spacing="1.5" fill="${mut}">YOURSELF</text><text x="372" y="34" font-size="12" letter-spacing="1.5" fill="${mut}">OTHERS</text>`,
    `<line x1="320" x2="320" y1="50" y2="${H - 20}" stroke="${ruleC}"/><line x1="20" x2="${W - 20}" y1="240" y2="240" stroke="${ruleC}"/>`, cells,
    `<circle cx="320" cy="240" r="52" fill="${dark ? C.ink : C.paper}" stroke="${dark ? C.bright : C.orange}" stroke-width="2"/>`,
    `<text x="320" y="230" text-anchor="middle" font-size="12.5" font-weight="700" fill="${ink}">${tspans(["Understanding", "creates", "possibilities"], 320, 16)}</text>`, "</svg>"].join("");
}

// Graphic H: discovery journey
export function journeyGraph() {
  const W = 760, H = 150, steps = ["Recognition", "Understanding", "Reflection", "Application"];
  const [o, ...r] = open(W, H, "A professional discovery journey", "Four steps in sequence: recognition, understanding, reflection, application.", "gfx-graph");
  const g = steps.map((s, i) => { const x = 40 + i * 190; return `<circle cx="${x + 12}" cy="50" r="12" fill="${i === 3 ? C.orange : C.paper}" stroke="${C.orange}" stroke-width="2"/><text x="${x + 12}" y="55" text-anchor="middle" font-size="12" font-weight="700" fill="${i === 3 ? C.white : C.orangeText}">${i + 1}</text><text x="${x}" y="100" font-size="17" font-weight="650" fill="${C.ink}">${s}</text>${i < 3 ? `<line x1="${x + 32}" x2="${x + 182}" y1="50" y2="50" stroke="${C.ink}" stroke-width="1.5"/><path d="M${x + 176} 45 L${x + 184} 50 L${x + 176} 55" fill="none" stroke="${C.ink}" stroke-width="1.5"/>` : ""}`; }).join("");
  return [o, ...r, g, "</svg>"].join("");
}

// Hidden effort: what is visible and what it takes
export function hiddenEffortGraph() {
  const W = 640, H = 330; const [o, ...r] = open(W, H, "Effort is not always visible",
    "Above a horizontal line, a small block labelled what others may see: the result. Below the line, a larger block labelled what it may take, listing preparation, concentration, self-monitoring and recovery. Conceptual, not to scale.", "gfx-graph gfx-rv");
  const items = ["Preparation", "Concentration", "Self-monitoring", "Recovery afterwards"];
  return [o, ...r, `<text x="24" y="34" font-size="12" letter-spacing="1.5" fill="${C.muted}">WHAT OTHERS MAY SEE</text>`,
    `<rect x="300" y="18" width="180" height="70" fill="${C.ink}"/><text x="390" y="58" text-anchor="middle" font-size="16" font-weight="650" fill="${C.white}">The result</text>`,
    `<line x1="20" x2="${W - 20}" y1="100" y2="100" stroke="${C.ink}" stroke-width="2"/>`,
    `<text x="24" y="130" font-size="12" letter-spacing="1.5" fill="${C.muted}">WHAT IT MAY TAKE</text>`,
    `<rect x="200" y="112" width="380" height="196" fill="${C.orange}" fill-opacity=".14" stroke="${C.orange}" stroke-width="1.5" stroke-dasharray="6 5"/>`,
    items.map((t, i) => `<g class="rv" style="--i:${i}"><text x="${244}" y="${158 + i * 38}" font-size="16" fill="${C.ink}">${esc(t)}</text><rect x="224" y="${148 + i * 38}" width="8" height="8" fill="${C.orange}"/></g>`).join(""), "</svg>"].join("");
}

// Perspective illustrations
export function adhdGraphic() {
  const W = 640, H = 300; const [o, ...r] = open(W, H, "Different activation demands, then sustained engagement",
    "Left: two activities with different activation demands, shown as steps to climb before starting. A routine activity has a taller step than an interesting or urgent activity. Right: once started, engagement with an interesting activity can stay high and be hard to interrupt. Conceptual, without numbers.", "gfx-graph");
  const step = (x, h, lab, key) => `<g data-g="${key}"><path d="M${x} 220 H${x + 40} V${220 - h} H${x + 110}" fill="none" stroke="${C.ink}" stroke-width="2"/><circle cx="${x + 10}" cy="212" r="7" fill="${C.orange}"/><text x="${x}" y="248" font-size="12.5" fill="${C.muted}">${tspans(wrap(lab, 18), x, 16)}</text></g>`;
  return [o, ...r, `<text x="24" y="34" font-size="12" letter-spacing="1.5" fill="${C.muted}">GETTING STARTED</text>`,
    step(24, 40, "Interesting or urgent activity", "engaging"), step(160, 120, "Routine activity", "routine"),
    `<line x1="320" x2="320" y1="24" y2="276" stroke="${C.rule}"/>`,
    `<g data-g="engaging"><text x="344" y="34" font-size="12" letter-spacing="1.5" fill="${C.muted}">ONCE ENGAGED</text>`,
    `<path d="M344 220 L380 120 L420 80 L470 74 L520 78 L560 72 L600 76" fill="none" stroke="${C.orange}" stroke-width="3" stroke-linejoin="miter"/>`,
    `<line x1="344" x2="610" y1="220" y2="220" stroke="${C.ink}" stroke-width="1.5"/><text x="344" y="240" font-size="12" fill="${C.muted}">Time</text>`,
    `<text x="430" y="112" font-size="12.5" fill="${C.ink}">Deep engagement,</text><text x="430" y="130" font-size="12.5" fill="${C.ink}">sometimes hard to interrupt</text></g>`, "</svg>"].join("");
}
export function autismGraphic() {
  const W = 640, H = 300; const [o, ...r] = open(W, H, "The same task in two environments",
    "Two panels show the same task, writing a report, at a desk. In the left panel, several competing demands surround the desk: sound, bright light, movement and notifications. In the right panel, there are fewer competing demands. Conceptual, not a measurement.", "gfx-graph");
  const desk = (x) => `<rect x="${x + 80}" y="170" width="140" height="8" fill="${C.ink}"/><rect x="${x + 120}" y="140" width="60" height="30" fill="none" stroke="${C.ink}" stroke-width="2"/><text x="${x + 150}" y="205" text-anchor="middle" font-size="12.5" fill="${C.muted}">Writing a report</text>`;
  const busy = [
    `<path d="M40 90 q10 -12 0 -24 M52 98 q16 -20 0 -40 M64 106 q22 -28 0 -56" fill="none" stroke="${C.orange}" stroke-width="2"/>`,
    `<circle cx="250" cy="70" r="12" fill="none" stroke="${C.orange}" stroke-width="2"/>` + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const rad = (a * Math.PI) / 180; return `<line x1="${250 + 17 * Math.cos(rad)}" y1="${70 + 17 * Math.sin(rad)}" x2="${250 + 25 * Math.cos(rad)}" y2="${70 + 25 * Math.sin(rad)}" stroke="${C.orange}" stroke-width="2"/>`; }).join(""),
    `<path d="M70 150 h40 m-8 -6 l8 6 l-8 6" fill="none" stroke="${C.orange}" stroke-width="2"/><path d="M230 120 h40 m-32 -6 l-8 6 l8 6" fill="none" stroke="${C.orange}" stroke-width="2"/>`,
    `<rect x="150" y="60" width="28" height="22" fill="none" stroke="${C.orange}" stroke-width="2"/><circle cx="178" cy="60" r="5" fill="${C.orange}"/>`,
  ].join("");
  return [o, ...r, `<g data-g="busy"><text x="24" y="34" font-size="12" letter-spacing="1.5" fill="${C.muted}">MANY COMPETING DEMANDS</text>`, desk(0), busy,
    `<text x="24" y="262" font-size="12" fill="${C.muted}">Sound, light, movement, notifications</text></g>`,
    `<line x1="320" x2="320" y1="24" y2="276" stroke="${C.rule}"/>`,
    `<g data-g="quiet"><text x="344" y="34" font-size="12" letter-spacing="1.5" fill="${C.muted}">FEWER COMPETING DEMANDS</text>`, desk(320),
    `<rect x="470" y="60" width="28" height="22" fill="none" stroke="${C.green}" stroke-width="2"/>`,
    `<text x="344" y="262" font-size="12" fill="${C.muted}">A quieter, more predictable space</text></g>`, "</svg>"].join("");
}
export function dyslexiaGraphic() {
  const W = 660, H = 300; const [o, ...r] = open(W, H, "The same information in three formats",
    "Three panels present the same information: as dense written text, as a spoken explanation shown as a sound wave, and as a structured visual diagram with three connected boxes. The format can change how much effort the same information takes. Not a preference test.", "gfx-graph");
  const lines = Array.from({ length: 9 }, (_, i) => `<rect x="24" y="${66 + i * 16}" width="${170 - (i % 3) * 18}" height="6" fill="${C.ink}" fill-opacity=".55"/>`).join("");
  const wave = Array.from({ length: 26 }, (_, i) => { const h = 10 + Math.abs(Math.sin(i * 0.9)) * 46; return `<rect x="${244 + i * 7}" y="${130 - h / 2}" width="4" height="${h}" fill="${C.orange}"/>`; }).join("");
  const box = (x, y, t) => `<rect x="${x}" y="${y}" width="74" height="34" fill="${C.paper}" stroke="${C.ink}" stroke-width="1.6"/><text x="${x + 37}" y="${y + 22}" text-anchor="middle" font-size="12" fill="${C.ink}">${t}</text>`;
  const hd = (t, i) => `<text x="${24 + i * 220}" y="34" font-size="12" letter-spacing="1.5" fill="${C.muted}">${t}</text>`;
  return [o, ...r, `<g data-g="text">${hd("DENSE TEXT", 0)}${lines}</g>`, `<line x1="212" x2="212" y1="24" y2="276" stroke="${C.rule}"/>`, `<g data-g="spoken">${hd("SPOKEN", 1)}${wave}</g>`, `<line x1="432" x2="432" y1="24" y2="276" stroke="${C.rule}"/>`,
    `<g data-g="visual">${hd("STRUCTURED VISUAL", 2)}`, box(456, 64, "Idea"), box(560, 64, "Reason"), box(508, 160, "Action"),
    `<path d="M530 81 H560 M493 98 L530 160 M597 98 L560 160" stroke="${C.orange}" stroke-width="1.8" fill="none"/></g>`,
    `<text x="24" y="262" font-size="12.5" fill="${C.muted}">Same information. Different formats.</text>`, "</svg>"].join("");
}
export function giftedGraphic() {
  const W = 640, H = 320, items = [["An area of advanced ability", 7], ["Everyday organisation", 3], ["Routine tasks", 2], ["Explaining ideas", 5], ["Practical tasks", 4], ["Managing time", 3]];
  const [o, ...r] = open(W, H, "An uneven profile: advanced ability in one area, ordinary or harder experiences elsewhere",
    "Six horizontal bars for illustrative areas. The first, an area of advanced ability, is the longest. The others, everyday organisation, routine tasks, explaining ideas, practical tasks and managing time, are of ordinary or shorter length. Illustrative only. Not an identification tool and not a measure of ability.", "gfx-graph gfx-rv");
  const b = items.map(([t, v], i) => `<text x="24" y="${46 + i * 44}" font-size="13.5" fill="${C.ink}">${esc(t)}</text><rect class="grow" style="--i:${i}" x="240" y="${32 + i * 44}" width="${v * 52}" height="18" fill="${i === 0 ? C.orange : C.greyLight}"/>`).join("");
  return [o, ...r, b, `<line x1="240" x2="240" y1="22" y2="296" stroke="${C.ink}"/>`, `<text x="240" y="312" font-size="11.5" fill="${C.muted}">Illustrative. Not an identification tool.</text>`, "</svg>"].join("");
}
export function overlapGraphic() {
  const W = 560, H = 400; const [o, ...r] = open(W, H, "Overlapping perspectives",
    "Four circles of equal size labelled ADHD, autism, dyslexia and giftedness overlap with each other around a shared centre. Sizes and overlaps are not to scale and do not show how common any experience is.", "gfx-graph");
  const cs = [[220, 160, "ADHD", C.orange, ""], [340, 160, "Autism", C.ink, "2 4"], [220, 250, "Dyslexia", C.green, "7 5"], [340, 250, "Giftedness", C.grey, "10 4 2 4"]];
  const lab = [[150, 104], [410, 104], [150, 318], [410, 318]];
  return [o, ...r, cs.map(([x, y, t, col, d]) => `<circle data-g="${t.toLowerCase().replace("giftedness", "gifted")}" cx="${x}" cy="${y}" r="100" fill="${col}" fill-opacity=".08" stroke="${col}" stroke-width="2"${d ? ` stroke-dasharray="${d}"` : ""}/>`).join(""),
    cs.map(([, , t], i) => `<text data-g="${t.toLowerCase().replace("giftedness", "gifted")}" x="${lab[i][0]}" y="${lab[i][1]}" text-anchor="middle" font-size="16" font-weight="650" fill="${C.ink}">${t}</text>`).join(""),
    `<text x="280" y="384" text-anchor="middle" font-size="11.5" fill="${C.muted}">Not to scale. Overlaps do not show prevalence.</text>`, "</svg>"].join("");
}

// About page: how the three names relate
export function relationMapGraph() {
  const W = 640, H = 300; const [o, ...r] = open(W, H, "How Neurodisruptors, the Non-Linear Operating System and My Spiky Profile relate",
    "Neurodisruptors, the umbrella brand, sits at the top. It publishes the Non-Linear Operating System, a conceptual framework and book, on the left. My Spiky Profile, the personal discovery experience, sits on the right and is informed by the framework.", "gfx-graph gfx-rv");
  const box = (x, y, w, t1, t2, fill, ink) => `<g class="rv" style="--i:${x > 300 ? 2 : x > 100 ? 1 : 0}"><rect x="${x}" y="${y}" width="${w}" height="74" fill="${fill}" stroke="${C.ink}" stroke-width="1.5"/><text x="${x + w / 2}" y="${y + 33}" text-anchor="middle" font-size="16" font-weight="700" fill="${ink}">${t1}</text><text x="${x + w / 2}" y="${y + 55}" text-anchor="middle" font-size="12.5" fill="${ink}">${t2}</text></g>`;
  return [o, ...r,
    `<path class="cx" pathLength="1" d="M320 94 V130 H150 V176" fill="none" stroke="${C.orange}" stroke-width="2.5"/>`,
    `<path class="cx" pathLength="1" d="M300 213 H340" fill="none" stroke="${C.orange}" stroke-width="2.5" marker-end="url(#rm-a)"/>`,
    `<path class="cx" pathLength="1" d="M320 94 V130 H490 V176" fill="none" stroke="${C.grey}" stroke-width="2" stroke-dasharray="6 5"/>`,
    `<defs><marker id="rm-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="${C.orange}"/></marker></defs>`,
    box(210, 20, 220, "Neurodisruptors", "The umbrella brand", C.ink, C.white),
    box(30, 176, 270, "Non-Linear Operating System", "The framework and the book", C.paper, C.ink),
    box(340, 176, 270, "My Spiky Profile", "The personal discovery experience", C.paper, C.ink),
    `<text x="320" y="204" text-anchor="middle" font-size="11" fill="${C.muted}">informs</text>`,
    `<text x="320" y="282" text-anchor="middle" font-size="11.5" fill="${C.muted}">Conceptual relationship, not an organisation chart.</text>`, "</svg>"].join("");
}

// Small line icons (decorative, aria-hidden)
const I = (body, w = 56) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 48" class="ico" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
export const ICONS = {
  connect: I(`<circle cx="8" cy="12" r="4"/><circle cx="30" cy="8" r="4"/><circle cx="46" cy="28" r="4"/><circle cx="18" cy="38" r="4"/><path d="M12 13 L26 9 M33 11 L43 25 M42 30 L22 37 M10 16 L16 34"/>`),
  steps: I(`<path d="M6 40 H18 V30 H30 V20 H42 V10 H50"/><path d="M42 34 l6 6 m0 -6 l-6 6" />`),
  focus: I(`<circle cx="28" cy="24" r="18"/><circle cx="28" cy="24" r="10"/><circle cx="28" cy="24" r="3" fill="currentColor"/>`),
  begin: I(`<path d="M6 24 H34"/><path d="M28 16 l8 8 l-8 8"/><path d="M44 8 V40" stroke-dasharray="3 4"/>`),
  clarity: I(`<path d="M4 30 C12 6 18 42 26 18 S36 40 40 24"/><path d="M40 24 H52"/>`),
  details: I(`<circle cx="10" cy="12" r="2"/><circle cx="26" cy="20" r="2"/><circle cx="44" cy="10" r="2"/><circle cx="16" cy="36" r="2"/><circle cx="38" cy="34" r="2"/><path d="M50 40 l-6 -6" stroke-dasharray="2 3"/>`),
  room: I(`<circle cx="14" cy="16" r="5"/><circle cx="42" cy="16" r="5"/><path d="M6 38 q8 -12 16 0 M34 38 q8 -12 16 0"/><path d="M22 14 q6 -6 12 0" stroke-dasharray="2 3"/>`),
  stimulation: I(`<circle cx="28" cy="24" r="6"/><path d="M28 6 V12 M28 36 V42 M10 24 H16 M40 24 H46 M15 11 l4 4 M37 33 l4 4 M41 11 l-4 4 M19 33 l-4 4"/>`),
  pressure: I(`<path d="M30 4 L16 28 H28 L22 44 L42 18 H30 Z"/>`),
  depleted: I(`<rect x="6" y="14" width="40" height="20" rx="2"/><path d="M48 20 V28"/><rect x="10" y="18" width="7" height="12" fill="currentColor" stroke="none"/>`),
  capable: I(`<path d="M4 40 L20 16 L28 26 L38 6 L52 40 Z"/>`),
  sustain: I(`<path d="M4 40 L52 12"/><circle cx="18" cy="32" r="3" fill="currentColor"/><path d="M24 40 H52" stroke-dasharray="2 4"/>`),
  adhd: I(`<path d="M4 34 L12 18 L20 30 L28 8 L36 28 L44 16 L52 22"/><circle cx="28" cy="8" r="3" fill="currentColor"/>`),
  autism: I(`<rect x="8" y="8" width="40" height="32" rx="1"/><path d="M8 24 H48 M28 8 V40"/><circle cx="18" cy="16" r="3"/>`),
  dyslexia: I(`<path d="M6 12 H34 M6 20 H28 M6 28 H32 M6 36 H22"/><path d="M40 14 l8 10 l-8 10"/>`),
  gifted: I(`<path d="M8 40 V30 M18 40 V26 M28 40 V8 M38 40 V28 M48 40 V32"/>`),
  clinical: I(`<rect x="14" y="6" width="28" height="36" rx="3"/><path d="M22 6 V3 H34 V6"/><path d="M28 16 V32 M20 24 H36"/>`),
  variation: I(`<circle cx="14" cy="24" r="9"/><circle cx="28" cy="24" r="9"/><circle cx="42" cy="24" r="9"/>`),
  nodes: I(`<circle cx="8" cy="10" r="4"/><circle cx="20" cy="38" r="4"/><circle cx="32" cy="18" r="4"/><circle cx="44" cy="36" r="4"/><circle cx="52" cy="8" r="3"/><path d="M11 14 L18 34 M23 35 L30 22 M35 21 L42 32 M46 32 L51 11"/>`),
  branch: I(`<path d="M6 24 H20 C28 24 28 10 38 10 H50 M20 24 C28 24 28 38 38 38 H50"/><circle cx="6" cy="24" r="3" fill="currentColor"/><circle cx="50" cy="10" r="3"/><circle cx="50" cy="38" r="3"/>`),
  peaks: I(`<path d="M4 40 L14 14 L22 34 L32 6 L42 36 L52 20"/>`),
  activate: I(`<path d="M6 42 V34 H16 V26 H26 V18 H36 V10 H50"/><circle cx="6" cy="34" r="3" fill="currentColor"/>`),
  wave: I(`<path d="M4 24 C10 6 16 6 22 24 S34 42 40 24 S48 8 52 24"/>`),
  rings: I(`<circle cx="28" cy="24" r="4" fill="currentColor"/><circle cx="28" cy="24" r="11"/><circle cx="28" cy="24" r="19" stroke-dasharray="3 4"/>`),
  flow: I(`<rect x="4" y="16" width="14" height="16"/><rect x="38" y="6" width="14" height="14"/><rect x="38" y="30" width="14" height="14"/><path d="M18 24 H28 M28 13 V37 M28 13 H38 M28 37 H38"/>`),
  hidden: I(`<path d="M4 18 H52"/><rect x="20" y="6" width="16" height="8" fill="currentColor" stroke="none"/><rect x="12" y="24" width="32" height="18" stroke-dasharray="3 3"/>`),
  sliders: I(`<path d="M6 12 H50 M6 24 H50 M6 36 H50"/><circle cx="18" cy="12" r="4" fill="var(--paper)"/><circle cx="38" cy="24" r="4" fill="var(--paper)"/><circle cx="26" cy="36" r="4" fill="var(--paper)"/>`),
};

// Approved logo: five-node symbol (geometry and outlined wordmark generated by tools/make-logos.py)
import { LOGO } from "./logo-data.mjs";
export function symbolSVG(col, k = 1, ox = 0, oy = 0) {
  const pts = LOGO.nodes.map(([x, y]) => `${(x * k + ox).toFixed(1)},${(y * k + oy).toFixed(1)}`).join(" ");
  return `<polyline points="${pts}" fill="none" stroke="${col}" stroke-width="${(LOGO.sw * k).toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"/>` +
    LOGO.nodes.map(([x, y]) => `<circle cx="${(x * k + ox).toFixed(1)}" cy="${(y * k + oy).toFixed(1)}" r="${(LOGO.r * k).toFixed(2)}" fill="${col}"/>`).join("");
}
export function logoGroup({ my, accent, x = 0, y = 0, h = 20 }) { // full logo as an SVG group, height h
  const k = h / (LOGO.height), P = LOGO.paths;
  return { w: LOGO.width * k, g: `<g transform="translate(${x} ${y}) scale(${k.toFixed(5)})">${symbolSVG(accent)}<path fill="${my}" d="${P.my}"/><path fill="${accent}" d="${P.spiky}"/><path fill="${my}" d="${P.profile}"/></g>` };
}
export function markSVG({ bg = C.ink, line = C.bright, size = 64, rounded = 12 } = {}) {
  const k = 48 / LOGO.symbolW, h = LOGO.symbolH * k;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}">${bg ? `<rect width="64" height="64" rx="${rounded}" fill="${bg}"/>` : ""}${symbolSVG(line, k * 0.97, 8 + 1, 32 - h / 2 + 1)}</svg>`;
}

// ---------- Export versions (downloads) ----------
function exportFrame({ W, H, title, sub, body, foot, legend = "", dark = false }) {
  const bg = dark ? C.ink : C.paper, ink = dark ? C.white : C.ink, mut = dark ? C.onInk : C.muted;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${FONT}"><title>${esc(title)}</title>
<rect width="${W}" height="${H}" fill="${bg}"/>
<text x="60" y="78" font-size="40" font-weight="700" letter-spacing="-0.5" fill="${ink}">${esc(title)}</text>
<text x="60" y="118" font-size="19" fill="${mut}">${tspans(wrap(sub, 110), 60, 26)}</text>
${legend}${body}
<text x="60" y="${H - 70}" font-size="14.5" fill="${mut}">${tspans(wrap(foot, 150), 60, 20)}</text>
<line x1="60" x2="${W - 60}" y1="${H - 34}" y2="${H - 34}" stroke="${dark ? "rgba(255,255,255,.25)" : C.rule}"/>
${logoGroup({ my: ink, accent: dark ? C.bright : C.orange, x: 60, y: H - 28, h: 18 }).g}
<text x="${W - 60}" y="${H - 12}" font-size="14" fill="${mut}" text-anchor="end">myspikyprofile.com · Illustrative graphic, not personal results</text></svg>`;
}
function embedInline(svg, x, y, w) { // place an inline graphic inside an export canvas
  const vb = svg.match(/viewBox="0 0 (\d+) (\d+)"/); const [vw, vh] = [+vb[1], +vb[2]];
  const inner = svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "").replace(/<title[^>]*>.*?<\/title><desc[^>]*>.*?<\/desc>/, "");
  return { g: `<g transform="translate(${x} ${y}) scale(${w / vw})">${inner}</g>`, h: (vh * w) / vw };
}
function labelsBlock(x0, x1, y, dark) {
  return ACTIVITIES.map((a, i) => { const x = x0 + (i * (x1 - x0)) / 7; return `<text x="${x}" y="${y}" text-anchor="middle" font-size="13" fill="${dark ? C.onInk : C.ink}">${tspans(wrap(a, 16), x, 17)}</text>`; }).join("");
}
export function exportSpiky() {
  const W = 1200, H = 760, x0 = 120, x1 = 1110, y0 = 210, y1 = 520;
  const { sx, sy, grid } = plot({ x0, x1, y0, y1 });
  const legend = `<line x1="60" x2="100" y1="168" y2="168" stroke="${C.grey}" stroke-width="2.5" stroke-dasharray="7 5"/><text x="110" y="173" font-size="16" fill="${C.ink}">Relatively even profile</text>
<line x1="330" x2="370" y1="168" y2="168" stroke="${C.orange}" stroke-width="3"/><circle cx="350" cy="168" r="5" fill="${C.orange}"/><text x="380" y="173" font-size="16" fill="${C.ink}">Spiky Profile</text>`;
  const body = grid + yTitle(x0, y0, y1) +
    series(EVEN, sx, sy, { colour: C.grey, dash: "7 5", marker: "square", width: 2.5 }) + series(SPIKY, sx, sy, { colour: C.orange, marker: "circle" }) +
    labelsBlock(x0, x1, y1 + 50, false);
  return exportFrame({ W, H, title: "Every mind has its own shape.", sub: "Different cognitive activities can feel very different within the same mind. Scale from 1, feels more demanding, to 7, feels easier.", legend, body,
    foot: "Illustrative patterns, not population averages or diagnostic profiles. The lines connect separate cognitive activities as a visual guide." });
}
function yTitle(x0, y0, y1) { return `<text transform="translate(${x0 - 50} ${(y0 + y1) / 2}) rotate(-90)" text-anchor="middle" font-size="13" fill="${C.muted}">1 feels more demanding · 7 feels easier</text>`; }
export function exportConditions() {
  const W = 1200, H = 760, x0 = 120, x1 = 1110, y0 = 210, y1 = 520;
  const { sx, sy, grid } = plot({ x0, x1, y0, y1 });
  const st = [["natural", C.orange, "", "circle"], ["supported", C.green, "9 5", "square"], ["overloaded", C.ink, "2 5", "circle"]];
  const legend = st.map(([k, col, d], i) => `<line x1="${60 + i * 230}" x2="${100 + i * 230}" y1="168" y2="168" stroke="${col}" stroke-width="3"${d ? ` stroke-dasharray="${d}"` : ""}/><text x="${110 + i * 230}" y="173" font-size="16" fill="${C.ink}">${STATES[k].label}</text>`).join("");
  const body = grid + yTitle(x0, y0, y1) + st.map(([k, col, d, m]) => series(STATES[k].values, sx, sy, { colour: col, dash: d, marker: m, width: 2.5 })).join("") + labelsBlock(x0, x1, y1 + 50, false);
  return exportFrame({ W, H, title: "Same mind. Different conditions.", sub: "How you operate can change with your environment, energy, interest, sleep, pressure and available support. Scale from 1, feels more demanding, to 7, feels easier.", legend, body,
    foot: "Conceptual illustration of operating variability. Actual experiences differ between people and situations. Support does not produce a guaranteed improvement." });
}
export function exportConditionState(k) { // one state, with the Natural line as a dashed reference unless k is natural
  const W = 1200, H = 760, x0 = 120, x1 = 1110, y0 = 210, y1 = 520, st = STATES[k];
  const { sx, sy, grid } = plot({ x0, x1, y0, y1 });
  const legend = `<line x1="60" x2="100" y1="168" y2="168" stroke="${C.orange}" stroke-width="3"/><circle cx="80" cy="168" r="5" fill="${C.orange}"/><text x="110" y="173" font-size="16" fill="${C.ink}">${st.label}</text>` +
    (k === "natural" ? "" : `<line x1="290" x2="330" y1="168" y2="168" stroke="${C.grey}" stroke-width="2.5" stroke-dasharray="7 5"/><text x="340" y="173" font-size="16" fill="${C.ink}">Natural, for reference</text>`);
  const body = grid + yTitle(x0, y0, y1) + (k === "natural" ? "" : series(STATES.natural.values, sx, sy, { colour: C.grey, dash: "7 5", marker: "square", width: 2.5 })) + series(st.values, sx, sy, { colour: C.orange, marker: "circle", width: 3 }) + labelsBlock(x0, x1, y1 + 50, false);
  return exportFrame({ W, H, title: `Same mind. ${st.label} conditions.`, sub: st.text + " Scale from 1, feels more demanding, to 7, feels easier.", legend, body,
    foot: "Conceptual illustration of operating variability. Actual experiences differ between people and situations. Support does not produce a guaranteed improvement." });
}
export function exportSimple(fn, title, sub, foot, w = 860) {
  const W = 1200, H = 900, svg = fn(); const { g, h } = embedInline(svg, (W - w) / 2, 190, w);
  return exportFrame({ W, H: Math.max(H, Math.round(190 + h + 150)), title, sub, body: g, foot });
}

// Reflection worksheet (template resource). Blank for hand use, or filled with a fictional example. No scoring.
export function exportWorksheet(example = false) {
  const W = 1200, H = 900, x0 = 500, dx = 62, ex = [940, 1000, 1060], filled = SPIKY, energy = [0, 2, 0, 1, 0, 2, 0, 2];
  const head = [1, 2, 3, 4, 5, 6, 7].map((n, i) => `<text x="${x0 + i * dx}" y="196" text-anchor="middle" font-size="15" font-weight="650" fill="${C.ink}">${n}</text>`).join("")
    + `<text x="${x0}" y="170" font-size="13.5" fill="${C.muted}">1 feels more demanding</text><text x="${x0 + 6 * dx}" y="170" font-size="13.5" text-anchor="end" fill="${C.muted}">7 feels easier</text>`
    + ["Gives", "Neutral", "Drains"].map((t, i) => `<text x="${ex[i]}" y="196" text-anchor="middle" font-size="13.5" fill="${C.muted}">${t}</text>`).join("")
    + `<text x="${ex[0] - 11}" y="170" font-size="13.5" fill="${C.muted}">Energy</text>`;
  const rows = ACTIVITIES.map((a, r) => {
    const y = 250 + r * 64, circles = [1, 2, 3, 4, 5, 6, 7].map((n, i) => `<circle cx="${x0 + i * dx}" cy="${y}" r="17" fill="${example && filled[r] === n ? C.orange : C.white}" stroke="${example && filled[r] === n ? C.orange : C.greyLight}" stroke-width="2"/>`).join("");
    const boxes = ex.map((x, i) => `<rect x="${x - 11}" y="${y - 11}" width="22" height="22" rx="3" fill="${example && energy[r] === i ? C.ink : C.white}" stroke="${C.greyLight}" stroke-width="2"/>`).join("");
    return `<line x1="60" x2="${W - 60}" y1="${y + 32}" y2="${y + 32}" stroke="${C.rule}"/><text x="60" y="${y + 6}" font-size="18" font-weight="560" fill="${C.ink}">${esc(r + 1 + ". " + a)}</text>${circles}${boxes}`;
  }).join("");
  const line = example ? `<polyline points="${filled.map((v, r) => `${x0 + (v - 1) * dx},${250 + r * 64}`).join(" ")}" fill="none" stroke="${C.orange}" stroke-width="2" stroke-opacity=".45"/>` : "";
  return exportFrame({ W, H, title: example ? "Reflection worksheet: fictional example" : "Spiky Profile reflection worksheet",
    sub: example ? "An invented example. Each row shows how one imaginary person might mark the same eight activities." : "For each activity, mark how it usually feels to you, then how it affects your energy. There are no right answers and nothing is scored.",
    body: head + line + rows, foot: "A personal reflection tool. It does not diagnose, confirm or rule out any condition, and it does not measure cognitive ability. Use it on paper, or discover your own profile at myspikyprofile.com." });
}
