/* Editorial layer: sticky chapter navigation, reading progress, scroll reveal and quadrant controls.
   Loaded only on pages that opt in. Everything is an enhancement; the page is complete without it. No network requests, no storage. */
(function () {
  "use strict";
  var d = document;
  if (!d.body || !d.body.classList.contains("ed")) return;
  var win = window, qa = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var reduce = win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* chapter navigation and reading progress */
  var nav = d.querySelector(".ed-nav");
  if (nav) {
    var links = qa("a", nav), secs = links.map(function (a) { return d.querySelector('section[aria-labelledby="' + a.hash.slice(1) + '"]'); });
    var bar = nav.querySelector(".ed-prog"), main = d.getElementById("main"), cur = -2, tick = false, list = nav.querySelector("ul");
    d.body.classList.add("js-nav");
    var update = function () {
      tick = false;
      var line = Math.max(nav.offsetHeight + 24, win.innerHeight * 0.3), idx = -1;
      secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= line) idx = i; });
      if (idx !== cur) {
        cur = idx;
        links.forEach(function (a, i) { if (i === idx) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current"); });
        if (idx >= 0 && list && list.scrollWidth > list.clientWidth) { var a = links[idx]; list.scrollTo({ left: a.offsetLeft - (list.clientWidth - a.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" }); }
      }
      if (bar && main) {
        var top = main.getBoundingClientRect().top + win.pageYOffset, span = main.offsetHeight - win.innerHeight;
        bar.style.transform = "scaleX(" + Math.max(0, Math.min(1, span > 0 ? (win.pageYOffset - top) / span : 0)).toFixed(4) + ")";
      }
    };
    var req = function () { if (!tick) { tick = true; win.requestAnimationFrame(update); } };
    win.addEventListener("scroll", req, { passive: true }); win.addEventListener("resize", req); update();
  }

  /* scroll reveal: below-the-fold content only, runs once, nothing is held back */
  if (!reduce && "IntersectionObserver" in win && !d.body.classList.contains("ed-calm")) {
    try {
      var vh = win.innerHeight, armed = [], below = function (el) { return el.getBoundingClientRect().top > vh * 0.95; };
      var arm = function (el, kind, delay) { if (!el || el.hasAttribute("data-rv")) return; el.setAttribute("data-rv", kind); if (delay) el.style.setProperty("--rv-delay", delay + "ms"); armed.push(el); };
      qa(".ed-label").forEach(function (e) { if (below(e)) arm(e, "label"); });
      qa("main h2, .ed-moment-h, .ed-centre h3, .ed-note h3, .both-copy h3").forEach(function (e) { if (below(e)) arm(e, "head", 40); });
      qa(".ed-centre, .ed-copy, .ed-note, .both-copy, .ed-moment").forEach(function (g) { if (!below(g)) return; qa(":scope > p", g).forEach(function (p, i) { arm(p, "para", 100 + Math.min(i, 4) * 100); }); });
      qa(".section-head, .page-hero .wrap").forEach(function (g) { if (g.closest(".ed-hero") || !below(g)) return; qa(":scope > p:not(.eyebrow)", g).forEach(function (p, i) { arm(p, "para", 100 + Math.min(i, 3) * 100); }); });
      qa(".steps, .cards").forEach(function (g) { qa(":scope > li, :scope > article, :scope > div", g).forEach(function (c, i) { if (below(c)) arm(c, "card", Math.min(i, 5) * 90); }); });
      qa(".aw-tile").forEach(function (e, i) { if (below(e)) arm(e, "card", (i % 2) * 100 + Math.floor(i / 2) * 100); });
      ["fig-even-vs-spiky", "fig-same-average-different-patterns", "fig-operating-conditions"].forEach(function (id) {
        var f = d.getElementById(id), g = f && (f.querySelector(".wv-gfx, .fig-gfx") || f.querySelector("svg") && f.querySelector("svg").parentElement);
        if (g && g !== f && below(g)) arm(g, "wipe");
      });
      var ef = d.getElementById("fig-same-result-different-cost"), eg = ef && ef.querySelector("svg");
      if (eg && below(eg)) arm(eg, "bars");
      /* radar: outline and fill draw on load, because the hero shows it straight away */
      var rg = d.querySelector(".wv-hero .wv-radar-gfx") || d.querySelector("#fig-circular-radar-chart .fig-gfx");
      if (rg) {
        qa("svg", rg).forEach(function (rf) { var polys = qa("polygon", rf), sp = polys[polys.length - 1]; if (sp) { sp.setAttribute("pathLength", "1"); sp.classList.add("ed-draw"); qa('circle[r="6"]', rf).forEach(function (c) { c.classList.add("ed-dot"); }); } });
        arm(rg, "radar");
      }
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
      /* clipped elements keep a 3px sliver visible, so they can be observed with any-pixel visibility */
      var io0 = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io0.unobserve(e.target); } }); }, { threshold: 0, rootMargin: "0px 0px -6% 0px" });
      armed.forEach(function (el) { var k = el.getAttribute("data-rv"); (k === "wipe" || k === "bars" ? io0 : io).observe(el); });
    } catch (err) { qa("[data-rv]").forEach(function (el) { el.removeAttribute("data-rv"); }); }
  }

  /* matrix quadrants as direct controls; the buttons beside the matrix stay as the accessible alternative */
  var mx = d.getElementById("fig-ease-energy-matrix");
  if (mx) {
    var gs = qa("g[data-g]", mx);
    qa("svg", mx).forEach(function (s) { if (s.querySelector("g[data-g]")) s.setAttribute("role", "group"); });
    var pick = function (g) { var b = mx.querySelector('.sel-btn[data-key="' + g.getAttribute("data-g") + '"]'); if (b) b.click(); };
    var sync = function () { gs.forEach(function (g) { var b = mx.querySelector('.sel-btn[data-key="' + g.getAttribute("data-g") + '"]'); if (b) g.setAttribute("aria-pressed", b.getAttribute("aria-pressed")); }); };
    gs.forEach(function (g) {
      var b = mx.querySelector('.sel-btn[data-key="' + g.getAttribute("data-g") + '"]');
      g.setAttribute("tabindex", "0"); g.setAttribute("role", "button"); g.setAttribute("aria-label", b ? b.textContent : g.getAttribute("data-g"));
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(g); sync(); } });
      g.addEventListener("click", function () { win.setTimeout(sync, 0); });
    });
    qa(".sel-btn", mx).forEach(function (b) { b.addEventListener("click", function () { win.setTimeout(sync, 0); }); });
    sync();
  }

  /* figure action bar: Escape and outside click close an open panel */
  var closeAll = function (except) { qa(".fb[open]").forEach(function (f) { if (f !== except) f.removeAttribute("open"); }); };
  d.addEventListener("toggle", function (e) { if (e.target.classList && e.target.classList.contains("fb") && e.target.open) closeAll(e.target); }, true);
  d.addEventListener("click", function (e) { if (!e.target.closest(".fb")) closeAll(null); });
  d.addEventListener("keydown", function (e) { if (e.key !== "Escape") return; var o = d.querySelector(".fb[open]"); if (o) { o.removeAttribute("open"); var s = o.querySelector("summary"); if (s) s.focus(); } });
  // Expandable chapters: a link or address that points at (or into) a closed chapter opens it.
  var openFor = function () {
    var h = location.hash && location.hash.length > 1 ? decodeURIComponent(location.hash.slice(1)) : "", t = h && d.getElementById(h);
    for (var n = t; n; n = n.parentElement) if (n.tagName === "DETAILS") n.open = true;
    if (t && t.closest && t.closest("details")) t.scrollIntoView();
  };
  openFor(); window.addEventListener("hashchange", openFor);
})();

