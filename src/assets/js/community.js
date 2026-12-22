// Community pillar. Progressive enhancement only: every page is complete without this script.
// Server state comes from /.netlify/functions/community-status. The client never sets the mode, a price or a cap.
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var eur = function (cents) { return "€" + (cents / 100).toLocaleString("en-GB"); };
  var state = null, chosen = null;

  function show(el, on) { if (el) el.hidden = !on; }

  function applyStatus(st) {
    state = st;
    var open = st && (st.mode === "LIVE" || st.mode === "TEST");
    $$("[data-cm-closed]").forEach(function (e) { show(e, !open); });
    $$("[data-cm-open]").forEach(function (e) { show(e, !!open); });
    var dots = $$("[data-cm-dots] i"), filled = open && st.counters ? Math.min(st.counters.confirmed, dots.length) : 0;
    dots.forEach(function (d, i) { d.classList.toggle("is-filled", i < filled); });
    var box = $("[data-cm-progress]");
    if (box) {
      var c = $("[data-cm-counters]", box);
      show(c, !!(open && st.counters));
      show($("[data-cm-test]", box), st.mode === "TEST");
      if (open && st.counters) {
        $("[data-cm-count]", box).textContent = String(st.counters.confirmed);
        $("[data-cm-net]", box).textContent = eur(st.counters.netPaidCents);
        var a = $("[data-cm-asof]", box); if (a && st.counters.asOf) a.textContent = "Updated " + new Date(st.counters.asOf).toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" }) + ".";
      }
      if (!open) {
        var msg = $("[data-cm-statusmsg]", box), chip = $("[data-cm-chip] span", box);
        if (st.mode === "PAUSED") { if (msg) msg.textContent = "Membership is temporarily paused."; if (chip) chip.textContent = "Campaign paused"; }
        else if (st.mode === "CLOSED") { if (msg) msg.textContent = "The founding campaign has closed."; if (chip) chip.textContent = "Campaign closed"; }
      }
    }
    var tpl = $("[data-cm-terms-tpl]"), tgt = $("[data-cm-terms]");
    if (tpl && tgt) { tgt.innerHTML = open ? tpl.innerHTML : ""; show(tgt, !!open); }
    (st.tiers || []).forEach(function (t) {
      var btn = $('[data-cm-choose="' + t.slug + '"]'), av = $('[data-cm-avail="' + t.slug + '"]');
      if (!btn) return;
      var can = open && t.available > 0;
      show(btn, can);
      if (av) { show(av, !!open); av.textContent = t.available > 0 ? t.available + " of " + t.cap + " places currently available." : "This contribution level is currently unavailable. Explore the remaining options or register your interest."; }
      btn.dataset.cmPrice = String(t.priceCents);
    });
  }

  function unavailable() {
    var box = $("[data-cm-progress]"); if (box) { show($("[data-cm-unavailable]", box), true); }
  }

  var url = $("[data-cm-status-url]");
  if (url) {
    fetch(url.getAttribute("data-cm-status-url"), { headers: { accept: "application/json" }, credentials: "omit", referrerPolicy: "no-referrer" })
      .then(function (r) { if (!r.ok) throw new Error("status"); return r.json(); })
      .then(applyStatus).catch(unavailable);
  }

  // Tier choice opens the checkout summary. The price shown comes from the server status, and the server decides the real price again.
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-cm-choose]");
    if (b && state) {
      chosen = b.getAttribute("data-cm-choose");
      var sum = $("[data-cm-summary]"); if (!sum) return;
      $("[data-cm-tier-name]", sum).textContent = b.getAttribute("data-cm-name");
      $("[data-cm-total]", sum).textContent = eur(Number(b.dataset.cmPrice));
      show(sum, true); sum.scrollIntoView({ block: "nearest" }); var h = $("#cm-sum-h"); if (h) { h.setAttribute("tabindex", "-1"); h.focus(); }
    }
    var go = e.target.closest && e.target.closest("[data-cm-go]");
    if (go) {
      var sum2 = $("[data-cm-summary]"), res = $("[data-cm-result]", sum2), ok = $("[data-cm-terms-ok]", sum2);
      if (!chosen) return;
      if (!ok.checked) { res.textContent = "Please confirm that you have read the terms, the charter and the privacy notice."; return; }
      go.disabled = true; res.textContent = "Preparing secure checkout.";
      fetch("/.netlify/functions/community-checkout", { method: "POST", headers: { "content-type": "application/json" }, credentials: "omit", referrerPolicy: "no-referrer", body: JSON.stringify({ tier: chosen, termsAccepted: true }) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (x) {
          if (x.ok && x.j.url) { window.location.assign(x.j.url); return; }
          go.disabled = false;
          res.textContent = x.j && x.j.error === "unavailable" ? "This contribution level is currently unavailable. Explore the remaining options or register your interest." : "We could not start checkout. Nothing has been charged. Please try again.";
        }).catch(function () { go.disabled = false; res.textContent = "We could not start checkout. Nothing has been charged. Please try again."; });
    }
  });

  // Interest and suggestion forms: the success message appears only after the server confirms.
  $$("[data-cm-interest]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var res = $("[data-cm-result]", form), btn = $("button[type=submit]", form), em = form.elements.email;
      if (!em.value || !em.checkValidity()) { res.textContent = "Please enter a valid email address."; em.focus(); return; }
      if (!form.elements.contact_permission.checked) { res.textContent = "Please tick the box that lets us contact you about this request."; form.elements.contact_permission.focus(); return; }
      var data = { context: form.elements.context.value, email: em.value, topics: $$('input[name=topics]:checked', form).map(function (i) { return i.value; }), language: form.elements.language.value, contactPermission: true, newsletter: form.elements.newsletter.checked, company: form.elements.company.value };
      if (form.elements.idea) data.idea = form.elements.idea.value;
      btn.disabled = true; res.textContent = "Sending.";
      fetch(form.getAttribute("action"), { method: "POST", headers: { "content-type": "application/json" }, credentials: "omit", referrerPolicy: "no-referrer", body: JSON.stringify(data) })
        .then(function (r) { if (!r.ok) throw new Error("send"); return r.json(); })
        .then(function (j) { if (!j || j.ok !== true) throw new Error("send"); res.textContent = "Thank you. We have received your request."; form.reset(); btn.disabled = false; })
        .catch(function () { btn.disabled = false; res.innerHTML = "We couldn’t send your request. Please try again or use our <a class=\"text-link\" href=\"/about/\">contact details</a>."; });
    });
  });

  // Return page: status is read from the server by an opaque reference, never from the URL alone.
  var pay = $("[data-cm-pay]");
  if (pay) {
    var ref = new URLSearchParams(location.search).get("ref");
    var set = function (k) { $$("[data-state]", pay).forEach(function (p) { p.hidden = p.getAttribute("data-state") !== k; }); };
    if (ref) {
      var tries = 0;
      (function poll() {
        fetch("/.netlify/functions/community-order?ref=" + encodeURIComponent(ref), { credentials: "omit", referrerPolicy: "no-referrer" })
          .then(function (r) { if (!r.ok) throw new Error("x"); return r.json(); })
          .then(function (j) { if (j.state === "confirmed") { set("confirmed"); } else if (tries++ < 8) { setTimeout(poll, 3000); } else { set("pending"); } })
          .catch(function () { set("unavailable"); });
      })();
    } else set("unavailable");
  }
})();

