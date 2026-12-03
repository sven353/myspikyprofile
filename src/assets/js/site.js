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
    var ref = fig.querySelector("[data-ref]"); if (ref) ref.toggleAttribute("hidden", state === "natural"); // SVG elements have no hidden property
    var lr = fig.querySelector(".legend-ref"); if (lr) lr.hidden = state === "natural";
    var cur = fig.querySelector("[data-legend-current]"); if (cur) cur.textContent = tab.textContent;
    fig.querySelectorAll(".cond-text").forEach(function (p) { p.hidden = p.getAttribute("data-text") !== state; });
    fig.querySelector('[role="tabpanel"]').setAttribute("aria-labelledby", tab.id);
    if (focus) tab.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { show(t); });
    t.addEventListener("keydown", function (e) {
      var k = e.key, n = null;
      if (k === "ArrowRight") n = tabs[(i + 1) % tabs.length]; else if (k === "ArrowLeft") n = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (k === "Home") n = tabs[0]; else if (k === "End") n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); show(n, true); }
    });
  });
});
