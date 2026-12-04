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
    fig.querySelectorAll(".cond-state").forEach(function (g) { g.toggleAttribute("hidden", g.getAttribute("data-state") !== state); });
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
    t.addEventListener("click", function () { show(t); });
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
});
