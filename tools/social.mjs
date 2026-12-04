// Stage 7: social media cards, 1200 x 630. One definition per card, drawn as SVG from the shared graph renderer
// (tools/wave.mjs) and the illustrative values (tools/graphics.mjs). Rendered to PNG by tools/export-png.cjs into
// src/assets/img/social/. The values are the same illustrative values as the site: none is participant data.
import { C, SPIKY, EVEN, STATES, logoGroup } from "./graphics.mjs";
import { render, wrap } from "./wave.mjs";

const FONT = "Inter, 'Helvetica Neue', Arial, sans-serif";
const T = { terra: "#F1D6C5", sage: "#DCE4DA", blue: "#DCE0EB", paper: C.paper, ink: C.ink, orange: C.orange, bright: C.bright, rust: "#943B17" };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Unlabelled graph on a light or dark canvas (no axis and no activity labels: the card carries one headline only).
function graph({ vals, cmp, ref, dark, x, y, w, accent }) {
  const r = render({ layout: "wave", clean: true, fs: 14, tfs: 12, labels: null, yAxis: null, ...(cmp ? { cmp } : {}), ...(ref ? { ref } : {}) }, vals);
  const [, , vw, vh] = r.viewBox.split(" ").map(Number), s = w / vw, line = accent || (dark ? C.bright : C.orange), grey = dark ? "#A7ABA8" : "#858884", bg = dark ? C.ink : "none";
  const css = `.sig-mid{stroke:${dark ? "rgba(245,242,236,.4)" : "rgba(34,38,37,.35)"};stroke-width:1.2;stroke-dasharray:6 7}.sig-line{fill:none;stroke:${line};stroke-width:7;stroke-linejoin:round;stroke-linecap:round}.sig-dot{fill:${line};r:9px}.sig-dot--valley{fill:${dark ? C.ink : "#fff"};stroke:${line};stroke-width:4;r:8px}.sig-cmp__l{fill:none;stroke:${grey};stroke-width:5;stroke-linejoin:round}.sig-cmp__d{fill:${dark ? C.ink : "#fff"};stroke:${grey};stroke-width:3;r:6px}.sig-ref{fill:none;stroke:${dark ? "rgba(245,242,236,.7)" : "rgba(34,38,37,.55)"};stroke-width:4;stroke-dasharray:5 9;stroke-linecap:round}`;
  return `<g transform="translate(${x} ${y}) scale(${s.toFixed(4)})"><style>${css}</style>${r.inner}</g>`;
}
const bars = (rows, x, y, wMax, h, gap, fill, track) => rows.map((v, i) => `<rect x="${x}" y="${y + i * (h + gap)}" width="${wMax}" height="${h}" rx="6" fill="${track}"/><rect x="${x}" y="${y + i * (h + gap)}" width="${(wMax * v).toFixed(1)}" height="${h}" rx="6" fill="${fill}"/>`).join("");

