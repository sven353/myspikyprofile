/* Linear and radar views of the same illustrative Spiky Profile. Progressive enhancement: without this script the linear graph,
   its table and every download stay exactly as they are. Nothing is stored or sent; the chosen view lives only in the address
   as ?view=radar, which carries no personal information. */
(function () {
  "use strict";
  var d = document, win = window;
  var figs = Array.prototype.slice.call(d.querySelectorAll("figure[data-views]"));
  if (!figs.length) return;
  var reduce = win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var q = function (r, s) { return Array.prototype.slice.call(r.querySelectorAll(s)); };

  figs.forEach(function (fig, n) {
    var seg = fig.querySelector("[data-view-seg]"), lin = fig.querySelector('[data-view-pane="linear"]'), rad = fig.querySelector('[data-view-pane="radar"]'), tg = fig.querySelector("[data-cmp-toggle]");
    if (!seg || !lin || !rad) return;
    var def = fig.getAttribute("data-default-view") === "radar" ? "radar" : "linear", view = def, firstFig = n === 0;
    var btns = q(seg, "button[data-view]");
    seg.hidden = false;
    if (def === "radar") { lin.hidden = true; rad.hidden = false; rad.classList.add("wv-in"); }

    var cmpOn = function () { return !tg || tg.getAttribute("aria-checked") !== "false"; };
    var links = function () {
      var base = view === "radar" ? (cmpOn() ? fig.getAttribute("data-dl-radar-cmp") : fig.getAttribute("data-dl-radar")) : fig.getAttribute("data-dl-linear");
      q(fig, "a[download]").forEach(function (a) {
        var h = a.getAttribute("href") || "", lb = fig.getAttribute("data-dl-linear"), rb = fig.getAttribute("data-dl-radar"), cb = fig.getAttribute("data-dl-radar-cmp");
        [lb, rb, cb].some(function (b) { if (h.indexOf(b + ".") === 0 && a.closest(".fig-dl") && !a.closest(".fig-dl").textContent.match(/^\s*(Radar view|Or one)/)) { a.setAttribute("href", base + h.slice(b.length)); return true; } return false; });
      });
    };
    var shareUrls = function () {
      q(fig, ".share[data-url]").forEach(function (s) {
        var old = s.getAttribute("data-url"), clean = old.replace(/\?[^#]*/, ""), next = view !== def ? clean.replace("#", "?view=" + view + "#") : clean;
        if (next === old) return;
        s.setAttribute("data-url", next);
        q(s, "a[href]").forEach(function (a) { var h = a.getAttribute("href"); a.setAttribute("href", h.split(encodeURIComponent(old)).join(encodeURIComponent(next))); });
      });
    };
    var cmpState = function () { rad.setAttribute("data-cmp", cmpOn() ? "on" : "off"); links(); };
    var set = function (v, fromUrl) {
      if (v === view && !fromUrl) return;
      view = v;
      btns.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-view") === v)); });
      var show = v === "radar" ? rad : lin, hide = v === "radar" ? lin : rad;
      hide.hidden = true; hide.classList.remove("wv-in");
      show.hidden = false;
      if (!reduce && !fromUrl) { show.classList.remove("wv-in"); void show.offsetWidth; show.classList.add("wv-in"); } else show.classList.add("wv-in");
      cmpState(); shareUrls();
      if (firstFig && win.history && win.history.replaceState) { try { var u = new URL(win.location.href); if (v !== def) u.searchParams.set("view", v); else u.searchParams.delete("view"); win.history.replaceState(null, "", u.pathname + u.search + u.hash); } catch (e) {} }
    };
    var cseg = fig.querySelector("[data-cond-seg]");
    if (cseg) cseg.addEventListener("click", function (e) { // scenario buttons also drive the radar panes (the line graph is driven by spiky-charts.js)
      var b = e.target.closest("button[data-cond]"); if (!b) return;
      q(rad, "[data-rs]").forEach(function (p) { p.hidden = p.getAttribute("data-rs") !== b.getAttribute("data-cond"); });
    });
    btns.forEach(function (b) { b.addEventListener("click", function () { set(b.getAttribute("data-view")); }); });
    seg.addEventListener("keydown", function (e) {
      var i = btns.indexOf(d.activeElement), t = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") t = btns[(i + 1) % btns.length]; else if (e.key === "ArrowLeft" || e.key === "ArrowUp") t = btns[(i + btns.length - 1) % btns.length];
      if (t) { e.preventDefault(); t.focus(); set(t.getAttribute("data-view")); }
    });
    if (tg) new MutationObserver(cmpState).observe(tg, { attributes: true, attributeFilter: ["aria-checked"] });
    cmpState();
    if (firstFig) { var mv = /(^|[?&])view=(radar|linear)(&|$)/.exec(win.location.search); if (mv && mv[2] !== def) set(mv[2], true); }
  });
})();
