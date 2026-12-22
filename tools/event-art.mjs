// Final iteration (22 Dec 2026): original abstract cover art for the three public sessions. Metaphors only: not assessment
// results, not data, no people. Drawn as SVG, rendered to WebP (480/800/1200, 16:9) and to 1200 x 630 PNG social cards by
// the export step. Text sits inside the art, so the page alt text describes the motif only.
import { C, logoGroup } from "./graphics.mjs";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const FONT = "Inter, 'Helvetica Neue', Arial, sans-serif";
const TEAL = "#8FBFAE", CLAY = "#E8A06B", SALMON = "#F2A99B";
export const ART = {
  "adhd-leadership-master-your-energy-not-your-time": { date: "13 JAN 2027", title: ["Master", "your energy"], accent: CLAY, alt: "Cover art for the session: five vertical bars of uneven height on a dark background, a metaphor for energy that varies.", motif: (x, y, w, h) => { const v = [.2, .55, .34, .9, .5], bw = w / 9; return v.map((k, i) => `<rect x="${x + i * bw * 1.8}" y="${y + h * (1 - k)}" width="${bw}" height="${h * k}" rx="6" fill="${CLAY}"/>`).join("") + `<line x1="${x - 10}" x2="${x + w + 10}" y1="${y + h + 8}" y2="${y + h + 8}" stroke="rgba(255,255,255,.4)" stroke-width="2"/>`; } },
  "adhd-neurodivergence-discover-your-spiky-profile": { date: "21 JAN 2027", title: ["Discover your", "Spiky Profile"], accent: TEAL, alt: "Cover art for the session: a line with uneven peaks and valleys across faint guide lines on a dark background, an illustrative metaphor, not data.", motif: (x, y, w, h) => { const pts = [[0, .55], [.2, .15], [.4, .85], [.6, .05], [.8, .65], [1, .35]].map(([a, b]) => [x + a * w, y + b * h]); return [0, .25, .5, .75, 1].map((k) => `<line x1="${x}" x2="${x + w}" y1="${y + k * h}" y2="${y + k * h}" stroke="rgba(255,255,255,.18)" stroke-width="2"/>`).join("") + `<polyline points="${pts.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${TEAL}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>` + pts.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="9" fill="${TEAL}"/>`).join(""); } },
  "adhd-in-women-the-hidden-cost-of-high-performance": { date: "25 JAN 2027", title: ["ADHD in women", "Hidden cost of performance"], accent: SALMON, alt: "Cover art for the session: a steady line labelled visible performance above a jagged line labelled invisible effort, an illustrative metaphor, not data.", motif: (x, y, w, h) => { const top = [[0, .18], [.25, .2], [.5, .15], [.75, .2], [1, .16]].map(([a, b]) => [x + a * w, y + b * h * .4]), low = [[0, .75], [.2, .35], [.4, .9], [.6, .4], [.8, 1], [1, .6]].map(([a, b]) => [x + a * w, y + h * .5 + b * h * .5]); return `<text x="${x}" y="${y - 6}" font-size="20" fill="${SALMON}">VISIBLE PERFORMANCE</text><polyline points="${top.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${SALMON}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${low.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${TEAL}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><text x="${x}" y="${y + h + 30}" font-size="20" fill="${TEAL}">INVISIBLE EFFORT</text>`; } },
};
// W x H canvas: 1200x675 for the page cover, 1200x630 for the social card.
export function eventArtSvg(slug, H = 675, host = "Dr. Sven Mulfinger") {
  const a = ART[slug]; if (!a) return null;
  const lg = logoGroup({ my: "#fff", accent: C.bright, x: 64, y: 44, h: 54 }).g;
  const mh = H - 430;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 ${H}" width="1200" height="${H}" font-family="${FONT}"><rect width="1200" height="${H}" fill="${C.ink}"/>${lg}
<text x="1136" y="84" text-anchor="end" font-size="30" font-weight="750" letter-spacing="1.5" fill="${a.accent}">${esc(a.date)}</text>
${a.motif(430, 150, 706, mh)}
${a.title.map((t, i) => `<text x="64" y="${H - 160 + i * 58}" font-size="${a.title.length > 1 && a.title[1].length > 16 ? 50 : 62}" font-weight="750" fill="#fff">${esc(t)}</text>`).join("")}
<text x="64" y="${H - 52}" font-size="24" font-weight="700" letter-spacing="1.5" fill="${a.accent}">FREE LIVE SESSION / 60 MIN</text>
<text x="1136" y="${H - 52}" text-anchor="end" font-size="22" fill="#D5D8D4">${esc(host)}</text></svg>`;
}