// Card chrome: logo, headline, one short line, art. Everything sits inside a 64px safe margin.
function card({ bg, fg = C.ink, sub, head, art, dark = false, size = 56, width = 22 }) {
  const lg = logoGroup({ my: dark ? "#fff" : C.ink, accent: dark ? C.bright : C.orange, x: 72, y: 58, h: 34 }).g;
  const lines = wrap(head, width, 6), lh = Math.round(size * 1.08), y0 = 200 + (lines.length < 4 ? 30 : 0);
  const h = lines.map((l, i) => `<tspan x="72" dy="${i ? lh : 0}">${esc(l)}</tspan>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630" font-family="${FONT}"><rect width="1200" height="630" fill="${bg}"/>${lg}
<text x="72" y="${y0}" font-size="${size}" font-weight="720" letter-spacing="-1.6" fill="${fg}">${h}</text>
<text x="72" y="568" font-size="22" fill="${dark ? C.onInk : "#4A4D49"}">${esc(sub)}</text>${art}</svg>`;
}
const SUB = "Personal discovery. Not a diagnostic assessment.";
const panel = (x, y, w, h, fill, stroke) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="2"` : ""}/>`;

const lines = (x, y, n, w, col, gap = 16, th = 6) => Array.from({ length: n }, (_, i) => `<rect x="${x}" y="${y + i * gap}" width="${i === n - 1 ? w * 0.6 : w}" height="${th}" rx="3" fill="${col}"/>`).join("");

export const CARDS = [
  { slug: "research", path: "/research/", alt: "A dark card with an orange and a sage line that share the same average but have different shapes, and the headline: Same average. Different patterns. The science behind Spiky Profiles.",
    svg: () => card({ bg: T.ink, dark: true, fg: "#fff", head: "Same average. Different patterns.", width: 17, size: 62, sub: "The science behind Spiky Profiles",
      art: graph({ vals: [7, 1, 6, 2, 7, 2, 6, 1], cmp: [4, 4, 5, 3, 4, 5, 3, 4], dark: true, x: 640, y: 190, w: 520 }).replace(/#A7ABA8/g, T.sage) }) },
  { slug: "home", path: "/", alt: "A dark card with an orange Spiky Profile graph and the question: Why can the difficult feel easy, and the easy feel impossible?",
    svg: () => card({ bg: T.ink, dark: true, fg: "#fff", head: "Why can the difficult feel easy, and the easy feel impossible?", width: 21, size: 50, sub: "Free personal discovery. Not a diagnostic assessment.", art: graph({ vals: SPIKY, dark: true, x: 640, y: 190, w: 520 }) }) },
  { slug: "what-is-a-spiky-profile", path: "/what-is-a-spiky-profile/", alt: "A sage card comparing a relatively even profile with a Spiky Profile, with the headline: Different strengths. Different challenges. One mind.",
    svg: () => card({ bg: T.sage, head: "Different strengths. Different challenges. One mind.", width: 20, size: 54, sub: "Illustrative profiles. Neither shape is better.", art: graph({ vals: SPIKY, cmp: EVEN, x: 640, y: 190, w: 520 }) }) },
  { slug: "how-it-works", path: "/how-it-works/", alt: "A paper card with three steps in terracotta, sage and blue tiles and the headline: Your experiences. Your patterns. Your profile.",
    svg: () => card({ bg: T.paper, head: "Your experiences. Your patterns. Your profile.", width: 20, size: 54, sub: "Reflect. See. Keep your reports. Free, no email needed.",
      art: [[T.terra, 170], [T.sage, 270], [T.blue, 370]].map(([c, y], i) => `${panel(700, y - 20, 420, 84, c)}<circle cx="750" cy="${y + 22}" r="22" fill="${C.ink}"/><text x="750" y="${y + 30}" font-size="22" font-weight="700" fill="#fff" text-anchor="middle">${i + 1}</text>${lines(800, y + 8, 2, 260, "rgba(34,38,37,.55)", 18, 8)}`).join("") }) },
  { slug: "understand-your-mind", path: "/understand-your-mind/", alt: "A blue card with four overlapping circles and the headline: Explore without reducing yourself to a label.",
    svg: () => card({ bg: T.blue, head: "Explore without reducing yourself to a label.", width: 20, size: 54, sub: "Four educational perspectives. Not a diagnostic assessment.",
      art: `<g fill-opacity=".92"><circle cx="840" cy="250" r="105" fill="${T.terra}" stroke="${C.ink}" stroke-width="2"/><circle cx="960" cy="250" r="105" fill="${T.sage}" stroke="${C.ink}" stroke-width="2"/><circle cx="840" cy="370" r="105" fill="#fff" stroke="${C.ink}" stroke-width="2"/><circle cx="960" cy="370" r="105" fill="${C.bright}" stroke="${C.ink}" stroke-width="2"/></g>` }) },
  { slug: "adhd", path: "/understand-your-mind/adhd/", alt: "A terracotta card with two illustrative lines for the same task in two contexts and the headline: Attention can change with context.",
    svg: () => card({ bg: T.terra, head: "Attention can change with context.", width: 18, size: 58, sub: "A fictional example. There is no single ADHD profile.", art: graph({ vals: [6, 2, 5, 2, 6, 3, 5, 2], cmp: [4, 3.4, 4.2, 3.6, 4, 3.5, 4.1, 3.8], x: 640, y: 190, w: 520 }) }) },
  { slug: "autism", path: "/understand-your-mind/autism/", alt: "A sage card with two panels of bars, the same task in a quiet and a busy environment, and the headline: The task stays the same. The demands change.",
    svg: () => card({ bg: T.sage, head: "The task stays the same. The demands change.", width: 20, size: 54, sub: "A fictional example. There is no single autism profile.",
      art: `${panel(660, 170, 230, 300, "#fff")}${bars([0.85, 0.7, 0.8, 0.75], 684, 200, 182, 38, 28, C.orange, "#ECEEEA")}${panel(910, 170, 230, 300, "#fff")}${bars([0.35, 0.25, 0.45, 0.3], 934, 200, 182, 38, 28, C.orange, "#ECEEEA")}` }) },
  { slug: "dyslexia", path: "/understand-your-mind/dyslexia/", alt: "A blue card with the same instruction shown as dense text, spaced text and audio, and the headline: Same information. Different formats.",
    svg: () => card({ bg: T.blue, head: "Same information. Different formats.", width: 18, size: 58, sub: "A fictional example. Formats can change the effort, not the idea.",
      art: `${panel(660, 190, 150, 250, "#fff")}${lines(680, 216, 11, 110, "rgba(34,38,37,.5)", 18, 6)}${panel(830, 190, 150, 250, "#fff")}${[0, 1, 2].map((i) => `<circle cx="856" cy="${232 + i * 66}" r="9" fill="${C.orange}"/>${lines(878, 227 + i * 66, 2, 78, "rgba(34,38,37,.5)", 16, 6)}`).join("")}${panel(1000, 190, 150, 250, "#fff")}${Array.from({ length: 11 }, (_, i) => `<rect x="${1020 + i * 11}" y="${315 - [18, 40, 62, 30, 78, 50, 70, 26, 56, 34, 16][i] / 2}" width="6" height="${[18, 40, 62, 30, 78, 50, 70, 26, 56, 34, 16][i]}" rx="3" fill="${C.orange}"/>`).join("")}` }) },
  { slug: "giftedness", path: "/understand-your-mind/giftedness/", alt: "A paper card with uneven horizontal bars and the headline: Advanced in places. Uneven in others.",
    svg: () => card({ bg: T.paper, head: "Advanced in places. Uneven in others.", width: 18, size: 58, sub: "A fictional example. There is no single giftedness profile.", art: bars([0.92, 0.42, 0.8, 0.34, 0.88, 0.5], 660, 170, 480, 40, 22, C.orange, "#E7E4DD") }) },
  { slug: "spiky-profile-template", path: "/spiky-profile-template/", alt: "A paper card with a printable reflection worksheet preview and the headline: Free Spiky Profile Template.",
    svg: () => card({ bg: T.paper, head: "Free Spiky Profile Template", width: 16, size: 62, sub: "Printable PDF with a fictional example. No registration.",
      art: `<rect x="700" y="130" width="400" height="400" rx="10" fill="#fff" stroke="${C.ink}" stroke-width="2"/><rect x="730" y="160" width="190" height="14" rx="4" fill="${C.ink}"/>${Array.from({ length: 8 }, (_, i) => `<rect x="730" y="${206 + i * 28}" width="${[200, 150, 190, 130, 210, 160, 180, 140][i]}" height="8" rx="4" fill="rgba(34,38,37,.35)"/><rect x="960" y="${204 + i * 28}" width="110" height="12" rx="6" fill="#EFEDE7"/><circle cx="${970 + [88, 20, 70, 28, 92, 36, 76, 24][i]}" cy="${210 + i * 28}" r="7" fill="${C.orange}"/>`).join("")}` }) },
  { slug: "for-coaches", path: "/for-coaches/", alt: "A blue card with two overlapping profile panels and the headline: A better starting point for conversations.",
    svg: () => card({ bg: T.blue, head: "A better starting point for conversations.", width: 20, size: 54, sub: "For coaches and professionals. A conversation tool, not a test.",
      art: `${panel(660, 170, 300, 190, "#fff")}${graph({ vals: SPIKY, x: 676, y: 190, w: 268 })}${panel(840, 300, 300, 190, T.terra, C.ink)}${graph({ vals: [5, 3, 6, 2, 5, 3, 6, 3], x: 856, y: 320, w: 268 })}` }) },
  { slug: "discover", path: "/discover/", alt: "An orange card with a spiky line and the headline: Your discovery starts here.",
    svg: () => card({ bg: T.bright, head: "Your discovery starts here.", width: 16, size: 64, sub: "Free. No email needed. Not a diagnostic assessment.", art: graph({ vals: SPIKY, x: 640, y: 190, w: 520, accent: C.ink }).replace("rgba(34,38,37,.35)", "rgba(34,38,37,.55)") }) },
  // Figure cards, used as branded downloadable social graphics for two illustrations
  { slug: "hidden-effort", path: null, alt: "A terracotta card with two equal result bars and two different effort bars and the headline: Same result. Different cost.",
    svg: () => card({ bg: T.terra, head: "Same result. Different cost.", width: 16, size: 64, sub: "Conceptual, not to scale. Effort is not always visible.",
      art: `<text x="660" y="196" font-size="18" font-weight="650" letter-spacing="1.4" fill="#4A4D49">THE RESULT</text>${bars([1, 1], 660, 214, 480, 36, 16, C.ink, "rgba(34,38,37,.12)")}<text x="660" y="352" font-size="18" font-weight="650" letter-spacing="1.4" fill="#4A4D49">THE EFFORT</text>${bars([0.3, 0.88], 660, 370, 480, 36, 16, C.orange, "rgba(34,38,37,.12)")}` }) },
  { slug: "operating-conditions", path: null, alt: "A dark card with three illustrative profile lines for Natural, Supported and Overloaded conditions and the headline: Same mind. Different conditions.",
    svg: () => card({ bg: T.ink, dark: true, fg: "#fff", head: "Same mind. Different conditions.", width: 16, size: 64, sub: "Natural, Supported and Overloaded. Illustrative, not personal results.",
      art: graph({ vals: STATES.supported.values, cmp: STATES.natural.values, ref: STATES.overloaded.values, dark: true, x: 640, y: 190, w: 520 }) }) },
];
