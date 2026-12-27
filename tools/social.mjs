// Stage 7: social media cards, 1200 x 630. One definition per card, drawn as SVG from the shared graph renderer
// (tools/wave.mjs) and the illustrative values (tools/graphics.mjs). Rendered to PNG by tools/export-png.cjs into
// src/assets/img/social/. The values are the same illustrative values as the site: none is participant data.
import { C, SPIKY, EVEN, STATES, logoGroup, ICONS } from "./graphics.mjs";
import { render, wrap } from "./wave.mjs";
import { ART, eventArtSvg } from "./event-art.mjs";
import { radarSvg } from "./radar.mjs";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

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
  const lg = logoGroup({ my: dark ? "#fff" : C.ink, accent: dark ? C.bright : C.orange, x: 72, y: 46, h: 64 }).g;
  const lines = wrap(head, width, 6), lh = Math.round(size * 1.08), y0 = 228 + (lines.length < 4 ? 22 : 0);
  const h = lines.map((l, i) => `<tspan x="72" dy="${i ? lh : 0}">${esc(l)}</tspan>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630" font-family="${FONT}"><rect width="1200" height="630" fill="${bg}"/>${lg}
<text x="72" y="${y0}" font-size="${size}" font-weight="720" letter-spacing="-1.6" fill="${fg}">${h}</text>
<text x="72" y="574" font-size="${Math.min(34, Math.floor(1056 / (sub.length * 0.53)))}" font-weight="560" fill="${dark ? C.onInk : "#3A3D3A"}">${esc(sub)}</text>${art}</svg>`;
}
const SUB = "Personal discovery. Not a diagnostic assessment.";
const panel = (x, y, w, h, fill, stroke) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="2"` : ""}/>`;

const lines = (x, y, n, w, col, gap = 16, th = 6) => Array.from({ length: n }, (_, i) => `<rect x="${x}" y="${y + i * gap}" width="${i === n - 1 ? w * 0.6 : w}" height="${th}" rx="3" fill="${col}"/>`).join("");

// Stage 11: the three signature cards. Larger logo and type than the shared chrome, one headline, one supporting line,
// one qualification and the attribution, all inside a 72px safe margin and readable when the card is shown at about 500px wide.
const DARK_RADAR = { ink: "#FFFFFF", muted: C.onInk, rule: "rgba(255,255,255,.22)", profile: C.bright, comparison: "#A7ABA8", comparisonSoft: "rgba(255,255,255,.4)", bg: C.ink };
const LIGHT_RADAR = { ink: C.ink, muted: "#4A4D49", rule: "#C9C6BF", profile: C.orange, comparison: "#858884", comparisonSoft: "#A7ABA8", bg: T.paper };
// The same illustrative dataset as the site, drawn by the isolated radar module with no text of its own.
function radarArt({ x, y, size, dark, compare = true }) {
  const svg = radarSvg({ dimensions: ACTIVITIES_CARD, scale: { min: 1, max: 7, rings: [1, 4, 7] }, series: [{ key: "spiky", values: SPIKY, kind: "profile" }, { key: "even", values: EVEN, kind: "comparison" }],
    compare, theme: dark ? DARK_RADAR : LIGHT_RADAR, labelsOn: false, legendOn: false, noteOn: false, ringLabels: false, size: { w: 440, h: 440, cy: 220, R: 200 },
    text: { title: "Radar", desc: "Illustrative Spiky Profile", profileLegend: "", comparisonLegend: "", note: [""] } });
  const inner = svg.slice(svg.indexOf(">") + 1, svg.lastIndexOf("</svg>")).replace(/<title[^>]*>.*?<\/title><desc[^>]*>.*?<\/desc>/, "");
  return `<g transform="translate(${x} ${y}) scale(${(size / 440).toFixed(4)})">${inner}</g>`;
}
const ACTIVITIES_CARD = SPIKY.map((_, i) => `Activity ${i + 1}`);
function heroCard({ bg, dark = false, head, size = 56, width = 20, y0 = 186, support, supportColor, qual, closing, closingY, art }) {
  const fg = dark ? "#fff" : C.ink, mute = dark ? C.onInk : "#4A4D49";
  const lg = logoGroup({ my: dark ? "#fff" : C.ink, accent: dark ? C.bright : C.orange, x: 72, y: 46, h: 62 }).g;
  const lines = wrap(head, width, 6), lh = Math.round(size * 1.1), hh = lines.map((l, i) => `<tspan x="72" dy="${i ? lh : 0}">${esc(l)}</tspan>`).join("");
  const yEnd = y0 + (lines.length - 1) * lh;
  const sup = support ? `<text x="72" y="${yEnd + 70}" font-size="34" font-weight="700" letter-spacing="-.4" fill="${supportColor || (dark ? C.bright : C.orange)}">${esc(support)}</text>` : "";
  const clo = closing ? `<text x="72" y="${closingY ?? yEnd + 70}" font-size="32" font-weight="650" letter-spacing="-.4" fill="${fg}">${esc(closing)}</text>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630" font-family="${FONT}"><rect width="1200" height="630" fill="${bg}"/>${dark ? '<rect width="1200" height="630" fill="url(#g)"/><defs><radialGradient id="g" cx="78%" cy="45%" r="55%"><stop offset="0" stop-color="#2F3633"/><stop offset="1" stop-color="#222625" stop-opacity="0"/></radialGradient></defs>' : ""}${lg}
<text x="72" y="${y0}" font-size="${size}" font-weight="720" letter-spacing="-1.8" fill="${fg}">${hh}</text>${sup}${clo}
<text x="72" y="592" font-size="28" fill="${mute}">${esc(qual)}</text><text x="1128" y="592" font-size="28" font-weight="650" text-anchor="end" fill="${mute}">myspikyprofile.com</text>${art}</svg>`;
}

