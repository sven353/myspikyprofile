import fs from "node:fs";
// Community pillar (21 Dec 2026): the few dynamic blocks of the 101 Different Minds pages, as build-time macros.
// Everything here renders the DRAFT-safe state: no payment control, no counters, no fabricated numbers. When
// site.config.json community.backend is true, the small script /assets/js/community.js reads the server status
// (netlify/functions/community-status.mjs) and, only when the server reports mode TEST or LIVE, reveals the tier buttons.
// The client never chooses the mode, the tier price or the cap.

export const TIERS = [
  { slug: "member", name: "Founding Member", places: 71, eur: 250, body: "Join the founding community and help shape its first experiences.", cta: "Choose Founding Member" },
  { slug: "patron", name: "Founding Patron", places: 20, eur: 500, body: "Make a larger contribution towards community development and accessible participation. Optional acknowledgement as a Founding Patron.", cta: "Choose Founding Patron" },
  { slug: "champion", name: "Founding Champion", places: 10, eur: 1000, body: "Help accelerate responsible community development. Optional acknowledgement as a Founding Champion.", cta: "Choose Founding Champion" },
];
export const CAP = TIERS.reduce((n, t) => n + t.places, 0);
export const GROSS = TIERS.reduce((n, t) => n + t.places * t.eur, 0);
const fmt = (n) => "€" + n.toLocaleString("en-GB");

// 24px line icons (decorative: aria-hidden). One inline set, no library.
const ICONS = {
  spike: '<polyline points="3,16 7,8 11,17 15,6 21,13"/>',
  people: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M17 14c2.5 0 4.5 1.8 4.5 4.5"/>',
  notebook: '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 3v18M12 8h4M12 12h4"/>',
  flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M8 15h8"/>',
  mappin: '<path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 0 0-13 0C5.5 15 12 21 12 21z"/><circle cx="12" cy="10" r="2.3"/>',
  shield: '<path d="M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6z"/><path d="M9 12l2.2 2.2L15 10"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  quote: '<path d="M4 19v-6a5 5 0 0 1 5-5"/><path d="M4 13h5v6H4z"/><path d="M14 19v-6a5 5 0 0 1 5-5"/><path d="M14 13h5v6h-5z"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="1.5"/><path d="M9 7V5h6v2M3 13h18"/>',
  leaf: '<path d="M5 19c0-8 5-14 15-14 0 9-5 15-13 15"/><path d="M5 19c3-5 6-8 10-10"/>',
  cycle: '<path d="M5 12a7 7 0 0 1 12-4.5M19 12a7 7 0 0 1-12 4.5"/><path d="M17 3v4.5h-4.5M7 21v-4.5h4.5"/>',
  network: '<circle cx="6" cy="6" r="2.2"/><circle cx="18" cy="8" r="2.2"/><circle cx="12" cy="18" r="2.2"/><path d="M8 7l8 1M7 8l4 8M17 10l-4 6"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
};
// Spiky motif: a locally drawn polyline with 5 to 7 varied points. Decorative, no axis, no diagnostic meaning.
const SPIKES = [
  [[4, 26], [22, 8], [40, 24], [58, 5], [78, 21], [98, 12], [116, 22]],
  [[4, 14], [20, 28], [42, 10], [60, 22], [84, 6], [116, 18]],
  [[4, 22], [24, 12], [38, 27], [64, 9], [88, 24], [104, 7], [116, 16]],
  [[4, 10], [28, 24], [46, 14], [70, 29], [92, 8], [116, 20]],
  [[4, 24], [18, 14], [44, 26], [62, 10], [80, 19], [116, 6]],
  [[4, 18], [26, 5], [48, 20], [66, 28], [90, 12], [116, 24]],
];
const icon = (n, cls = "cm-ico") => `<svg class="${cls}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[n] || ICONS.spike}</svg>`;
const spike = (k) => { const pts = SPIKES[Number(k) % SPIKES.length] || SPIKES[0]; return `<svg class="cm-spike" viewBox="0 0 120 34" width="120" height="34" fill="none" aria-hidden="true" focusable="false"><polyline points="${pts.map((p) => p.join(",")).join(" ")}" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>${pts.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="currentColor"/>`).join("")}</svg>`; };
const dotGroup = (n) => `<span class="cm-dotgrp">${"<i></i>".repeat(n)}</span>`;

export function createCommunity({ esc, CFG }) {
  const C = CFG.community || {};
  const backend = C.backend === true;
  const interestNote = `<p class="cm-note" role="note">Interest registration is not open yet. This page will be updated when it is.</p>`;

  function interest(ctx) {
    if (!backend) return interestNote;
    const topics = [["peer", "Peer conversations"], ["resources", "Practical resources"], ["events", "Educational events"], ["access", "Accessibility"], ["chapters", "Local chapters"], ["other", "Other"]];
    const idea = ctx === "contribute" && C.ideaField === true;
    const id = "cm-" + ctx;
    const cta = ctx === "contribute" ? "Send my suggestion" : "Register my interest";
    return `<form class="cm-form" id="${id}" method="post" action="/.netlify/functions/community-interest" data-cm-interest novalidate>
