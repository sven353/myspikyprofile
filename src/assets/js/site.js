// My Spiky Profile: the only script on the site. Mobile menu, submenu, FAQ accordion and the conditions graphic.
// Loaded in the head so the page knows scripts run before it paints; the work waits for the document.
document.documentElement.classList.replace("no-js", "js");
document.addEventListener("DOMContentLoaded", function () {
  "use strict";
  // Mobile menu: a disclosure that closes with Escape, the Close button or a tap outside.
  var toggle = document.querySelector(".menu-toggle"), nav = document.getElementById("site-nav");
  function setMenu(open, focusBack) {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", String(open)); nav.classList.toggle("open", open);
    if (!open && focusBack) toggle.focus();
  }
  if (toggle) toggle.addEventListener("click", function () { setMenu(toggle.getAttribute("aria-expanded") !== "true"); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (toggle && toggle.getAttribute("aria-expanded") === "true") setMenu(false, true);
    document.querySelectorAll(".has-sub.open").forEach(function (li) { li.classList.remove("open"); var b = li.querySelector(".sub-toggle"); b.setAttribute("aria-expanded", "false"); b.focus(); });
  });
  document.addEventListener("click", function (e) {
    if (toggle && nav && toggle.getAttribute("aria-expanded") === "true" && !nav.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
    document.querySelectorAll(".has-sub.open").forEach(function (li) { if (!li.contains(e.target)) { li.classList.remove("open"); li.querySelector(".sub-toggle").setAttribute("aria-expanded", "false"); } });
  });
  // Submenu for Understand your mind
  document.querySelectorAll(".sub-toggle").forEach(function (b) {
    b.addEventListener("click", function () { var li = b.closest(".has-sub"), open = !li.classList.contains("open"); li.classList.toggle("open", open); b.setAttribute("aria-expanded", String(open)); });
  });
  // FAQ accordion
  document.querySelectorAll(".acc-btn").forEach(function (b) {
    b.addEventListener("click", function () { var p = document.getElementById(b.getAttribute("aria-controls")), open = b.getAttribute("aria-expanded") !== "true"; b.setAttribute("aria-expanded", String(open)); p.classList.toggle("open", open); });
  });
  // Same mind, different conditions: tabs with arrow-key support
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".fig-conditions .tab"));
  function show(tab, focus) {
    var state = tab.getAttribute("data-state"), fig = tab.closest(".fig-conditions");
    tabs.forEach(function (t) { var on = t === tab; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; });
    fig.querySelectorAll(".cond-state").forEach(function (g) { var off = g.getAttribute("data-state") !== state; g.toggleAttribute("hidden", off); if (!off && focus !== undefined) { g.classList.remove("fade"); void g.getBoundingClientRect; g.classList.add("fade"); } });
    var tg = fig.querySelector(".ref-toggle"), showRef = state !== "natural" && (!tg || tg.getAttribute("aria-pressed") === "true");
    var ref = fig.querySelector("[data-ref]"); if (ref) ref.toggleAttribute("hidden", !showRef); // SVG elements have no hidden property
    var lr = fig.querySelector(".legend-ref"); if (lr) lr.hidden = !showRef;
    if (tg) tg.hidden = state === "natural";
    var cur = fig.querySelector("[data-legend-current]"); if (cur) cur.textContent = tab.textContent;
    fig.querySelectorAll(".cond-text").forEach(function (p) { p.hidden = p.getAttribute("data-text") !== state; });
    fig.querySelector('[role="tabpanel"]').setAttribute("aria-labelledby", tab.id);
    if (focus) tab.focus();
  }
  var refToggle = document.querySelector(".fig-conditions .ref-toggle");
  if (refToggle) refToggle.addEventListener("click", function () {
    refToggle.setAttribute("aria-pressed", String(refToggle.getAttribute("aria-pressed") !== "true"));
    show(tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0] || tabs[0]);
  });
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { show(t, false); });
    t.addEventListener("keydown", function (e) {
      var k = e.key, n = null;
      if (k === "ArrowRight") n = tabs[(i + 1) % tabs.length]; else if (k === "ArrowLeft") n = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (k === "Home") n = tabs[0]; else if (k === "End") n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); show(n, true); }
    });
  });
  // Same result, different cost: the slider only changes Person B's effort bar. No data leaves the page and nothing is stored.
  var eff = document.querySelector(".fig-effort");
  if (eff) {
    var lv = JSON.parse(eff.getAttribute("data-levels")), rng = eff.querySelector(".effort-range"), bar = eff.querySelector("[data-b-bar]"),
      lab = eff.querySelector("[data-b-label]"), txt = eff.querySelector("[data-effort-text]");
    eff.querySelector(".effort-ctl").hidden = false;
    var setEffort = function () {
      var l = lv[+rng.value - 1]; bar.setAttribute("width", l.w); lab.setAttribute("x", 170 + l.w + 10); lab.textContent = l.label;
      txt.textContent = l.text; rng.setAttribute("aria-valuetext", l.label + ". The result stays the same.");
    };
    rng.addEventListener("input", setEffort);
  }
  // Recognition moment: a disclosure per pair. Choosing is optional, nothing is scored, sent or stored.
  document.querySelectorAll(".pair-head").forEach(function (h, i) {
    var b = document.createElement("button"); b.type = "button"; b.className = "pair-btn"; b.setAttribute("aria-expanded", "false");
    b.setAttribute("aria-controls", h.getAttribute("data-exp")); while (h.firstChild) b.appendChild(h.firstChild); h.parentNode.replaceChild(b, h);
    b.addEventListener("click", function () {
      var open = b.getAttribute("aria-expanded") !== "true"; b.setAttribute("aria-expanded", String(open)); b.closest(".pair").classList.toggle("open", open);
      var any = document.querySelector(".pair.open"); var n = document.querySelector(".rec-next"); if (n) n.classList.toggle("on", !!any);
    });
  });
  // Report previews: the full-size page opens in a native dialog (focus is trapped, Escape closes, focus returns to the link).
  var links = document.querySelectorAll(".shot-link");
  if (links.length && typeof HTMLDialogElement === "function") {
    var dlg = document.createElement("dialog"); dlg.className = "preview-dlg"; dlg.setAttribute("aria-labelledby", "pv-title");
    dlg.innerHTML = '<div class="pv-bar"><p class="pv-flag">Fictional example</p><button type="button" class="pv-close">Close<span class="visually-hidden"> preview</span></button></div>' +
      '<div class="pv-body"><div class="pv-img"><img alt="" width="1000" height="1416"></div><div class="pv-info"><h2 id="pv-title"></h2><p class="pv-what"></p><h3>What it can show</h3><p class="pv-can"></p><h3>What it cannot establish</h3><p class="pv-cannot"></p><a class="btn btn-primary pv-go" href="/discover/">Start your discovery</a></div></div>';
    document.body.appendChild(dlg);
    var img = dlg.querySelector("img"), last = null;
    links.forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault(); last = a; var d = a.dataset;
        img.src = a.getAttribute("href"); img.alt = d.alt || ""; dlg.querySelector("#pv-title").textContent = d.title;
        dlg.querySelector(".pv-what").textContent = d.what; dlg.querySelector(".pv-can").textContent = d.can; dlg.querySelector(".pv-cannot").textContent = d.cannot;
        dlg.showModal(); dlg.querySelector(".pv-body").scrollTop = 0; dlg.querySelector(".pv-close").focus();
      });
    });
    dlg.querySelector(".pv-close").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", function () { if (last) last.focus(); });
  }

  // Stage 3: selectors, reveal and draw-once. Static content stays visible without script.
  document.querySelectorAll("[data-sel]").forEach(function (box) {
    var btns = Array.prototype.slice.call(box.querySelectorAll(".sel-btn")), scope = box.closest("figure, .journey-wrap") || box.parentNode, toggle = box.hasAttribute("data-toggle");
    var panels = Array.prototype.slice.call(box.querySelectorAll(".sel-p")), gs = Array.prototype.slice.call(scope.querySelectorAll("[data-g]"));
    function pick(key) {
      btns.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-key") === key)); });
      panels.forEach(function (p) { p.classList.toggle("on", p.getAttribute("data-key") === key); });
      var mx = !!box.closest("#fig-ease-energy-matrix"); gs.forEach(function (g) { var hit = g.getAttribute("data-g") === key; if (mx) g.classList.toggle("is-on", hit); else { g.classList.toggle("dim", !!key && key !== "all" && !hit); g.classList.toggle("on", hit && key !== "all"); } });
    }
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        var key = b.getAttribute("data-key");
        if (toggle && b.getAttribute("aria-pressed") === "true") key = "";
        pick(key);
      });
    });
    var first = btns.filter(function (b) { return b.getAttribute("aria-pressed") === "true"; })[0] || (toggle ? null : btns[0]);
    pick(first ? first.getAttribute("data-key") : "");
  });
  document.querySelectorAll("#fig-ease-energy-matrix [data-g]").forEach(function (g) {
    g.addEventListener("click", function () { var b = document.querySelector('#fig-ease-energy-matrix .sel-btn[data-key="' + g.getAttribute("data-g") + '"]'); if (b) b.click(); });
  });
  var tg = document.querySelectorAll(".gfx-draw, .gfx-rv, .final-graphic");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.25 });
    tg.forEach(function (el) { el.classList.add("armed"); io.observe(el); });
  }

  // Copy a figure citation. Uses the clipboard only on a click; nothing is sent anywhere.
  document.querySelectorAll(".cite-copy").forEach(function (b) {
    b.hidden = false;
    b.addEventListener("click", function () {
      var t = b.parentNode.querySelector(".cite-text").textContent;
      function done(ok) { b.textContent = ok ? "Copied" : "Select the text above to copy"; setTimeout(function () { b.textContent = "Copy citation"; }, 2500); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { done(true); }, function () { done(false); }); else done(false);
    });
  });

  // Stage 5: invented-example viewer. Buttons switch the visible line or highlight a row. Nothing is stored or sent.
  document.querySelectorAll("[data-vw]").forEach(function (box) {
    var btns = Array.prototype.slice.call(box.querySelectorAll(".vw-btn")), kind = box.getAttribute("data-kind"), reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function pick(v, animate) {
      box.setAttribute("data-view", v);
      btns.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === v)); });
      box.querySelectorAll(".vw-p").forEach(function (p) { p.classList.toggle("on", p.getAttribute("data-v") === v); });
      if (kind === "bars") box.querySelectorAll("g[data-s]").forEach(function (g) { g.classList.toggle("on", g.getAttribute("data-s") === v); });
      if (animate && !reduce) box.querySelectorAll(kind === "lines" ? ".s-a:not(.lg), .s-b:not(.lg)" : "g.on .vw-bar").forEach(function (g) { g.classList.remove("pop"); void g.getBoundingClientRect(); g.classList.add("pop"); });
    }
    btns.forEach(function (b) { b.addEventListener("click", function () { pick(b.getAttribute("data-v"), true); }); });
    var on = btns.filter(function (b) { return b.getAttribute("aria-pressed") === "true"; })[0] || btns[0];
    if (on) pick(on.getAttribute("data-v"), false);
  });
});
