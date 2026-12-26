// My Spiky Profile: the only script on the site. Mobile menu, submenu, FAQ accordion and the conditions graphic.
// Loaded in the head so the page knows scripts run before it paints; the work waits for the document.
document.documentElement.classList.replace("no-js", "js");
document.addEventListener("DOMContentLoaded", function () {
  "use strict";
  // Footer columns: open on large screens, collapsed on phones. Without JavaScript every column stays open.
  var fcols = [].slice.call(document.querySelectorAll(".f-col")), fmq = window.matchMedia ? window.matchMedia("(max-width: 47.99rem)") : null;
  function syncFooter() { fcols.forEach(function (d) { var m = !!(fmq && fmq.matches); d.open = !m; d.firstElementChild.tabIndex = m ? 0 : -1; }); }
  if (fcols.length && fmq) {
    syncFooter();
    if (fmq.addEventListener) fmq.addEventListener("change", syncFooter);
    fcols.forEach(function (d) { d.firstElementChild.addEventListener("click", function (e) { if (!fmq.matches) e.preventDefault(); }); });
  }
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
    document.querySelectorAll(".has-sub.open").forEach(function (li) { li.classList.remove("open"); var b = li.querySelector(".nav-trigger"); b.setAttribute("aria-expanded", "false"); b.focus(); });
  });
  document.addEventListener("click", function (e) {
    if (toggle && nav && toggle.getAttribute("aria-expanded") === "true" && !nav.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
    document.querySelectorAll(".has-sub.open").forEach(function (li) { if (!li.contains(e.target)) { li.classList.remove("open"); li.querySelector(".nav-trigger").setAttribute("aria-expanded", "false"); } });
  });
  // Menus (Spiky Profiles, Knowledge Hub): click or tap to open, one at a time. Escape closes and returns focus. Tabbing out closes.
  document.querySelectorAll(".nav-trigger").forEach(function (b) {
    var li = b.closest(".has-sub");
    b.addEventListener("click", function () {
      var open = !li.classList.contains("open");
      document.querySelectorAll(".has-sub.open").forEach(function (o) { o.classList.remove("open"); o.querySelector(".nav-trigger").setAttribute("aria-expanded", "false"); });
      li.classList.toggle("open", open); b.setAttribute("aria-expanded", String(open));
    });
    // Keyboard: ArrowDown opens the menu and moves into it. Inside a menu, ArrowDown and ArrowUp move between its links. Home and End jump to the first and last.
    li.addEventListener("keydown", function (e) {
      var links = [].slice.call(li.querySelectorAll(".sub a")), at = links.indexOf(document.activeElement), to = -1;
      if (e.target === b && e.key === "ArrowDown") { e.preventDefault(); document.querySelectorAll(".has-sub.open").forEach(function (o) { o.classList.remove("open"); o.querySelector(".nav-trigger").setAttribute("aria-expanded", "false"); }); li.classList.add("open"); b.setAttribute("aria-expanded", "true"); links[0] && links[0].focus(); return; }
      if (at < 0) return;
      if (e.key === "ArrowDown") to = (at + 1) % links.length; else if (e.key === "ArrowUp") to = (at - 1 + links.length) % links.length; else if (e.key === "Home") to = 0; else if (e.key === "End") to = links.length - 1;
      if (to >= 0) { e.preventDefault(); links[to].focus(); }
    });
    li.addEventListener("focusout", function (e) { if (window.matchMedia("(max-width: 52em)").matches) return; /* stacked mobile panel: closing on focus change moves the next trigger from under the finger */ if (li.classList.contains("open") && e.relatedTarget && !li.contains(e.relatedTarget)) { li.classList.remove("open"); b.setAttribute("aria-expanded", "false"); } });
  });
  // Knowledge Hub: example profile tabs. Without JavaScript every profile is shown in turn.
  document.querySelectorAll("[data-hub-tabs]").forEach(function (root) {
    var tabs = [].slice.call(root.querySelectorAll('[role="tab"]')), panels = [].slice.call(root.querySelectorAll('[role="tabpanel"]')), bar = root.querySelector(".hub-tabs");
    if (!tabs.length) return; bar.hidden = false; root.classList.add("is-tabbed");
    function pick(i, focus) {
      tabs.forEach(function (t, k) { t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1; panels[k].hidden = k !== i; });
      if (focus) tabs[i].focus(); window.dispatchEvent(new Event("resize"));
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { pick(i); });
      t.addEventListener("keydown", function (e) {
        var k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (k) { e.preventDefault(); pick((i + k + tabs.length) % tabs.length, true); } else if (e.key === "Home") { e.preventDefault(); pick(0, true); } else if (e.key === "End") { e.preventDefault(); pick(tabs.length - 1, true); }
      });
    });
    pick(0);
  });
  // FAQ accordion
  document.querySelectorAll(".acc-btn").forEach(function (b) {
    b.addEventListener("click", function () { var p = document.getElementById(b.getAttribute("aria-controls")), open = b.getAttribute("aria-expanded") !== "true"; b.setAttribute("aria-expanded", String(open)); p.classList.toggle("open", open); });
  });
  // Same result, different cost: the slider only changes Person B's effort bar. No data leaves the page and nothing is stored.
  var eff = document.querySelector(".fig-effort");
  if (eff) {
    var lv = JSON.parse(eff.getAttribute("data-levels")), rng = eff.querySelector(".effort-range"), bar = eff.querySelector("[data-b-bar]"),
      lab = eff.querySelector("[data-b-label]"), txt = eff.querySelector("[data-effort-text]");
    eff.querySelector(".effort-ctl").hidden = false;
    var setEffort = function () {
      var l = lv[+rng.value - 1]; bar.setAttribute("width", l.w); lab.textContent = l.label;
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
      var cue = b.querySelector(".pair-cue"); if (cue) cue.textContent = open ? "This resonates with me" : "Sounds like me";
      if (open) { var rv = document.querySelector(".rec-reveal"); if (rv) rv.classList.add("on"); } // revealed once, stays; nothing is counted or stored
    });
  });
  // Report previews: the full-size page opens in a native dialog (focus is trapped, Escape closes, focus returns to the link).
  var links = document.querySelectorAll(".shot-link");
  if (links.length && typeof HTMLDialogElement === "function") {
    var dlg = document.createElement("dialog"); dlg.className = "preview-dlg"; dlg.setAttribute("aria-labelledby", "pv-title");
    dlg.innerHTML = '<div class="pv-bar"><p class="pv-flag">Fictional example</p><button type="button" class="pv-close">Close<span class="visually-hidden"> preview</span></button></div>' +
      '<div class="pv-body"><div class="pv-img"><img alt="" width="1000" height="1416"></div><div class="pv-info"><h2 id="pv-title"></h2><p class="pv-what"></p><h3>What it can show</h3><p class="pv-can"></p><h3>What it cannot establish</h3><p class="pv-cannot"></p><a class="btn btn-primary pv-go" href="/discover/"></a></div></div>';
    document.body.appendChild(dlg);
    // The button reads like the site's own discovery button, so it follows site.config.json (launch pause or open).
    var nav = document.querySelector(".btn-nav-bar"); dlg.querySelector(".pv-go").textContent = nav && nav.firstChild && nav.firstChild.nodeType === 3 ? nav.firstChild.nodeValue.trim() : "Discover my profile";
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

  // Stage 7: sharing. The links work without JavaScript. This adds native sharing and Copy link where the browser supports them.
  // Only the public page address and fixed text are used. Nothing is sent anywhere by this script.
  document.querySelectorAll("[data-share]").forEach(function (box) {
    var url = box.getAttribute("data-url"), title = box.getAttribute("data-title"), text = box.getAttribute("data-text");
    var nat = box.querySelector("[data-share-native]"), cp = box.querySelector("[data-share-copy]"), st = box.querySelector(".share-status");
    function say(t) { st.textContent = t; clearTimeout(box._t); box._t = setTimeout(function () { st.textContent = ""; }, 4000); }
    var cpText = box.getAttribute("data-copy-text");
    if (nat && (navigator.share || (cpText && navigator.clipboard))) {
      nat.hidden = false;
      nat.addEventListener("click", function () {
        if (navigator.share) navigator.share({ title: title, text: text, url: url }).catch(function () {});
        else navigator.clipboard.writeText(cpText).then(function () { say("Invitation copied. Paste it into a message."); }, function () { say("Could not copy. The link is " + url); });
      });
    }
    // Share the educational image file where the browser supports sharing files. The image is a public, fixed file on this site.
    var si = box.querySelector("[data-share-image]"), img = box.getAttribute("data-image");
    if (si && img && navigator.canShare && window.File) {
      var test = new File([""], "a.png", { type: "image/png" });
      if (navigator.canShare({ files: [test] })) {
        si.hidden = false;
        var prep = function () {
          if (box._file || box._loading) return; box._loading = true;
          fetch(img).then(function (r) { return r.blob(); }).then(function (b) { box._file = new File([b], img.split("/").pop(), { type: "image/png" }); }).catch(function () {}).then(function () { box._loading = false; });
        };
        var host = box.closest("details"); if (host) host.addEventListener("toggle", prep); else prep();
        si.addEventListener("click", function () {
          if (!box._file) { prep(); say("Preparing the image. Please try again in a moment, or use Download image."); return; }
          navigator.share({ files: [box._file], title: title, text: text + " " + url }).catch(function () {});
        });
      }
    }
    if (cp && navigator.clipboard && navigator.clipboard.writeText) {
      cp.hidden = false;
      cp.addEventListener("click", function () {
        navigator.clipboard.writeText(box.getAttribute("data-copy-text") || url).then(function () { say(box.getAttribute("data-copy-text") ? "Invitation copied." : "Link copied."); }, function () { say("Could not copy. The link is " + url); });
      });
    }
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
