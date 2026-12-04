// Isolated radar renderer. One pure function, no imports, no DOM, no network, no dependency on any other file in this
// repository or on any website. It returns a self-contained SVG string, so it can be copied unchanged into another
// project (for example Neurodisruptors.com) and fed that project's own labels and values.
//
// Data contract
//   dimensions  string[]            labels in a fixed order; the order is never changed or sorted here
//   series      [{ key, label, values: (number|null)[], kind: "profile" | "comparison" }]
//                                   values are on the scale min..max; null means "no value": the point is not drawn,
//                                   the outline is broken there and the shape is not filled. A missing value is never
//                                   treated as zero. The renderer calculates nothing (no averages, no totals, no areas).
//   scale       { min, max, rings: number[], low, high }   text for the two ends of the scale
//   compare     boolean             include the "comparison" series (drawn as a restrained grey dashed outline)
//   labelsOn, legendOn, noteOn, ringLabels   booleans to drop text for small decorative uses (default: all on)
//   size        { w, h, cy, R }   optional custom geometry
//   compact     boolean             larger text and a stacked legend for narrow screens
//   theme       { ink, muted, rule, profile, comparison, comparisonSoft, bg }   colours, supplied by the caller
//   text        { title, desc, profileLegend, comparisonLegend, note: [line, line?] }   all wording is supplied by the caller
// The classes "rad-profile" and "rad-cmp" are hooks for show and hide controls. Nothing else is styled from outside.

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const wrapText = (text, max) => { const out = []; let line = ""; for (const w of String(text).split(" ")) { if ((line + " " + w).trim().length > max && line) { out.push(line); line = w; } else line = (line + " " + w).trim(); } if (line) out.push(line); return out; };
const tspans = (lines, x, lh) => lines.map((l, i) => `<tspan x="${x}" dy="${i ? lh : 0}">${esc(l)}</tspan>`).join("");
let uid = 0; const nid = (p) => `${p}-${++uid}`;
const FONT = "Inter, 'Helvetica Neue', Arial, sans-serif";