export const CARDS = [
  { slug: "guide-assessments", path: "/guides/spiky-profile-tests-compared/", alt: "A warm paper card with six equal tiles, each with a simple icon, and the headline: 2026 Spiky Profile test and assessment overview.",
    svg: () => card({ bg: T.paper, head: "Spiky Profile Tests and Assessments Compared", width: 15, size: 56, sub: "Free and paid tools. No rankings.",
      art: ["wave", "peaks", "focus", "sliders", "rings", "clinical"].map((n, i) => `<rect x="${640 + (i % 3) * 170}" y="${190 + Math.floor(i / 3) * 170}" width="150" height="150" rx="14" fill="#fff" stroke="rgba(34,38,37,.18)"/><g transform="translate(${665 + (i % 3) * 170} ${230 + Math.floor(i / 3) * 170}) scale(1.8)" fill="none" stroke="${C.orange}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[n].replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "").replace(/currentColor/g, C.orange).replace(/var\(--paper\)/g, "#fff")}</g>`).join("") }) },
  { slug: "guide-essential", path: "/guides/complete-guide-to-spiky-profiles/", alt: "A warm paper card with an illustrative uneven line and the headline: What is a Spiky Profile? The essential guide.",
    svg: () => card({ bg: T.paper, head: "What is a Spiky Profile?", width: 16, size: 64, sub: "The essential guide. Illustrative profile shown.",
      art: graph({ vals: SPIKY, cmp: EVEN, x: 640, y: 190, w: 500 }) }) },
  { slug: "guide-scientific", path: "/guides/spiky-profile-scientific-evidence/", alt: "A dark card with two illustrative lines that share an average but differ in shape and the headline: Scientific evidence and the limits of assessment.",
    svg: () => card({ bg: T.ink, dark: true, fg: "#fff", head: "Scientific evidence and the limits of assessment", width: 19, size: 52, sub: "A critical narrative review",
      art: graph({ vals: [7, 1, 6, 2, 7, 2, 6, 1], cmp: [4, 4, 5, 3, 4, 5, 3, 4], dark: true, x: 660, y: 190, w: 500 }).replace(/#A7ABA8/g, T.sage) }) },
  { slug: "research", path: "/research/", alt: "A dark card with an orange and a sage line that share the same average but have different shapes, and the headline: Same average. Different patterns. The science behind Spiky Profiles.",
    svg: () => card({ bg: T.ink, dark: true, fg: "#fff", head: "Same average. Different patterns.", width: 17, size: 62, sub: "The science behind Spiky Profiles",
      art: graph({ vals: [7, 1, 6, 2, 7, 2, 6, 1], cmp: [4, 4, 5, 3, 4, 5, 3, 4], dark: true, x: 640, y: 190, w: 520 }).replace(/#A7ABA8/g, T.sage) }) },
  { slug: "home", path: "/", alt: "A dark card with an orange radar chart of an illustrative Spiky Profile and the question: Why can the difficult feel easy, and the easy feel impossible? Discover your Spiky Profile.",
    svg: () => heroCard({ bg: T.ink, dark: true, head: "Why can the difficult feel easy, and the easy feel impossible?", size: 58, width: 19, y0: 206, support: "Discover your Spiky Profile.", qual: "Free personal discovery. Not a diagnostic assessment.",
      art: `${radarArt({ x: 665, y: 72, size: 440, dark: true })}<text x="885" y="548" font-size="26" text-anchor="middle" fill="${C.onInk}">Illustrative Spiky Profile</text>` }) },
  { slug: "what-is-a-spiky-profile", path: "/what-is-a-spiky-profile/", alt: "A warm paper card showing the same illustrative Spiky Profile as a linear graph and as a radar chart, with the headline: Every mind has its own shape. Different strengths. Different challenges.",
    svg: () => { const lin = graph({ vals: SPIKY, cmp: EVEN, x: 100, y: 240, w: 450 }); return heroCard({ bg: T.paper, head: "Every mind has its own shape.", size: 58, width: 30, y0: 172, closing: "Different strengths. Different challenges.", closingY: 548, qual: "Illustrative profiles of perceived ease.",
      art: `<rect x="72" y="208" width="500" height="238" rx="16" fill="#fff" stroke="rgba(34,38,37,.14)"/><rect x="628" y="208" width="500" height="238" rx="16" fill="#fff" stroke="rgba(34,38,37,.14)"/>${lin}${radarArt({ x: 755, y: 213, size: 228, dark: false })}<text x="322" y="480" font-size="26" font-weight="650" text-anchor="middle" fill="${C.ink}">Linear view</text><text x="878" y="480" font-size="26" font-weight="650" text-anchor="middle" fill="${C.ink}">Radar view</text>` }); } },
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
  // Stage 41: page-specific cards for pages that previously shared the generic image.
  { slug: "guide-create", path: "/guides/how-to-create-your-own-spiky-profile/", alt: "A paper card with a printable worksheet and a small profile graph and the headline: How to Create Your Own Spiky Profile. Free worksheets and examples.",
    svg: () => card({ bg: T.paper, head: "How to Create Your Own Spiky Profile", width: 14, size: 60, sub: "Free worksheets and fictional examples.",
      art: `<rect x="650" y="130" width="290" height="390" rx="10" fill="#fff" stroke="${C.ink}" stroke-width="2"/><rect x="678" y="158" width="150" height="16" rx="4" fill="${C.ink}"/>${Array.from({ length: 7 }, (_, i) => `<rect x="678" y="${206 + i * 44}" width="${[200, 150, 190, 130, 210, 160, 180][i]}" height="9" rx="4" fill="rgba(34,38,37,.4)"/><circle cx="${690 + [180, 40, 120, 70, 200, 90, 150][i]}" cy="${240 + i * 44}" r="8" fill="${C.orange}"/><rect x="678" y="${236 + i * 44}" width="230" height="2" fill="#D8D5CE"/>`).join("")}${panel(880, 290, 260, 240, T.terra, C.ink)}${graph({ vals: SPIKY, x: 896, y: 342, w: 228 })}` }) },
  { slug: "guide-examples", path: "/guides/spiky-profile-examples/", alt: "A blue card with two panels showing different illustrative uneven lines and the headline: Different minds. Different shapes. Fictional examples.",
    svg: () => card({ bg: T.blue, head: "Different minds. Different shapes.", width: 14, size: 64, sub: "Fictional examples, not typical profiles.",
      art: `${panel(650, 130, 270, 190, "#fff")}${graph({ vals: SPIKY, x: 664, y: 148, w: 242 })}${panel(880, 250, 270, 190, T.terra, C.ink)}${graph({ vals: [5, 3, 6, 2, 5, 3, 6, 3], x: 894, y: 268, w: 242 })}${panel(650, 380, 270, 150, "#fff")}${graph({ vals: EVEN, x: 664, y: 392, w: 242 })}` }) },
  { slug: "guide-why-difficult", path: "/guides/why-difficult-things-feel-easy/", alt: "A dark card with two illustrative lines for the same task in different conditions and the headline: Why do simple tasks sometimes feel impossible?",
    svg: () => card({ bg: T.ink, dark: true, fg: "#fff", head: "Why do simple tasks sometimes feel impossible?", width: 16, size: 58, sub: "Same task. Different conditions.",
      art: graph({ vals: [6, 2, 6, 3, 6, 4, 5, 2], cmp: [5, 4, 5, 4, 5, 4, 5, 4], dark: true, x: 640, y: 170, w: 520 }) }) },
  { slug: "guides", path: "/guides/", alt: "A sage card with a stack of four guide panels and the headline: Guides to Spiky Profiles.",
    svg: () => card({ bg: T.sage, head: "Guides to Spiky Profiles", width: 14, size: 66, sub: "Practical, evidence-informed and free.",
      art: [0, 1, 2, 3].map((i) => `${panel(660 + (i % 2) * 8, 130 + i * 100, 470, 84, "#fff", i === 0 ? C.ink : null)}<rect x="690" y="${160 + i * 100}" width="${[300, 240, 280, 200][i]}" height="14" rx="5" fill="${C.ink}"/><rect x="690" y="${186 + i * 100}" width="${[380, 330, 360, 300][i]}" height="9" rx="4" fill="rgba(34,38,37,.35)"/><circle cx="1090" cy="${172 + i * 100}" r="14" fill="${C.orange}"/>`).join("") }) },
  { slug: "about", path: "/about/", alt: "A paper card with an illustrative uneven line and the headline: About My Spiky Profile. Who made it and why.",
    svg: () => card({ bg: T.paper, head: "About My Spiky Profile", width: 14, size: 66, sub: "Who made it, and why.",
      art: graph({ vals: SPIKY, cmp: EVEN, x: 640, y: 190, w: 520 }) }) },
  { slug: "faq", path: "/faq/", alt: "A sage card with two answer panels and the headline: Spiky Profile questions, answered.",
    svg: () => card({ bg: T.sage, head: "Spiky Profile questions, answered.", width: 14, size: 62, sub: "Plain answers. Not a diagnostic assessment.",
      art: `${panel(660, 140, 440, 170, "#fff", C.ink)}<text x="690" y="238" font-size="96" font-weight="720" fill="${C.orange}">?</text><rect x="780" y="196" width="280" height="16" rx="6" fill="${C.ink}"/><rect x="780" y="232" width="250" height="10" rx="5" fill="rgba(34,38,37,.35)"/><rect x="780" y="256" width="200" height="10" rx="5" fill="rgba(34,38,37,.35)"/>${panel(700, 340, 440, 170, T.terra)}<rect x="740" y="384" width="300" height="16" rx="6" fill="${C.ink}"/><rect x="740" y="420" width="340" height="10" rx="5" fill="rgba(34,38,37,.4)"/><rect x="740" y="444" width="260" height="10" rx="5" fill="rgba(34,38,37,.4)"/>` }) },
  { slug: "discover", path: "/discover/", alt: "An orange card with a spiky line and the headline: Your discovery starts here.",
    svg: () => card({ bg: T.bright, head: "Your discovery starts here.", width: 16, size: 64, sub: "Free. No email needed. Not a diagnostic assessment.", art: graph({ vals: SPIKY, x: 640, y: 190, w: 520, accent: C.ink }).replace("rgba(34,38,37,.35)", "rgba(34,38,37,.55)") }) },
  // Figure cards, used as branded downloadable social graphics for two illustrations
  { slug: "hidden-effort", path: null, alt: "A terracotta card with two people who reach the same visible result with different reported effort, and the headline: Same result. Different cost. You don’t always see what it takes.",
    svg: () => heroCard({ bg: T.terra, head: "Same result. Different cost.", size: 64, width: 16, y0: 200, closing: "You don’t always see what it takes.", qual: "Conceptual illustration.",
      art: `<rect x="640" y="130" width="488" height="400" rx="16" fill="#fff" stroke="rgba(34,38,37,.14)"/>${[["Person A", 0.32, 150], ["Person B", 0.9, 340]].map(([n, e, y]) => `<text x="672" y="${y + 24}" font-size="26" font-weight="700" fill="${C.ink}">${n}</text><rect x="672" y="${y + 40}" width="424" height="38" rx="8" fill="${C.ink}"/><text x="688" y="${y + 66}" font-size="20" font-weight="600" fill="#fff">Same visible result</text><text x="672" y="${y + 108}" font-size="20" fill="#4A4D49">Reported effort</text><rect x="672" y="${y + 118}" width="424" height="26" rx="8" fill="rgba(34,38,37,.12)"/><rect x="672" y="${y + 118}" width="${Math.round(424 * e)}" height="26" rx="8" fill="${C.orange}"/>`).join("")}` }) },
  { slug: "operating-conditions", path: null, alt: "A dark card with three illustrative profile lines for Natural, Supported and Overloaded conditions and the headline: Same mind. Different conditions.",
    svg: () => card({ bg: T.ink, dark: true, fg: "#fff", head: "Same mind. Different conditions.", width: 16, size: 64, sub: "Illustrative conditions, not personal results.",
      art: graph({ vals: STATES.supported.values, cmp: STATES.natural.values, ref: STATES.overloaded.values, dark: true, x: 640, y: 190, w: 520 }) }) },
];

// Gender and adaptation (13 Dec 2026): one card per language for /guides/gender-masking-and-adaptation/. Only owner-approved strings from
// src/content/gender-adaptation.json: the localized guide title, the comparison caption and the comparison alt text. Same comparison as the page:
// equal visible performance (orange), different illustrative effort, energy and adaptation (ink), no numbers, no gender-coded colours.
const GA = JSON.parse(fs.readFileSync(fileURLToPath(new URL("../src/content/gender-adaptation.json", import.meta.url)), "utf8"));
const GA_LEN = { a: [0.8, 0.3, 0.82, 0.24], b: [0.8, 0.86, 0.26, 0.84] };
function gaArt(l) {
  const L = GA[l].cmp.labels;
  const person = (who, x) => { let y = 170, g = `<text x="${x}" y="${y}" font-size="26" font-weight="700" fill="${C.ink}">${esc(who === "a" ? L[0] : L[1])}</text>`; y += 18;
    L.slice(2).forEach((r, i) => { y += 34; g += `<text x="${x}" y="${y}" font-size="18" fill="${C.ink}">${esc(r)}</text>`; y += 10; g += `<rect x="${x}" y="${y}" width="210" height="16" rx="3" fill="#E6E2D9"/><rect x="${x}" y="${y}" width="${Math.round(210 * GA_LEN[who][i])}" height="16" rx="3" fill="${i === 0 ? C.orange : C.ink}"/>`; y += 16; });
    return g; };
  return `<rect x="640" y="120" width="500" height="380" rx="16" fill="#fff" stroke="rgba(34,38,37,.14)"/>${person("a", 668)}${person("b", 908)}`;
}
for (const [l, seg] of [["en-GB", ""], ["de", "de/"], ["es", "es/"], ["fr", "fr/"]]) CARDS.push({ slug: "gender-masking-and-adaptation" + (seg ? "-" + seg.slice(0, 2) : ""), path: "/" + seg + "guides/gender-masking-and-adaptation/", alt: GA[l].cmp.alt,
  svg: () => card({ bg: T.paper, head: GA[l].research.title, width: 22, size: 40, sub: GA[l].research.navDesc, art: gaArt(l) }) }); // 13 Dec 2026: final article title and navigation description

// Community pillar (21 Dec 2026): campaign cards use the supplied illustrative photograph; the photograph carries no typography, the text is drawn here.
const cmCard = (lines, sub, size) => {
  const lg = logoGroup({ my: "#fff", accent: C.bright, x: 72, y: 46, h: 64 }).g, lh = Math.round(size * 1.1);
  const img = fs.readFileSync(fileURLToPath(new URL("../src/assets/img/community/101-hero-1000.webp", import.meta.url))).toString("base64");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630" font-family="${FONT}"><rect width="1200" height="630" fill="#1b1e1d"/>
<image href="data:image/webp;base64,${img}" x="165" y="45" width="1040" height="585" preserveAspectRatio="xMidYMid slice"/>
<defs><linearGradient id="cmg" x1="0" x2="1"><stop offset="0" stop-color="#1b1e1d" stop-opacity="1"/><stop offset=".78" stop-color="#1b1e1d" stop-opacity="1"/><stop offset="1" stop-color="#1b1e1d" stop-opacity="0"/></linearGradient></defs><rect width="400" height="630" fill="url(#cmg)"/>${lg}
<text x="72" y="236" font-size="${size}" font-weight="720" letter-spacing="-1.4" fill="#fff">${lines.map((l, k) => `<tspan x="72" dy="${k ? lh : 0}">${esc(l)}</tspan>`).join("")}</text>
<text x="72" y="574" font-size="30" font-weight="560" fill="${C.onInk}">${esc(sub)}</text>
<rect x="1016" y="590" width="170" height="40" fill="rgba(27,30,29,.75)"/><text x="1030" y="616" font-size="20" fill="#fff">Illustrative image.</text></svg>`;
};
CARDS.push({ slug: "community", path: "/community/", paths: ["/purpose/", "/community/charter/", "/community/contribute/"], alt: "A dark card with an illustrative group portrait of seven adults and the headline: Different minds. Shared discoveries.", svg: () => cmCard(["Different minds.", "Shared", "discoveries."], "My Spiky Profile community", 44) });
// Round 2 (21 Dec 2026): distinct cards for events, roadmap and commitments. Drawn locally, no photograph, no health or assessment content.
const rd = (arr) => arr.map(([x, y]) => `${x},${y}`).join(" ");
const evDates = [["13 JAN", "Master your energy"], ["21 JAN", "Discover your profile"], ["25 JAN", "ADHD in women"]];
CARDS.push({ slug: "community-events", path: "/community/events/", alt: "A dark card with three dated free live sessions in January 2027 and the headline: Free live sessions on ADHD and energy.",
  svg: () => card({ bg: C.ink, fg: "#fff", dark: true, head: "Free live sessions on ADHD and energy", width: 20, size: 54, sub: "Online, 60 minutes, hosted on Maven",
    art: evDates.map(([d, t], k) => `<rect x="708" y="${118 + k * 128}" width="420" height="108" rx="12" fill="#fff"/><rect x="724" y="${134 + k * 128}" width="96" height="76" rx="8" fill="${C.ink}"/><text x="772" y="${180 + k * 128}" text-anchor="middle" font-size="22" font-weight="750" fill="${C.bright}">${d}</text><text x="836" y="${186 + k * 128}" font-size="27" font-weight="680" fill="${C.ink}">${esc(t)}</text>`).join("") }) });
for (const [sl, a] of Object.entries(ART)) CARDS.push({ slug: `event-${sl}`, path: `/community/events/${sl}/`, alt: `${a.date} free live session cover: ${a.alt.replace(/^Cover art for the session: /, "")}`, svg: () => eventArtSvg(sl, 630) });
CARDS.push({ slug: "community-roadmap", path: "/community/roadmap/", alt: "A light card with four planned steps, from founding to wider impact, and the headline: Building the community in four phases.",
  svg: () => card({ bg: T.sage, head: "Building the community in four phases", width: 20, size: 54, sub: "A planned roadmap, not a promise of dates",
    art: ["Founding", "Pilot", "Member-led", "Wider impact"].map((n, k) => `<rect x="${672 + (k % 2) * 236}" y="${k < 2 ? 190 : 340}" width="216" height="130" rx="12" fill="#fff" stroke="rgba(34,38,37,.18)"/><text x="${690 + (k % 2) * 236}" y="${k < 2 ? 240 : 390}" font-size="26" font-weight="700" fill="${C.ink}">${n}</text><text x="${690 + (k % 2) * 236}" y="${k < 2 ? 282 : 432}" font-size="19" font-weight="700" letter-spacing="1.2" fill="#4A4D49">PLANNED</text>`).join("") }) });
CARDS.push({ slug: "community-impact", path: "/impact/", alt: "A warm card with seven planned commitments shown as a row of seven markers and the headline: Commitments we plan to keep, and report on.",
  svg: () => card({ bg: T.terra, head: "Commitments we plan to keep, and report on", width: 16, size: 52, sub: "Seven planned commitments. Not a certification.",
    art: Array.from({ length: 7 }, (_, k) => `<rect x="${672 + (k % 4) * 118}" y="${k < 4 ? 190 : 330}" width="100" height="120" rx="12" fill="#fff" stroke="rgba(34,38,37,.18)"/><circle cx="${722 + (k % 4) * 118}" cy="${k < 4 ? 240 : 380}" r="18" fill="none" stroke="${C.orange}" stroke-width="5"/><rect x="${690 + (k % 4) * 118}" y="${k < 4 ? 280 : 420}" width="64" height="8" rx="4" fill="${C.ink}"/>`).join("") }) });
// Image SEO (22 Dec 2026): card for the Visual Library. Six neutral tiles with a small line each; no real chart, no data, no person.
const vlLines = [[[0, 30], [20, 6], [40, 26], [60, 10], [80, 28]], [[0, 18], [20, 28], [40, 8], [60, 24], [80, 14]], [[0, 26], [20, 12], [40, 20], [60, 6], [80, 22]]];
CARDS.push({ slug: "visual-library", path: "/visual-library/", alt: "A light card with six small tiles, each showing a different line shape, and the headline: The Spiky Profile Visual Library.",
  svg: () => card({ bg: T.sage, head: "The Spiky Profile Visual Library", width: 16, size: 56, sub: "Examples, diagrams and free worksheets",
    art: Array.from({ length: 6 }, (_, k) => { const x = 672 + (k % 2) * 250, y = 150 + Math.floor(k / 2) * 138, pts = vlLines[k % 3].map(([a, b]) => [x + 30 + a * 2.2, y + 30 + b * 2]);
      return `<rect x="${x}" y="${y}" width="230" height="118" rx="12" fill="#fff" stroke="rgba(34,38,37,.18)"/><polyline points="${rd(pts)}" fill="none" stroke="${C.orange}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>`; }).join("") }) });
CARDS.push({ slug: "community-101", path: "/community/founding-members/", alt: "A dark card with an illustrative group portrait of seven adults and the headline: 101 Different Minds, founding members of the My Spiky Profile community.", svg: () => cmCard(["101", "Different", "Minds"], "Founding members", 60) });
// Book page (26 Dec 2026): the real front cover beside the three promises. No price, offer or retailer is shown.
{
  const cover = fs.readFileSync(fileURLToPath(new URL("../src/assets/book/my-spiky-profile-book-cover-864.webp", import.meta.url))).toString("base64");
  const lg = logoGroup({ my: "#fff", accent: C.bright, x: 72, y: 46, h: 62 }).g;
  // Redesigned 27 Dec 2026: large upright cover, title and subtitle readable at thumbnail size.
  CARDS.push({ slug: "book-cover", path: "/book/", alt: "A dark card with the cover of the book My Spiky Profile by Dr. Sven Mulfinger, the title My Spiky Profile and the subtitle Understanding Neurodivergence Beyond Labels.",
    svg: () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630" font-family="${FONT}"><defs><radialGradient id="bg" cx="76%" cy="50%" r="60%"><stop offset="0" stop-color="#4A3426"/><stop offset="1" stop-color="#222625" stop-opacity="0"/></radialGradient><filter id="sh" x="-30%" y="-20%" width="160%" height="150%"><feDropShadow dx="0" dy="18" stdDeviation="22" flood-color="#000" flood-opacity=".6"/></filter></defs><rect width="1200" height="630" fill="${T.ink}"/><rect width="1200" height="630" fill="url(#bg)"/>${lg}
<text x="72" y="178" font-size="26" font-weight="700" letter-spacing="4" fill="${C.bright}">THE BOOK</text>
<text x="72" y="282" font-size="116" font-weight="760" letter-spacing="-4" fill="#fff">My Spiky</text><text x="72" y="396" font-size="116" font-weight="760" letter-spacing="-4" fill="#fff">Profile<tspan fill="${C.bright}">.</tspan></text>
<text x="72" y="462" font-size="42" font-weight="650" letter-spacing="-.6" fill="${C.bright}">Understanding Neurodivergence</text><text x="72" y="514" font-size="42" font-weight="650" letter-spacing="-.6" fill="${C.bright}">Beyond Labels</text>
<text x="72" y="590" font-size="28" fill="${C.onInk}">By Dr. Sven Mulfinger  |  myspikyprofile.com/book</text>
<image href="data:image/webp;base64,${cover}" x="790" y="38" width="368" height="552" preserveAspectRatio="xMidYMid meet" filter="url(#sh)"/></svg>` });
}