// Stage 17: FAQ search, local only. No storage and no network requests.
(function () {
  var form = document.querySelector("[data-faq-search]"); if (!form) return;
  var input = form.querySelector("input"), count = form.querySelector("[data-faq-count]"), empty = document.querySelector("[data-faq-empty]");
  var qs = [].slice.call(document.querySelectorAll(".faq-q")), chs = [].slice.call(document.querySelectorAll("[data-faq-chapter]")), clears = [].slice.call(document.querySelectorAll("[data-faq-clear]"));
  var norm = function (s) { return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’']/g, "'"); };
  var idx = qs.map(function (q) { return norm(q.querySelector(".faq-h").textContent + " " + q.querySelector(".faq-a-text").textContent); });
  form.hidden = false;
  var run = function () {
    var terms = norm(input.value).split(/\s+/).filter(Boolean), shown = 0;
    qs.forEach(function (q, i) { var ok = terms.every(function (t) { return idx[i].indexOf(t) > -1; }); q.hidden = !ok; if (ok) shown++; });
    chs.forEach(function (c) { c.hidden = !c.querySelector(".faq-q:not([hidden])"); });
    var on = terms.length > 0;
    clears.forEach(function (b) { if (b.closest("form")) b.hidden = !on; });
    if (empty) empty.hidden = !(on && shown === 0);
    count.textContent = on ? (shown === 0 ? "No matching questions." : shown + " of " + qs.length + " questions") : "";
  };
  var clear = function () { input.value = ""; run(); input.focus(); };
  input.addEventListener("input", run);
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  form.addEventListener("keydown", function (e) { if (e.key === "Escape" && input.value) { e.preventDefault(); clear(); } });
  clears.forEach(function (b) { b.addEventListener("click", clear); });
  // A direct link to a question that the filter is hiding clears the filter first.
  window.addEventListener("hashchange", function () { var t = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t && t.closest && (t.closest(".faq-q[hidden]") || t.closest("[data-faq-chapter][hidden]"))) { input.value = ""; run(); } });
})();
// Stage 24: on narrow screens the guide contents start collapsed so the first explanation comes first. Without JavaScript they stay open.
(function () { var t = document.querySelector(".g-toc-d"); if (t && window.matchMedia && window.matchMedia("(max-width: 74.99rem)").matches) t.removeAttribute("open"); })();
// Stage 27: GUIDE-02 finder. The table is complete without this script; the controls stay hidden unless it runs. No storage, no requests.
(function () { var f = document.getElementById("prov-find"), t = document.getElementById("prov-table"); if (!f || !t) return; f.hidden = false;
  var o = document.getElementById("prov-obj"), c = document.getElementById("prov-free"), n = document.getElementById("prov-count"), e = document.getElementById("prov-empty"), rs = document.getElementById("prov-reset"), r = [].slice.call(t.tBodies[0].rows), q = [].slice.call(f.querySelectorAll(".gt-q")), g = "";
  function u() { var k = 0; r.forEach(function (x) { var ok = (!o.value || x.getAttribute("data-methods").split(" ").indexOf(o.value) > -1) && (!c.checked || x.getAttribute("data-free") === "1") && (!g || x.getAttribute("data-group") === g); x.hidden = !ok; if (ok) k++; });
    n.textContent = "Showing " + k + " of " + r.length + " entries. The order is the order of the article."; e.hidden = k > 0; t.parentNode.hidden = k === 0; rs.hidden = !(o.value || c.checked || g); }
  q.forEach(function (b) { b.addEventListener("click", function () { g = b.getAttribute("data-group"); q.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); u(); }); });
  rs.addEventListener("click", function () { o.value = ""; c.checked = false; g = ""; q.forEach(function (x) { x.setAttribute("aria-pressed", x.getAttribute("data-group") === "" ? "true" : "false"); }); u(); o.focus(); });
  o.addEventListener("change", u); c.addEventListener("change", u); u(); })();