export function radarSvg({ dimensions, series, scale, compare = true, compact = false, theme, text, className = "gfx-graph", labelsOn = true, legendOn = true, noteOn = true, ringLabels = true, size }) {
  const K = !!compact, n = dimensions.length;
  const W = size ? size.w : K ? 520 : 760, H = size ? size.h : 640, cx = W / 2, cy = size ? size.cy : K ? 360 : 336, R = size ? size.R : K ? 118 : 170;
  const FS = K ? 18 : 15, WR = K ? 11 : 17, LH = K ? 20 : 17, max = scale.max, ang = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
  const pt = (i, v) => [cx + (R * v / max) * Math.cos(ang(i)), cy + (R * v / max) * Math.sin(ang(i))];
  const f1 = (x) => x.toFixed(1), has = (v) => typeof v === "number" && Number.isFinite(v);
  const pts = (vals) => vals.map((v, i) => has(v) ? pt(i, v).map(f1).join(",") : null).filter(Boolean).join(" ");
  const complete = (vals) => vals.length === n && vals.every(has);
  const prof = series.find((s) => s.kind === "profile"), cmp = series.find((s) => s.kind === "comparison");
  const t = nid("t"), d = nid("d");
  const open = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" class="gfx ${className}" role="img" aria-labelledby="${t} ${d}" font-family="${FONT}"><title id="${t}">${esc(text.title)}</title><desc id="${d}">${esc(text.desc)}</desc>`;
  const rings = scale.rings.map((v) => `<circle cx="${cx}" cy="${cy}" r="${(R * v / max).toFixed(1)}" fill="none" stroke="${v === scale.rings[Math.floor(scale.rings.length / 2)] ? theme.comparisonSoft : theme.rule}" stroke-width="1.3"${v === scale.rings[Math.floor(scale.rings.length / 2)] ? ' stroke-dasharray="3 5"' : ""}/>${ringLabels ? `<text x="${cx + 5}" y="${(cy - R * v / max - 4).toFixed(1)}" font-size="13" fill="${theme.muted}">${v}</text>` : ""}`).join("");
  const spokes = dimensions.map((_, i) => { const [x, y] = pt(i, max); return `<line x1="${cx}" y1="${cy}" x2="${f1(x)}" y2="${f1(y)}" stroke="${theme.rule}" stroke-width="1.2"/>`; }).join("");
  const labels = labelsOn ? dimensions.map((a, i) => {
    const c = Math.cos(ang(i)), sn = Math.sin(ang(i)), x = cx + (R + (K ? 18 : 24)) * c, y = cy + (R + (K ? 18 : 24)) * sn, L = wrapText(a, WR), anchor = c > 0.3 ? "start" : c < -0.3 ? "end" : "middle";
    const y0 = sn < -0.5 ? y - (L.length - 1) * LH : sn > 0.5 ? y + (K ? 14 : 10) : y - (L.length - 1) * LH / 2 + 5;
    return `<text x="${f1(x)}" y="${f1(y0)}" text-anchor="${anchor}" font-size="${FS}" fill="${theme.ink}">${tspans(L, f1(x), LH)}</text>`;
  }).join("") : "";
  // a shape: closed and filled only when every value is present; otherwise open line pieces, never a zero
  const shape = (s, cls, stroke, width, dash, fill) => {
    if (complete(s.values)) return `<polygon${cls ? ` class="${cls}"` : ""} points="${pts(s.values)}" fill="${fill || "none"}"${fill ? ' fill-opacity=".16"' : ""} stroke="${stroke}" stroke-width="${width}"${dash ? ` stroke-dasharray="${dash}"` : ""} stroke-linejoin="round"/>`;
    const runs = []; let cur = []; s.values.forEach((v, i) => { if (has(v)) cur.push(pt(i, v).map(f1).join(",")); else { if (cur.length) runs.push(cur); cur = []; } }); if (cur.length) runs.push(cur);
    return runs.filter((r) => r.length > 1).map((r) => `<polyline${cls ? ` class="${cls}"` : ""} points="${r.join(" ")}" fill="none" stroke="${stroke}" stroke-width="${width}"${dash ? ` stroke-dasharray="${dash}"` : ""} stroke-linejoin="round"/>`).join("");
  };
  const mid = (scale.min + scale.max) / 2;
  const dots = prof ? prof.values.map((v, i) => { if (!has(v)) return ""; const [x, y] = pt(i, v); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="6" fill="${v < mid ? theme.bg : theme.profile}" stroke="${theme.profile}" stroke-width="3"/>`; }).join("") : "";
  const lgPro = text.profileLegend, lgCmp = text.comparisonLegend;
  const lg = !legendOn ? "" : K
    ? `<line x1="24" x2="58" y1="28" y2="28" stroke="${theme.profile}" stroke-width="3.5"/><circle cx="41" cy="28" r="5.5" fill="${theme.profile}"/><text x="68" y="34" font-size="${FS}" fill="${theme.ink}">${esc(lgPro)}</text>${compare && cmp ? `<line class="rad-cmp" x1="24" x2="58" y1="58" y2="58" stroke="${theme.comparison}" stroke-width="2.5" stroke-dasharray="7 5"/><text class="rad-cmp" x="68" y="64" font-size="${FS}" fill="${theme.ink}">${esc(lgCmp)}</text>` : ""}`
    : `<line x1="24" x2="58" y1="28" y2="28" stroke="${theme.profile}" stroke-width="3.5"/><circle cx="41" cy="28" r="5.5" fill="${theme.profile}"/><text x="68" y="33" font-size="15" fill="${theme.ink}">${esc(lgPro)}</text>${compare && cmp ? `<line class="rad-cmp" x1="330" x2="364" y1="28" y2="28" stroke="${theme.comparison}" stroke-width="2.5" stroke-dasharray="7 5"/><text class="rad-cmp" x="374" y="33" font-size="15" fill="${theme.ink}">${esc(lgCmp)}</text>` : ""}`;
  const note = !noteOn ? "" : K ? `<text x="24" y="${H - 38}" font-size="15" fill="${theme.muted}">${esc(text.note[0])}</text><text x="24" y="${H - 16}" font-size="15" fill="${theme.muted}">${esc(text.note[1] || "")}</text>` : `<text x="24" y="${H - 14}" font-size="14" fill="${theme.muted}">${esc(text.note.join(" "))}</text>`;
  return [open, lg, rings, spokes, compare && cmp ? shape(cmp, "rad-cmp", theme.comparison, 2.5, "7 5") : "", prof ? shape(prof, "rad-profile", theme.profile, 3.5, "", theme.profile) : "", dots, labels, note, "</svg>"].join("");
}