// Final iteration (22 Dec 2026). Two small enhancements, both local: no third-party request.
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // 1. Public sessions: when a session's end time has passed in the visitor's browser, move it to "Past sessions" and remove the
  //    register button. Uses ISO timestamps and Date.now() only. Cancelled and rescheduled sessions are never moved by the clock.
  //    The static HTML, metadata and structured data change only at the next build.
  function markPast(el) {
    if (el.classList.contains("is-past")) return;
    el.classList.add("is-past");
    var cta = $("[data-ev-cta]", el);
    if (cta) { cta.textContent = ""; var sp = document.createElement("span"); sp.className = "small"; sp.textContent = "This session has taken place."; cta.appendChild(sp); }
    var eb = $(".eyebrow", el); if (eb) eb.textContent = "Past session";
    var past = $("[data-ev-past]");
    if (past && el.tagName === "LI") {
      past.appendChild(el);
      $$("li[data-cm-ev]", past).sort(function (a, b) { return Date.parse(a.dataset.start) - Date.parse(b.dataset.start); }).forEach(function (x) { past.appendChild(x); });
    }
  }
  function refresh() {
    var now = Date.now(), next = Infinity;
    $$("[data-cm-ev]").forEach(function (el) {
      if (el.dataset.status !== "scheduled") return;
      var end = Date.parse(el.dataset.end);
      if (isNaN(end)) return;
      if (end <= now) markPast(el); else next = Math.min(next, end);
    });
    var up = $("[data-ev-up]"), none = $("[data-ev-none]"), wrap = $("[data-ev-pastwrap]"), pl = $("[data-ev-past]");
    if (up && none) none.hidden = $$("li", up).length > 0;
    if (wrap && pl) wrap.hidden = $$("li", pl).length === 0;
    if (next < Infinity) setTimeout(refresh, Math.min(next - now + 500, 2147483000));
  }
  if ($("[data-cm-ev]")) refresh();

  // 2. Contact form: send in the page (Netlify Forms accepts a urlencoded POST) and show the thank-you message at once.
  //    Without JavaScript the form posts to /impact/thanks/. A failure is shown as an error and never as a success.
  $$("[data-cm-contact]").forEach(function (form) {
    var msg = $("[data-cm-contact-msg]", form), btn = $("button[type=submit]", form);
    var say = function (text, err) { msg.hidden = false; msg.className = "cm-form-status" + (err ? " is-error" : ""); msg.textContent = text; msg.focus(); };
    form.addEventListener("submit", function (e) {
      if (!form.checkValidity() || !window.fetch || !window.URLSearchParams) return; // let the browser show its own validation, or post normally
      e.preventDefault();
      btn.disabled = true;
      var body = new URLSearchParams(new FormData(form)).toString();
      fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body })
        .then(function (r) {
          if (!r.ok) throw new Error("status " + r.status);
          Array.prototype.slice.call(form.children).forEach(function (c) { if (c !== msg) c.hidden = true; });
          say("Thank you for getting in touch. We will review your message and reply if appropriate.", false);
        })
        .catch(function () { btn.disabled = false; say("Your message could not be sent. Nothing has been saved. Please try again later or connect with Dr. Sven Mulfinger on LinkedIn.", true); });
    });
  });
})();