<p class="small">Fields marked required are needed to send the form. Everything else is optional.</p>
<input type="hidden" name="context" value="${esc(ctx)}">
<p class="cm-hp" aria-hidden="true"><label>Leave this field empty<input type="text" name="company" tabindex="-1" autocomplete="off"></label></p>
<div class="cm-field"><label for="${id}-email">Email address (required)</label><p class="cm-hint" id="${id}-email-h">We use it only to reply to this request or to invite you when the campaign opens. We do not use it for marketing unless you tick the separate box below.</p><input id="${id}-email" name="email" type="email" required autocomplete="email" aria-describedby="${id}-email-h"></div>
<fieldset class="cm-field"><legend>What would you like to help shape? (optional)</legend>${topics.map(([v, l]) => `<label class="cm-check"><input type="checkbox" name="topics" value="${v}"> ${l}</label>`).join("")}</fieldset>
${idea ? `<div class="cm-field"><label for="${id}-idea">Your idea (optional)</label><p class="cm-hint" id="${id}-idea-h">Up to 500 characters. Please include no health information and no details about other people. Ideas are reviewed privately.</p><textarea id="${id}-idea" name="idea" rows="5" maxlength="500" aria-describedby="${id}-idea-h"></textarea></div>` : ""}
<div class="cm-field"><label for="${id}-lang">Preferred language (optional)</label><select id="${id}-lang" name="language"><option value="">No preference</option><option value="en">English</option><option value="es">Spanish</option><option value="fr">French</option><option value="de">German</option><option value="other">Other</option></select></div>
<div class="cm-field"><label class="cm-check"><input type="checkbox" name="contact_permission" value="yes" required> I agree to be contacted about this request. (required)</label></div>
<div class="cm-field"><label class="cm-check"><input type="checkbox" name="newsletter" value="yes"> I would also like to receive optional community news and updates.</label></div>
<button class="btn btn-primary" type="submit">${cta}</button>
<p class="cm-result" role="status" aria-live="polite" data-cm-result></p>
<p class="small">Notice version: community-2026-12-21. See the <a class="text-link" href="/privacy/">privacy notice</a>.</p>
</form>`;
  }

  const progress = () => `<div class="cm-progress" data-cm-progress${backend ? ' data-cm-status-url="/.netlify/functions/community-status"' : ""}>
<p class="cm-chip" data-cm-closed data-cm-chip>${icon("clock")}<span>Campaign not open yet</span></p>
<p data-cm-closed data-cm-statusmsg>The founding campaign is not open yet. We are preparing the first experiences and confirming the membership details.</p>
<div class="cm-counters" data-cm-counters hidden>
<p>Founding members confirmed: <span data-cm-count>0</span> of ${CAP}</p>
<p>Founding contributions received: <span data-cm-net>0</span> of ${fmt(GROSS)}</p>
<p class="small" data-cm-asof></p>
<p class="small">Numbers reflect verified, settled payments, less refunds and reversals, before payment fees and tax deductions. Available places may change while someone completes checkout.</p>
</div>
<p class="small" data-cm-unavailable hidden>We cannot confirm availability right now. Please try again later.</p>
<p class="cm-testtag" data-cm-test hidden>Test data</p>
</div>`;

  const tiers = () => `<div class="cm-tiers">${TIERS.map((t) => `<article class="cm-tier" aria-labelledby="tier-${t.slug}-h">
<h3 id="tier-${t.slug}-h">${t.name}</h3>
<p class="cm-price"><span class="visually-hidden">One-off price: </span>${fmt(t.eur)}</p>
<p class="cm-places">${t.places} places</p>
<p>${t.body}</p>
<p class="cm-avail" data-cm-avail="${t.slug}" hidden></p>
<button class="btn btn-primary" type="button" data-cm-choose="${t.slug}" data-cm-name="${t.name}" hidden>${t.cta}</button>
</article>`).join("")}</div>
<p class="cm-note" data-cm-closed>The tiers above are informational while the campaign is closed. <a class="text-link" href="/community/roadmap/">Explore the community roadmap.</a></p>`;

  const checkout = () => `<div class="cm-checkout" id="checkout-summary" data-cm-summary hidden aria-labelledby="cm-sum-h">
