/* My Spiky Profile: wave-chart renderer and interaction.
   Ported locally from the Neurodisruptors graph source (neurodisruptors/assets/js/spiky-charts.js, repo main 784ce88,
   Dec 2026): the wave and clean-rows renderers, the shared type fitting and the animated Chart. The Neurodisruptors
   dataset, fonts, hero animation, explorer and other layouts are not included. Nothing is stored or sent.
   The same file runs in Node at build time (pre-rendered SVG, readable without JavaScript) and in the browser. */
(function (root) {
  "use strict";

  var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
  var CH = 7.3;      // average glyph width of the 14px label font, in viewBox units
  var LH = 17;       // label line height

  function wrap(text, maxChars, maxLines) {
    var words = String(text).split(/\s+/), lines = [], cur = "";
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if (!cur) cur = w;
      else if ((cur + " " + w).length <= maxChars) cur += " " + w;
      else { lines.push(cur); cur = w; }
    }
    if (cur) lines.push(cur);
    if (maxLines && lines.length > maxLines) {
      var head = lines.slice(0, maxLines - 1);
      head.push(lines.slice(maxLines - 1).join(" "));
      lines = head;
    }
    return lines;
  }

  function tspans(lines, x, y0, lh) {
    return lines.map(function (l, i) { return '<tspan x="' + x.toFixed(1) + '" y="' + (y0 + i * lh).toFixed(1) + '">' + esc(l) + "</tspan>"; }).join("");
  }

  // Optional axis: cfg.yAxis = { title, ticks: [at 7, 5.5, 4, 2.5, 1], x: horizontal axis title }.
  var TICKV = [7, 5.5, 4, 2.5, 1];

  // Typography: cfg.fs and cfg.tfs are label and tick sizes in viewBox units. The browser sets them so that
  // every chart renders at the same CSS-pixel size (see fitType); the default matches the original 14 units.
  function fsAttr(fs, base) { return fs && Math.abs(fs - base) > 0.05 ? ' style="font-size:' + fs.toFixed(2) + 'px"' : ""; }

  function wave(cfg, vals, shift) {
    shift = shift || 0;
    var fs = cfg.fs || 14, k = fs / 14, CH = 7.3 * k, LH = 17 * k, tfs = cfg.tfs || 10.5, tk2 = tfs / 10.5;
    var ax = cfg.yAxis && cfg.labels && cfg.labels.length ? cfg.yAxis : null;
    // Axis gutter: wide enough for the rotated title and the longest tick word at the current type size.
    var tickW = ax ? Math.max.apply(null, ax.ticks.map(function (s) { return Math.max.apply(null, wrap(s, 13, 2).map(function (l) { return l.length; })); })) * 6.4 * tk2 : 0;
    // Compact cue (hero): two short words at the ends of the scale instead of a full axis.
    var cue = !ax && cfg.cue ? cfg.cue : null, cueW = cue ? Math.max.apply(null, cue.map(function (s) { return Math.max.apply(null, wrap(s, 9, 2).map(function (l) { return l.length; })); })) * 6.4 * tk2 + 22 : 0;
    var n = vals.length, W = ax ? 916 : 800, left = ax ? Math.round(Math.max(40 + 94 * tk2, 24 * tk2 + 26 + tickW)) : cue ? Math.round(16 + cueW) : 16, right = W - 16, slot = (right - left) / n;
    var labelled = !!(cfg.labels && cfg.labels.some(function (l) { return l; }));
    var top = (labelled ? 112 : 24) + shift, bot = (labelled ? 112 + (cfg.plotH || 240) : 280) + shift, H = labelled ? bot - shift + 120 : 300;
    var cx = function (i) { return left + (i + 0.5) * slot; };
    var cy = function (v) { return top + (7 - v) / 6 * (bot - top); };
    // One visual language: a thin curve, solid markers above the midpoint, hollow below, a dashed conceptual
    // midpoint. No shaded bars and no extra gridlines.
    var mid = cy(4), o = [];
    var lowest = bot;
    // Opt-in (cfg.band = [lo, hi]): a translucent reference band behind everything, the full plot width, no data points.
    if (cfg.band) o.push('<rect class="sig-band" x="' + left + '" y="' + cy(cfg.band[1]).toFixed(1) + '" width="' + (right - left) + '" height="' + (cy(cfg.band[0]) - cy(cfg.band[1])).toFixed(1) + '"/>');
    o.push('<line class="sig-mid" x1="' + left + '" x2="' + right + '" y1="' + mid.toFixed(1) + '" y2="' + mid.toFixed(1) + '"/>');
    // Optional shared-average line (cfg.avg): a solid labelled line at the arithmetic mean of the two illustrative sets.
    if (cfg.avg) o.push('<line class="sig-avg" x1="' + left + '" x2="' + right + '" y1="' + cy(cfg.avg).toFixed(1) + '" y2="' + cy(cfg.avg).toFixed(1) + '"/>');
    // Reference curve (for example Natural while Supported is shown): thin, grey, dashed, no markers.
    if (cfg.ref && cfg.ref.length === n) o.push('<polyline class="sig-ref" points="' + cfg.ref.map(function (v, i) { return cx(i).toFixed(1) + "," + cy(v).toFixed(1); }).join(" ") + '"/>');
    // Comparison curve (public redesign, Dec 2026): a more even illustrative profile, solid grey with small hollow markers.
    if (cfg.cmp && cfg.cmp.length === n) o.push('<g class="sig-cmp"><polyline class="sig-cmp__l" points="' + cfg.cmp.map(function (v, i) { return cx(i).toFixed(1) + "," + cy(v).toFixed(1); }).join(" ") + '"/>' +
      cfg.cmp.map(function (v, i) { return '<circle class="sig-cmp__d" cx="' + cx(i).toFixed(1) + '" cy="' + cy(v).toFixed(1) + '" r="4"/>'; }).join("") + "</g>");
    if (cue) {
      var cueT = wrap(cue[0], 9, 2), cueB = wrap(cue[1], 9, 2), cx0 = 14;
      o.push('<text class="sig-tick sig-cue" text-anchor="start"' + fsAttr(tfs, 10.5) + '>' + tspans(cueT, cx0, cy(6.6), 13 * tk2) + "</text>",
             '<text class="sig-tick sig-cue" text-anchor="start"' + fsAttr(tfs, 10.5) + '>' + tspans(cueB, cx0, cy(1.6) - (cueB.length - 1) * 13 * tk2, 13 * tk2) + "</text>",
             '<path class="sig-cue__arrow" d="M' + (cx0 + 6) + ' ' + (cy(6.6) + (cueT.length - 1) * 13 * tk2 + 6 * tk2 + 6).toFixed(1) + ' V' + (cy(1.6) - (cueB.length - 1) * 13 * tk2 - 12 * tk2 - 8).toFixed(1) + '" marker-start="url(#sig-cue-h)" marker-end="url(#sig-cue-h)"/>',
             '<defs><marker id="sig-cue-h" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1L5 5L1 9" class="sig-cue__head"/></marker></defs>');
    }
    o.push('<polyline class="sig-line" points="' + vals.map(function (v, i) { return cx(i).toFixed(1) + "," + cy(v).toFixed(1); }).join(" ") + '"/>');
    var dots = vals.map(function (v, i) { return '<circle class="sig-dot' + (v < 4 ? " sig-dot--valley" : "") + '" cx="' + cx(i).toFixed(1) + '" cy="' + cy(v).toFixed(1) + '" r="5.5"/>'; });
    var labs = [];
    if (labelled) {
      // Opt-in (cfg.localSide): a label follows the shape of the line. A point lower than both neighbours takes its label below,
      // a point higher than both takes it above, any other point keeps the midpoint rule. Charts that do not set it are unchanged.
      var sv = cfg.localSide ? (cfg.sideVals && cfg.sideVals.length === vals.length ? cfg.sideVals : vals) : null;
      var side = vals.map(function (v, i) {
        if (!sv) return v >= 4 ? 1 : -1;
        var a = sv[i], p = i > 0 ? sv[i - 1] : null, q = i < n - 1 ? sv[i + 1] : null;
        if ((p === null || a < p) && (q === null || a < q) && (p !== null || q !== null)) return -1;
        if ((p === null || a > p) && (q === null || a > q) && (p !== null || q !== null)) return 1;
        return a >= 4 ? 1 : -1;
      });
      // Opt-in (cfg.cmpAware): with two lines drawn, each label takes the side (above or below its point) and, if needed, a small
      // sideways shift where it touches neither line. dxs holds the shift per point.
      var dxs = [], dys = [], wfs = [], placed = [];
      if (cfg.cmpAware && ((cfg.cmp && cfg.cmp.length === n) || (cfg.ref && cfg.ref.length === n))) side = side.map(function (sd, i) {
        dxs[i] = 0; dys[i] = 0; wfs[i] = 1;
        if (!cfg.labels[i]) return sd;
        var lns = [vals, cfg.cmp, cfg.ref].filter(function (ln) { return ln && ln.length === n; });
        // Deterministic search over wrap width, side, sideways shift and a vertical lift (with a leader line), smallest displacement first.
        // Score = lines crossed + overlap with labels already placed. Text widths use a safety margin over the average glyph width.
        var best = null;
        [1, .72, .55].forEach(function (wf) {
          var maxW = slot * (cfg.points ? 1.5 : 1.8) * wf, lines = wrap(cfg.labels[i], Math.max(6, Math.floor(maxW / CH)), 5), half = Math.max.apply(null, lines.map(function (l) { return l.length; })) * CH / 2, hgt = (lines.length - 1) * LH, hw = half * 1.12 + 3;
          var test = function (sg, dx, dy) {
            var y0 = sg > 0 ? cy(vals[i]) - 16 * k - hgt - dy : cy(vals[i]) + 13 + 14 * k + dy, t = y0 - 13 * k - 3, bt = y0 + hgt + 5, l = cx(i) + dx - hw - 4, r = cx(i) + dx + hw + 4, c = 0;
            if (l < left || r > right) return 1e6;
            lns.forEach(function (ln) { for (var j = 0; j < n - 1; j++) for (var q = 0; q <= 24; q++) { var px = cx(j) + (cx(j + 1) - cx(j)) * q / 24, py = cy(ln[j]) + (cy(ln[j + 1]) - cy(ln[j])) * q / 24; if (px >= l && px <= r && py >= t && py <= bt) c++; } });
            placed.forEach(function (b) { if (l < b.r + 4 && r > b.l - 4 && t < b.b + 4 && bt > b.t - 4) c += 40; });
            return c;
          };
          [0, 18 * k, 36 * k, 54 * k, 72 * k].forEach(function (dy) { [sd, -sd].forEach(function (sg) { [0, -.7, .7, -1.3, 1.3, -2, 2, -2.7, 2.7].forEach(function (m) {
            var dx = m * hw, sc = test(sg, dx, dy);
            var cost = sc * 1000 + dy + Math.abs(dx) * .5 + (sg !== sd ? 6 : 0) + (1 - wf) * 60;
            if (!best || cost < best[3]) best = [sg, dx, dy, cost, wf, hw, hgt];
          }); }); });
        });
        dxs[i] = best[1]; dys[i] = best[2]; wfs[i] = best[4];
        var y0b = best[0] > 0 ? cy(vals[i]) - 16 * k - best[6] - best[2] : cy(vals[i]) + 13 + 14 * k + best[2];
        placed.push({ l: cx(i) + best[1] - best[5] - 4, r: cx(i) + best[1] + best[5] + 4, t: y0b - 13 * k - 3, b: y0b + best[6] + 5 });
        return best[0];
      });
      var box = [], minTop = Infinity;
      vals.forEach(function (v, i) {
        if (!cfg.labels[i]) { box[i] = { l: -1e9, r: -1e9, t: 0, b: 0 }; return; }
        var maxW = slot * (cfg.points ? 1.5 : 1.8) * (wfs[i] || 1);
        var lines = wfs[i] && wfs[i] < 1 ? wrap(cfg.labels[i], Math.max(6, Math.floor(maxW / CH)), 5) : wrap(cfg.labels[i], Math.max(8, Math.floor(maxW / CH)), 4);
        var half = Math.max.apply(null, lines.map(function (l) { return l.length; })) * CH / 2;
        var x = Math.min(Math.max(cx(i) + (dxs[i] || 0), left + half), right - half);
        var y = cy(v), hgt = (lines.length - 1) * LH;
        var dy = dys[i] || 0, y0 = side[i] > 0 ? y - 16 * k - hgt - dy : y + 13 + 14 * k + dy;
        // Opt-in (cfg.avoidLine): slide a label sideways when its own incoming or outgoing segment crosses it.
        if (cfg.avoidLine) {
          var bt = y0 - 13 * k - 3, bb = y0 + hgt + 5;
          var segX = function (j) { // x range of segment j..j+1 inside the label's vertical band
            if (j < 0 || j >= n - 1) return null;
            var x1 = cx(j), y1 = cy(vals[j]), x2 = cx(j + 1), y2 = cy(vals[j + 1]), lo = Infinity, hi = -Infinity;
            for (var s = 0; s <= 24; s++) { var px = x1 + (x2 - x1) * s / 24, py = y1 + (y2 - y1) * s / 24; if (py >= bt && py <= bb) { lo = Math.min(lo, px); hi = Math.max(hi, px); } }
            return lo === Infinity ? null : [lo, hi];
          };
          var L = segX(i - 1), Rr = segX(i);
          if (L && L[1] > x - half - 4 && !(Rr && Rr[0] < x + half + 4)) x = Math.min(right - half, L[1] + 6 + half);
          else if (Rr && Rr[0] < x + half + 4 && !(L && L[1] > x - half - 4)) x = Math.max(left + half, Rr[0] - 6 - half);
        }
        // Neighbour on the same side: stagger outwards instead of overlapping.
        // Any earlier label on the same side that would collide: move this one further out until it is clear.
        for (var pass = 0; pass < 6; pass++) {
          var moved = false;
          for (var j = 0; j < i; j++) {
            var pb = box[j];
            if (side[j] !== side[i] || !(x - half < pb.r + 6 && x + half > pb.l - 6)) continue;
            var ct = y0 - 13 * k, cb = y0 + hgt + 4;
            if (ct < pb.b + 4 && cb > pb.t - 4) { y0 = side[i] > 0 ? pb.t - 8 - hgt : pb.b + 17 * k; moved = true; }
          }
          if (!moved) break;
        }
        box[i] = { l: x - half, r: x + half, t: y0 - 13 * k, b: y0 + hgt + 4 };
        if (side[i] > 0) minTop = Math.min(minTop, y0 - 13 * k);
        if (side[i] < 0) lowest = Math.max(lowest, y0 + hgt + 6);
        if (dy > 0) labs.push('<line class="sig-leader" x1="' + cx(i).toFixed(1) + '" y1="' + (y + (side[i] > 0 ? -9 : 9)).toFixed(1) + '" x2="' + Math.min(Math.max(cx(i), x - half), x + half).toFixed(1) + '" y2="' + (side[i] > 0 ? y0 + hgt + 5 : y0 - 13 * k).toFixed(1) + '"/>');
        labs.push('<text class="sig-plabel" text-anchor="middle"' + fsAttr(fs, 14) + '>' + tspans(lines, x, y0, LH) + "</text>");
      });
      // Keep peak labels clear of the heading (or of the top edge) at the top.
      var room = cfg.head ? 32 : 8;
      if (minTop < room && shift < 240) return wave(cfg, vals, shift + Math.ceil(room - minTop));
      // Without headings, close an empty band above the highest label (the top tick stays inside the frame).
      if (!cfg.head && minTop !== Infinity && minTop > room + 6 && shift > -84 && !cfg._up) {
        var c2 = {}; for (var kk in cfg) c2[kk] = cfg[kk]; c2._up = true;
        return wave(c2, vals, Math.max(-84, shift - Math.floor(minTop - room - 4)));
      }
    }
    if (cfg.points) o = o.concat(points(cfg, vals, function (i) { return [cx(i), cy(vals[i])]; }, dots, labs));
    else o = o.concat(dots, labs);
    if (labelled) H = Math.round(Math.max(bot + 40, lowest + 34) + (ax ? 24 * tk2 : 0));
    if (labelled && cfg.head) {
      var hc = ((left + right) / 2).toFixed(1);
      var hfs = fsAttr(12 * tk2, 12);
      o.unshift('<text class="sig-head" x="' + hc + '" y="20" text-anchor="middle"' + hfs + '>' + esc(cfg.head[0]) + "</text>",
                '<text class="sig-head" x="' + hc + '" y="' + (H - 6 - (ax ? 24 * tk2 : 0)).toFixed(1) + '" text-anchor="middle"' + hfs + '>' + esc(cfg.head[1]) + "</text>");
    }
    if (ax) {
      var tk = ['<line class="sig-axisline" x1="' + (left - 4) + '" x2="' + (left - 4) + '" y1="' + top + '" y2="' + bot + '"/>'];
      TICKV.forEach(function (v, ti) {
        var tl = wrap(ax.ticks[ti], 13, 2);
        tk.push('<text class="sig-tick" text-anchor="end"' + fsAttr(tfs, 10.5) + '>' + tspans(tl, left - 12, cy(v) + 4 * tk2 - (tl.length - 1) * 6.5 * tk2, 13 * tk2) + "</text>");
      });
      tk.push('<text class="sig-tick sig-tick--t" text-anchor="middle" transform="translate(' + (11 * tk2).toFixed(1) + ',' + ((top + bot) / 2).toFixed(1) + ') rotate(-90)"' + fsAttr(11 * tk2, 11) + '>' + esc(ax.title) + "</text>");
      if (ax.x) tk.push('<text class="sig-tick sig-tick--t" x="' + right + '" y="' + (H - 6) + '" text-anchor="end"' + fsAttr(11 * tk2, 11) + '>' + esc(ax.x) + " \u2192</text>");
      o = tk.concat(o);
    }
    return { viewBox: "0 0 " + W + " " + H, inner: o.join("") };
  }

  // Narrow layout without bars: a stable label column on the left, the curve in its own area on the right,
  // so the line never runs through a label. Used by the website charts (cfg.clean).
  function rowsClean(cfg, vals) {
    var fs = cfg.fs || 14, k = fs / 14, LH = 17 * k, tfs = cfg.tfs || 10.5, tk2 = tfs / 10.5;
    var n = vals.length, W = 360, x0 = 176, x1 = W - 10, o = [], labels = [], pts = [], refPts = [], cmpPts = null;
    var hx = function (v) { return x0 + (v - 1) / 6 * (x1 - x0); };
    var y = 4, ax = cfg.yAxis || null;
    if (ax) {
      var tt = wrap(ax.title, 26, 2);
      o.push('<text class="sig-tick sig-tick--t" text-anchor="middle"' + fsAttr(11 * tk2, 11) + '>' + tspans(tt, (x0 + x1) / 2, y + 11 * tk2, 13 * tk2) + "</text>");
      y += 11 * tk2 + (tt.length - 1) * 13 * tk2 + 6;
      // The two ends sit on separate lines, so long words in any language never collide.
      var tl = wrap(ax.ticks[4], 26, 2), tr = wrap(ax.ticks[0], 26, 2);
      o.push('<text class="sig-tick" text-anchor="start"' + fsAttr(tfs, 10.5) + '>' + tspans(tl.map(function (s, i) { return i ? s : "\u2190 " + s; }), x0 - 4, y + 11 * tk2, 12 * tk2) + "</text>");
      y += tl.length * 12 * tk2 + 2;
      o.push('<text class="sig-tick" text-anchor="end"' + fsAttr(tfs, 10.5) + '>' + tspans(tr.map(function (s, i) { return i === tr.length - 1 ? s + " \u2192" : s; }), x1 + 6, y + 11 * tk2, 12 * tk2) + "</text>");
      y += tr.length * 12 * tk2 + 14;
    }
    if (cfg.numScale) { // Stage 26: the complete 1 to 7 scale above the plotting area, with the midpoint distinguishable
      for (var t = 1; t <= 7; t++) o.push('<text class="sig-tick sig-tick--n' + (t === 4 ? " sig-tick--mid" : "") + '" text-anchor="middle"' + fsAttr(tfs, 10.5) + ' x="' + hx(t).toFixed(1) + '" y="' + (y + 11 * tk2).toFixed(1) + '">' + t + '</text>');
      y += 11 * tk2 + 6;
    }
    var top = y;
    vals.forEach(function (v, i) {
      var missing = v === null || v === undefined;
      var lines = wrap(cfg.labels[i] + (missing && cfg.missing ? " (" + cfg.missing + ")" : ""), Math.max(10, Math.floor(160 / (7.3 * k))), 4);
      var h = Math.max(lines.length * LH, 22 * k);
      labels.push('<text class="sig-plabel' + (missing ? " sig-plabel--muted" : "") + '" text-anchor="start"' + fsAttr(fs, 14) + '>' + tspans(lines, 4, y + 13 * k, LH) + "</text>");
      var cy = y + Math.min(h, lines.length * LH) / 2 + 3 * k;
      if (missing) pts.push(null); else pts.push([hx(v), cy]);
      if (cfg.ref && cfg.ref.length === n) refPts.push([hx(cfg.ref[i]), cy]);
      if (cfg.cmp && cfg.cmp.length === n) (cmpPts = cmpPts || []).push([hx(cfg.cmp[i]), cy]);
      y += h + 12;
    });
    if (cfg.band) o.push('<rect class="sig-band" x="' + hx(cfg.band[0]).toFixed(1) + '" y="' + (top - 4) + '" width="' + (hx(cfg.band[1]) - hx(cfg.band[0])).toFixed(1) + '" height="' + (y - 4 - top) + '"/>');
    if (cfg.numScale) for (var g = 1; g <= 7; g++) if (g !== 4) o.push('<line class="sig-grid" x1="' + hx(g).toFixed(1) + '" x2="' + hx(g).toFixed(1) + '" y1="' + (top - 4) + '" y2="' + (y - 8) + '"/>');
    o.push('<line class="sig-mid" x1="' + hx(4).toFixed(1) + '" x2="' + hx(4).toFixed(1) + '" y1="' + (top - 4) + '" y2="' + (y - 8) + '"/>');
    if (cfg.avg) o.push('<line class="sig-avg" x1="' + hx(cfg.avg).toFixed(1) + '" x2="' + hx(cfg.avg).toFixed(1) + '" y1="' + (top - 4) + '" y2="' + (y - 8) + '"/>');
    if (refPts.length > 1) o.push('<polyline class="sig-ref" points="' + refPts.map(function (q) { return q[0].toFixed(1) + "," + q[1].toFixed(1); }).join(" ") + '"/>');
    if (cmpPts && cmpPts.length > 1) o.push('<g class="sig-cmp"><polyline class="sig-cmp__l" points="' + cmpPts.map(function (q) { return q[0].toFixed(1) + "," + q[1].toFixed(1); }).join(" ") + '"/>' + cmpPts.map(function (q) { return '<circle class="sig-cmp__d" cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="3.5"/>'; }).join("") + "</g>");
    o = o.concat(polylines(pts));
    var dots = pts.map(function (p, i) { return p ? '<circle class="sig-dot' + (vals[i] < 4 ? " sig-dot--valley" : "") + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="5"/>' : ""; });
    if (cfg.points) o = o.concat(points(cfg, vals, function (i) { return pts[i]; }, dots, labels));
    else o = o.concat(dots, labels);
    return { viewBox: "0 0 " + W + " " + Math.round(y), inner: o.join("") };
  }

  // Stage 18: the homepage signature graph. A dedicated label column on the left and a plotting area on the right,
  // with the scale (1 to 7), the direction of the scale and a distinguishable midpoint at 4. Labels never enter the plotting area.
  function plotClean(cfg, vals) {
    var fs = cfg.fs || 14, LH = fs * 1.3, tfs = cfg.tfs || 12, W = 560, x0 = 244, x1 = W - 18, n = vals.length, o = [], labels = [], pts = [], cmpPts = null, tk = tfs / 12;
    var hx = function (v) { return x0 + (v - 1) / 6 * (x1 - x0); };
    var y = 6, ax = cfg.yAxis || null, half = Math.max(8, Math.floor(((x1 - x0) / 2 - 8) / (tfs * 0.56)));
    if (ax) {
      var tl = wrap(ax.ticks[4], half, 2), tr = wrap(ax.ticks[0], half, 2), lines = Math.max(tl.length, tr.length);
      o.push('<text class="sig-tick sig-tick--dir" text-anchor="start"' + fsAttr(tfs, 12) + '>' + tspans(tl, x0, y + tfs, tfs * 1.2) + '</text>');
      o.push('<text class="sig-tick sig-tick--dir" text-anchor="end"' + fsAttr(tfs, 12) + '>' + tspans(tr, x1, y + tfs, tfs * 1.2) + '</text>');
      y += tfs + (lines - 1) * tfs * 1.2 + 9;
      o.push('<path class="sig-arrow" d="M' + x0 + ' ' + y + 'H' + x1 + 'm-7 -4 7 4 -7 4"/>');
      y += 10;
      for (var t = 1; t <= 7; t++) o.push('<text class="sig-tick sig-tick--n' + (t === 4 ? " sig-tick--mid" : "") + '" text-anchor="middle"' + fsAttr(tfs, 12) + ' x="' + hx(t).toFixed(1) + '" y="' + (y + tfs).toFixed(1) + '">' + t + '</text>');
      y += tfs + 8;
    }
    var top = y, rows = [];
    vals.forEach(function (v, i) {
      var lines = wrap(cfg.labels[i], Math.max(10, Math.floor((x0 - 26) / (fs * 0.55))), 4), h = Math.max(lines.length * LH, 26 * (fs / 14)) + 20, cy = y + h / 2;
      labels.push('<text class="sig-plabel" text-anchor="start"' + fsAttr(fs, 14) + '>' + tspans(lines, 0, cy - (lines.length - 1) * LH / 2 + fs * 0.34, LH) + '</text>');
      pts.push([hx(v), cy]); rows.push(cy);
      if (cfg.cmp && cfg.cmp.length === n) (cmpPts = cmpPts || []).push([hx(cfg.cmp[i]), cy]);
      y += h;
    });
    var bottom = y;
    for (var g = 1; g <= 7; g++) o.push('<line class="' + (g === 4 ? "sig-mid" : "sig-grid") + '" x1="' + hx(g).toFixed(1) + '" x2="' + hx(g).toFixed(1) + '" y1="' + (top - 2) + '" y2="' + bottom + '"/>');
    rows.forEach(function (cy) { o.push('<line class="sig-rowline" x1="' + x0 + '" x2="' + x1 + '" y1="' + cy.toFixed(1) + '" y2="' + cy.toFixed(1) + '"/>'); });
    var P = function (a) { return a.map(function (q) { return q[0].toFixed(1) + "," + q[1].toFixed(1); }).join(" "); };
    if (cmpPts) o.push('<g class="sig-cmp"><polyline class="sig-cmp__l" points="' + P(cmpPts) + '"/>' + cmpPts.map(function (q) { return '<circle class="sig-cmp__d" cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="3.5"/>'; }).join("") + "</g>");
    o.push('<polyline class="sig-line" pathLength="1" points="' + P(pts) + '"/>');
    o.push('<g class="sig-dots">' + pts.map(function (q) { return '<circle class="sig-dot" cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="6.5"/>'; }).join("") + "</g>");
    o = o.concat(labels);
    o.push('<text class="sig-tick sig-tick--m" text-anchor="middle"' + fsAttr(tfs, 12) + ' x="' + hx(4).toFixed(1) + '" y="' + (bottom + tfs + 6).toFixed(1) + '">Midpoint</text>');
    return { viewBox: "0 0 " + W + " " + Math.round(bottom + tfs + 14), inner: o.join("") };
  }
  function points(cfg, vals, at, dots, labs) {
    return vals.map(function (v, i) {
      var p = at(i);
      if (!p) return labs[i] || "";
      return '<g class="sig-pt" data-i="' + i + '" tabindex="0" role="button" aria-expanded="false"' +
        (cfg.controls ? ' aria-controls="' + esc(cfg.controls) + '"' : "") + ' aria-label="' + esc(cfg.points[i]).replace(/"/g, "&quot;") + '">' +
        '<circle class="sig-hit" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="22"/>' +
        '<circle class="sig-ring" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="12"/>' +
        dots[i] + (labs[i] || "") + "</g>";
    });
  }

  // Line segments between consecutive answered points; a missing answer leaves a visible gap.
  function polylines(pts) {
    var out = [], seg = [];
    var flush = function () { if (seg.length > 1) out.push('<polyline class="sig-line" points="' + seg.join(" ") + '"/>'); seg = []; };
    pts.forEach(function (p) { if (!p) flush(); else seg.push(p[0].toFixed(1) + "," + p[1].toFixed(1)); });
    flush();
    return out;
  }


  function render(cfg, vals) { return cfg.layout === "plot" ? plotClean(cfg, vals) : cfg.layout === "rows" ? rowsClean(cfg, vals) : wave(cfg, vals); }
  function unitsFor(svg, layoutW, px) {
    var w = svg && svg.getBoundingClientRect ? svg.getBoundingClientRect().width : 0;
    return w > 0 ? px * layoutW / w : null;
  }
  function layoutWidth(cfg) { return cfg.layout === "plot" ? 560 : cfg.layout === "rows" ? 360 : (cfg.yAxis && cfg.labels && cfg.labels.length ? 916 : 800); }
  // Shared chart typography: --chart-label and --chart-tick on :root (CSS pixels).
  function fitType(svg, cfg) {
    if (typeof getComputedStyle === "undefined") return cfg;
    var cs = getComputedStyle(document.documentElement);
    var lp = parseFloat(cs.getPropertyValue("--chart-label")) || 13, tp = parseFloat(cs.getPropertyValue("--chart-tick")) || 11;
    var W = layoutWidth(cfg), f = unitsFor(svg, W, lp), g = unitsFor(svg, W, tp);
    if (f) { cfg.fs = Math.max(9, Math.min(28, f)); cfg.tfs = Math.max(7, Math.min(22, g)); }
    return cfg;
  }
  var api = { render: render, wrap: wrap, fitType: fitType };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; return; }
  root.SpikyCharts = api;

  /* ---------- Browser behaviour ---------- */
  var doc = root.document;
  var reduce = root.matchMedia("(prefers-reduced-motion: reduce)");
  var J = function (svg, a, d) { var v = svg.getAttribute(a); return v ? JSON.parse(v) : d; };

  function Chart(svg) {
    this.svg = svg;
    this.cfg = { layout: svg.getAttribute("data-layout") || "wave", labels: J(svg, "data-labels", []), head: J(svg, "data-head", null),
                 yAxis: J(svg, "data-axis", null), cmp: J(svg, "data-cmp", null), clean: true,
                 avoidLine: svg.hasAttribute("data-avoid-line"), localSide: svg.hasAttribute("data-local-side"), cmpAware: svg.hasAttribute("data-cmp-aware"), plotH: +svg.getAttribute("data-plot-h") || null, numScale: svg.hasAttribute("data-num-scale") };
    this.sets = J(svg, "data-sets", {});
    this.cmpStates = J(svg, "data-cmp-states", null); this.avgVal = J(svg, "data-avg", null); this.avgLabel = svg.getAttribute("data-avg-label") || "";
    this.cur = this.sets[svg.getAttribute("data-state")].slice();
    this.raf = null;
    this.title = ["title", "desc"].map(function (t) { var e = svg.querySelector(t); return e ? e.outerHTML : ""; }).join("");
  }
  Chart.prototype.draw = function (vals) {
    var st = this.svg.getAttribute("data-state"), rk = this.svg.getAttribute("data-ref") || "natural";
    // The reference condition (Natural) is drawn as a dashed line in the other states unless Compare is switched off.
    this.cfg.ref = this.svg.hasAttribute("data-cond-chart") && st && st !== rk && !this.svg.hasAttribute("data-noref") && this.sets[rk] ? this.sets[rk] : null;
    if (this.cmpStates) this.cfg.cmp = this.cmpStates.indexOf(st) > -1 ? J(this.svg, "data-cmp", null) : null;
    this.cfg.avg = this.avgVal && this.svg.hasAttribute("data-avg-on") ? this.avgVal : null; this.cfg.avgLabel = this.avgLabel;
    fitType(this.svg, this.cfg);
    this.cfg.sideVals = this.tween || vals;  // label sides follow the target while a transition runs, so labels do not jump
    var r = render(this.cfg, vals);
    this.svg.setAttribute("viewBox", r.viewBox);
    this.svg.innerHTML = this.title + r.inner;
    this.cur = vals.slice();
  };
  Chart.prototype.to = function (target, ms) {
    var self = this, from = this.cur.slice(), t0 = null;
    if (this.raf) root.cancelAnimationFrame(this.raf);
    this.tween = null;
    if (reduce.matches || !ms) { this.draw(target); return; }
    this.tween = target;
    var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    var step = function (ts) {
      if (t0 === null) t0 = ts;
      var k = Math.min(1, (ts - t0) / ms), e = ease(k);
      self.draw(target.map(function (v, i) { return from[i] + (v - from[i]) * e; }));
      if (k < 1) self.raf = root.requestAnimationFrame(step); else self.tween = null;
    };
    this.raf = root.requestAnimationFrame(step);
  };

  var all = [];
  Array.prototype.forEach.call(doc.querySelectorAll("[data-wave]"), function (box) {
    var charts = Array.prototype.map.call(box.querySelectorAll("svg[data-layout]"), function (s) { return new Chart(s); });
    all = all.concat(charts);
    // Every Spiky Profile figure: the relatively even comparison line is a switch, on by default.
    var sw = box.querySelector("[data-cmp-toggle]");
    if (sw) sw.addEventListener("click", function () {
      var on = sw.getAttribute("aria-checked") !== "true";
      sw.setAttribute("aria-checked", on ? "true" : "false");
      box.classList.toggle("wv-nocmp", !on);
    });
    var av = box.querySelector("[data-avg-toggle]");
    if (av) av.addEventListener("click", function () {
      var on = av.getAttribute("aria-checked") !== "true";
      av.setAttribute("aria-checked", on ? "true" : "false");
      charts.forEach(function (ch) { ch.svg.toggleAttribute("data-avg-on", on); ch.draw(ch.cur); });
    });
    var seg = box.querySelector("[data-cond-seg]");
    if (!seg) return;
    var btns = Array.prototype.slice.call(seg.querySelectorAll("button[data-cond]")), tg = box.querySelector("[data-ref-toggle]");
    var legName = box.querySelector("[data-cond-name]"), legRef = box.querySelector("[data-cond-ref]");
    var sync = function (c, name) {
      var ref = c !== "natural" && (!tg || tg.getAttribute("aria-pressed") === "true");
      charts.forEach(function (ch) { ch.svg.setAttribute("data-state", c); ch.svg.toggleAttribute("data-noref", !ref); });
      if (legName) legName.textContent = name;
      if (legRef) legRef.hidden = !ref;
      if (tg) tg.hidden = c === "natural";
      Array.prototype.forEach.call(box.querySelectorAll("[data-cond-panel]"), function (p) { p.hidden = p.getAttribute("data-cond-panel") !== c; });
      Array.prototype.forEach.call(box.querySelectorAll("[data-col]"), function (cell) { cell.classList.toggle("is-sel", cell.getAttribute("data-col") === c); });
    };
    seg.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-cond]");
      if (!b) return;
      var c = b.getAttribute("data-cond");
      btns.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      sync(c, b.textContent);
      charts.forEach(function (ch) { ch.to(ch.sets[c], 400); });
    });
    seg.addEventListener("keydown", function (e) {
      var b = e.target.closest("button[data-cond]"), i = btns.indexOf(b), n = null;
      if (!b) return;
      if (e.key === "ArrowRight") n = btns[(i + 1) % btns.length]; else if (e.key === "ArrowLeft") n = btns[(i + btns.length - 1) % btns.length];
      else if (e.key === "Home") n = btns[0]; else if (e.key === "End") n = btns[btns.length - 1];
      if (n) { e.preventDefault(); n.focus(); n.click(); }
    });
    var first = seg.querySelector('button[aria-pressed="true"]');
    sync(first.getAttribute("data-cond"), first.textContent);  // without JavaScript every explanation stays visible
    if (tg) tg.addEventListener("click", function () {
      tg.setAttribute("aria-pressed", tg.getAttribute("aria-pressed") === "true" ? "false" : "true");
      var cur = seg.querySelector('button[aria-pressed="true"]');
      sync(cur.getAttribute("data-cond"), cur.textContent);
      charts.forEach(function (ch) { ch.draw(ch.cur); });
    });
  });
  // Stage 18: the orange profile draws once, when the graph first becomes visible. Without JavaScript, with reduced motion,
  // without IntersectionObserver or in print, the finished graph is shown. Only the line and comparison fade; no value is animated.
  Array.prototype.forEach.call(doc.querySelectorAll("[data-draw]"), function (box) {
    if (reduce.matches || !("IntersectionObserver" in root)) return;
    try {
      box.classList.add("wv-pre");
      var done = false, go = function () { if (done) return; done = true; box.classList.add("wv-go"); root.setTimeout(function () { box.classList.remove("wv-pre", "wv-go"); }, 1600); };
      var io = new root.IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); go(); } }, { threshold: 0.3 });
      io.observe(box);
    } catch (e) { box.classList.remove("wv-pre"); }
  });
  var refit = function () { all.forEach(function (ch) { if (ch.svg.getBoundingClientRect().width) ch.draw(ch.cur); }); };
  refit();
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(refit);
  var rt = null; root.addEventListener("resize", function () { root.clearTimeout(rt); rt = root.setTimeout(refit, 120); });

})(typeof window !== "undefined" ? window : globalThis);
