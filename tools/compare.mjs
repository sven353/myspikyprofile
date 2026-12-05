// Stage 16A: "Different shapes. Neither better." Two equal, aligned graphs on the same 1 to 7 scale and the same eight activities.
// Data is the existing illustrative pair (G.EVEN, G.SPIKY). Nothing is calculated. Desktop: one SVG with a shared label column.
// Narrow screens: two stacked SVGs, each with its own label column, so type never shrinks below a readable size.
import * as G from "./graphics.mjs";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const wrap = (s, max) => { const w = s.split(" "), out = []; let cur = ""; for (const x of w) { if ((cur + " " + x).trim().length > max && cur) { out.push(cur); cur = x; } else cur = (cur + " " + x).trim(); } if (cur) out.push(cur); return out; };
const desc = (name, vals) => `${name}: ${G.ACTIVITIES.map((a, i) => `${a} ${Math.round(vals[i] * 10) / 10}`).join("; ")}. Scale from 1, feels more demanding, to 7, feels easier.`;
function plot(x0, w, y0, rowH, vals, kind) {
  const X = (v) => (x0 + ((v - 1) / 6) * w).toFixed(1), Y = (i) => (y0 + i * rowH).toFixed(1), n = vals.length;
  const guides = vals.map((_, i) => `<line class="cp-grid" x1="${x0}" x2="${x0 + w}" y1="${Y(i)}" y2="${Y(i)}"/>`).join("");
  const mid = `<line class="cp-mid" x1="${X(4)}" x2="${X(4)}" y1="${(y0 - rowH * .5).toFixed(1)}" y2="${(y0 + (n - 1) * rowH + rowH * .5).toFixed(1)}"/>`;
  const pts = vals.map((v, i) => `${X(v)},${Y(i)}`).join(" ");
  const dots = vals.map((v, i) => `<circle class="cp-dot cp-dot-${kind}${v < 4 ? " cp-dot-low" : ""}" cx="${X(v)}" cy="${Y(i)}" r="6"/>`).join("");
  return `${guides}${mid}<polyline class="cp-line cp-line-${kind}${kind === "spiky" ? " ln" : ""}"${kind === "spiky" ? ' pathLength="1"' : ""} points="${pts}" fill="none"/>${dots}`;
}
const ends = (x0, w, y, short) => `<text class="cp-end" x="${x0}" y="${y}" text-anchor="start">${short ? "More demanding" : "Feels more demanding"}</text><text class="cp-end" x="${x0 + w}" y="${y}" text-anchor="end">${short ? "Easier" : "Feels easier"}</text>`;
export function comparePair() {
  const A = G.ACTIVITIES, ev = G.EVEN, sp = G.SPIKY, rowH = 50, y0 = 96, H = y0 + 7 * rowH + 40;
  const labels = A.map((a, i) => `<text class="cp-lab" x="352" y="${y0 + i * rowH + 5}" text-anchor="end">${esc(a)}</text>`).join("");
  const wide = `<svg class="cp-svg cp-wide gfx-draw" viewBox="0 0 1000 ${H}" role="img" aria-labelledby="cp-w-t cp-w-d" focusable="false"><title id="cp-w-t">Two aligned graphs of the same eight activities: a relatively even pattern and a spiky pattern</title><desc id="cp-w-d">${esc(desc("Relatively even", ev))} ${esc(desc("Spiky", sp))}</desc>
<g aria-hidden="true"><text class="cp-ttl" x="500" y="30" text-anchor="middle">Relatively even</text>${ends(380, 270, 56)}<text class="cp-ttl cp-ttl-sp" x="850" y="30" text-anchor="middle">Spiky</text>${ends(715, 270, 56)}${labels}${plot(380, 270, y0, rowH, ev, "even")}${plot(715, 270, y0, rowH, sp, "spiky")}</g></svg>`;
  const one = (id, name, vals, kind) => {
    const lh = 16, rows = A.map((a, i) => { const ls = wrap(a, 21), y = 74 + i * 58, t = y + 5 - ((ls.length - 1) * lh) / 2; return `<text class="cp-lab" text-anchor="start">${ls.map((l, k) => `<tspan x="6" y="${(t + k * lh).toFixed(1)}">${esc(l)}</tspan>`).join("")}</text>`; }).join("");
    return `<svg class="cp-svg cp-stack gfx-draw" viewBox="0 0 380 ${74 + 7 * 58 + 36}" role="img" aria-labelledby="${id}-t ${id}-d" focusable="false"><title id="${id}-t">${name}: the same eight activities on the 1 to 7 scale</title><desc id="${id}-d">${esc(desc(name, vals))}</desc><g aria-hidden="true"><text class="cp-ttl cp-ttl-l${kind === "spiky" ? " cp-ttl-sp" : ""}" x="6" y="24">${name}</text>${ends(206, 168, 52, true)}${rows}${plot(206, 168, 74, 58, vals, kind)}</g></svg>`;
  };
  const stack = `<div class="cp-stack-wrap">${one("cp-s1", "Relatively even", ev, "even")}${one("cp-s2", "Spiky", sp, "spiky")}</div>`;
  const rows = A.map((a, i) => `<tr><th scope="row">${i + 1}. ${esc(a)}</th><td>${Math.round(ev[i] * 10) / 10}</td><td>${sp[i]}</td></tr>`).join("");
  const tbl = `<div class="table-wrap"><table><caption class="visually-hidden">Illustrative values from 1, feels more demanding, to 7, feels easier, for the relatively even and the spiky pattern</caption><thead><tr><th scope="col">Activity</th><th scope="col">Relatively even</th><th scope="col">Spiky</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  return `<figure class="fig fig-compare fig-cp" id="fig-even-and-spiky-patterns" aria-labelledby="cp-cap">${wide}${stack}<figcaption id="cp-cap"><span class="fig-note">Illustrative patterns, not population averages. Neither shape is inherently better than the other. Scale from 1, feels more demanding, to 7, feels easier. The dashed vertical line marks the midpoint.</span></figcaption><details class="data"><summary>Show the two patterns as a table</summary>${tbl}</details></figure>`;
}