<h3 id="cm-sum-h">Checkout summary</h3>
<p>Founding membership: <span data-cm-tier-name></span></p>
<p>One-off payment: <span data-cm-total></span></p>
<p>12 months from activation. No automatic renewal.</p>
<p>You are supporting a community in development. Please read the campaign terms, community charter and privacy notice before continuing.</p>
<label class="cm-check"><input type="checkbox" data-cm-terms-ok> I have read the campaign terms, the community charter and the privacy notice. (required)</label>
<div class="cta-row"><button class="btn btn-primary" type="button" data-cm-go>Continue to secure checkout</button></div>
<p class="cm-result" role="status" aria-live="polite" data-cm-result></p>
</div>`;

  // The proposed LIVE terms stay inside a template: they are not rendered, and so not published, until the server reports TEST or LIVE.
  const terms = () => `<p data-cm-closed>Paid founding membership is not available yet. We will publish confirmed prices, membership terms, programme details and launch conditions before opening. The prices shown are proposed. No payment is being requested.</p>
<template data-cm-terms-tpl><h3>Proposed terms summary</h3><p>One-off advance membership payment for 12 months from activation; no automatic renewal.</p><p>Proposed review date: 31 March 2027. We intend to activate when at least 15 paid memberships and €5,000 in verified net paid contributions have been reached and the minimum programme and safety arrangements are ready. If we decide not to proceed, we will refund the membership payment in full. Your applicable consumer rights are not affected.</p></template>
<div data-cm-terms hidden></div>`;

  // Interest registration exists only when a real, configured consent flow exists (community.backend). Otherwise nothing is rendered.
  const register = (ctx) => !backend ? "" : `<section class="section tint" id="register-interest" aria-labelledby="ri-h" data-cm-closed>
  <div class="wrap grid-2">
    <div><h2 id="ri-h">Register your interest</h2><p>Interested in helping shape the community? Leave your email and we will let you know when the founding campaign opens.</p></div>
    <div>${interest(ctx || "founding")}</div>
  </div>
</section>`;
  const suggest = () => backend ? ` <a class="text-link" href="/community/contribute/">Suggest a topic or idea</a>.` : "";

  const dots = (arg) => `<div class="cm-dots" aria-hidden="true"${arg === "live" ? " data-cm-dots" : ""}>${dotGroup(71)}${dotGroup(20)}${dotGroup(10)}</div>`;

  const PH = { planned: ["Planned", "clock"], progress: ["In progress", "cycle"], live: ["Live", "check"] };
  const phases = () => {
    const names = ["Founding", "Pilot", "Member-led", "Wider impact"];
    const st = (CFG.community?.phases || []).concat(["planned", "planned", "planned", "planned"]).slice(0, 4).map((x) => (PH[x] ? x : "planned"));
    return `<ol class="cm-journey" aria-label="Roadmap phases and status">${names.map((n, i) => `<li><span class="cm-jn">${String(i + 1).padStart(2, "0")}</span><span class="cm-jt">${n}</span><span class="cm-chip">${icon(PH[st[i]][1])}<span>${PH[st[i]][0]}</span></span></li>`).join("")}</ol>`;
  };

  // Events: rendered only from confirmed data in src/content/community-events.json. No event is invented.
  const events = () => {
    let list = [];
    try { list = JSON.parse(fs.readFileSync(new URL("../src/content/community-events.json", import.meta.url), "utf8")).events || []; } catch { list = []; }
    const need = ["title", "start", "timeZone", "format", "language", "host", "url"];
    const ok = list.filter((e) => need.every((k) => typeof e[k] === "string" && e[k].trim()) && !Number.isNaN(Date.parse(e.start)));
    if (!ok.length) return `<p>Our first Spiky Circles are being prepared. No dates have been confirmed yet. When events are ready, we will publish their time, format, language, host and participation arrangements here.</p>`;
    const when = (e) => new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: e.timeZone, timeZoneName: "short" }).format(new Date(e.start));
    return `<ul class="cm-events">${ok.sort((a, b) => Date.parse(a.start) - Date.parse(b.start)).map((e) => `<li class="cm-event"><h3>${esc(e.title)}</h3><dl><div><dt>When</dt><dd><time datetime="${esc(e.start)}">${esc(when(e))}</time></dd></div><div><dt>Format</dt><dd>${esc(e.format)}</dd></div><div><dt>Language</dt><dd>${esc(e.language)}</dd></div><div><dt>Host</dt><dd>${esc(e.host)}</dd></div></dl>${e.description ? `<p>${esc(e.description)}</p>` : ""}<p><a class="btn btn-secondary" href="${esc(e.url)}">View event details</a></p></li>`).join("")}</ul>`;
  };

  const home = () => !CFG.community || CFG.community.status !== "public" ? "" : `<section class="section cm-home" aria-labelledby="cm-home-h">
  <div class="wrap grid-2">
    <div><h2 id="cm-home-h">Different minds. Shared discoveries.</h2></div>
    <div>
      <p>Understanding how your mind works is personal. You do not have to explore it alone. We are creating a community where different minds can learn from one another.</p>
      <div class="cta-row"><a class="btn btn-secondary" href="/community/">Explore the community</a></div>
    </div>
  </div>
</section>`;

  return { macro: { interest, progress, tiers, checkout, terms, home, register, suggest, dots, phases, events, icon: (n) => icon(n), spike }, backend };
}
