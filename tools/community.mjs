import fs from "node:fs";
import { ART } from "./event-art.mjs";
// Community pillar (21 Dec 2026): the few dynamic blocks of the 101 Different Minds pages, as build-time macros.
// Everything here renders the DRAFT-safe state: no payment control, no counters, no fabricated numbers. When
// site.config.json community.backend is true, the small script /assets/js/community.js reads the server status
// (netlify/functions/community-status.mjs) and, only when the server reports mode TEST or LIVE, reveals the tier buttons.
// The client never chooses the mode, the tier price or the cap.

export const TIERS = [
  { slug: "member", name: "Founding membership", places: 71, eur: 250, body: "Join the founding community and help shape its first experiences.", cta: "Choose Founding membership" },
  { slug: "patron", name: "Additional support", places: 20, eur: 500, body: "Make a larger contribution towards community development and accessible participation. Optional acknowledgement.", cta: "Choose Additional support" },
  { slug: "champion", name: "Greater support", places: 10, eur: 1000, body: "Help accelerate responsible community development. Optional acknowledgement.", cta: "Choose Greater support" },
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
`;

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
    const names = ["Founding", "Pilot", "Member-led", "Wider impact"], subs = ["Learn what people need", "Test useful experiences", "Support member hosts", "Learn across regions"];
    const st = (CFG.community?.phases || []).concat(["planned", "planned", "planned", "planned"]).slice(0, 4).map((x) => (PH[x] ? x : "planned"));
    return `<ol class="cm-journey" aria-label="Roadmap phases and status">${names.map((n, i) => `<li><span class="cm-jn">${String(i + 1).padStart(2, "0")}</span><span class="cm-jt">${n}</span><span class="cm-js">${subs[i]}</span><span class="cm-chip">${icon(PH[st[i]][1])}<span>${PH[st[i]][0]}</span></span></li>`).join("")}</ol>`;
  };

  // Events (Round 2, 21 Dec 2026): public learning sessions, independent of the founding campaign and of community.backend.
  // Source of truth: src/content/community-events.json. Required fields are validated here, so a bad record stops the build.
  const REQ = ["title", "shortTitle", "tagline", "slug", "start", "end", "timeZone", "host", "price", "format", "url", "description", "metaDescription", "status", "lastVerified"];
  let EV = [];
  try { EV = JSON.parse(fs.readFileSync(new URL("../src/content/community-events.json", import.meta.url), "utf8")).events || []; } catch { EV = []; }
  const seen = new Set();
  for (const e of EV) {
    for (const k of REQ) if (typeof e[k] !== "string" || !e[k].trim()) throw new Error(`community-events.json: "${e.slug || e.title}" is missing "${k}"`);
    if (Number.isNaN(Date.parse(e.start)) || Number.isNaN(Date.parse(e.end)) || Date.parse(e.end) <= Date.parse(e.start)) throw new Error(`community-events.json: "${e.slug}" has an invalid start or end`);
    if (!/^https:\/\//.test(e.url)) throw new Error(`community-events.json: "${e.slug}" registration URL must be https`);
    if (!/^[a-z0-9-]+$/.test(e.slug) || seen.has(e.slug)) throw new Error(`community-events.json: bad or duplicate slug "${e.slug}"`);
    if (!["scheduled", "cancelled", "rescheduled"].includes(e.status)) throw new Error(`community-events.json: "${e.slug}" has an unknown status`);
    if (e.metaDescription.length < 70 || e.metaDescription.length > 170) throw new Error(`community-events.json: "${e.slug}" metaDescription must be 70 to 170 characters`);
    seen.add(e.slug);
  }
  EV = EV.slice().sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
  const nowMs = () => process.env.COMMUNITY_NOW ? Date.parse(process.env.COMMUNITY_NOW) : Date.now(); // COMMUNITY_NOW is for tests only
  const isPast = (e) => Date.parse(e.end) <= nowMs();
  const fmtIn = (iso, tz, o) => new Intl.DateTimeFormat("en-GB", { timeZone: tz, ...o }).format(new Date(iso));
  const dateLong = (e) => fmtIn(e.start, e.timeZone, { day: "numeric", month: "long", year: "numeric" });
  const tzName = (iso, tz) => new Intl.DateTimeFormat(tz === "America/New_York" ? "en-US" : "en-GB", { timeZone: tz, timeZoneName: "short" }).format(new Date(iso)).split(" ").pop();
  const hm = (iso, tz) => fmtIn(iso, tz, { hour: "2-digit", minute: "2-digit", hour12: false });
  const timeRange = (e) => `${hm(e.start, e.timeZone)}–${hm(e.end, e.timeZone)} ${tzName(e.start, e.timeZone)} / ${hm(e.start, "America/New_York")}–${hm(e.end, "America/New_York")} ${tzName(e.start, "America/New_York")}`;
  const statusBadge = (e) => e.status === "cancelled" ? `<p class="cm-ev-status"><strong>Cancelled.</strong> ${esc(e.note || "This session will not take place.")}</p>` : e.status === "rescheduled" ? `<p class="cm-ev-status"><strong>Rescheduled.</strong> ${esc(e.note || "Please check the registration page for the new date.")}</p>` : "";
  const art = (e) => ART[e.slug];
  const cover = (e, eager) => { const a = art(e); const b = `/assets/img/community/events/${e.slug}`; return a ? `<img class="cm-evc-img" src="${b}-800.webp" srcset="${b}-480.webp 480w, ${b}-800.webp 800w, ${b}-1200.webp 1200w" sizes="(min-width: 64rem) 22rem, (min-width: 40rem) 40rem, 100vw" width="800" height="450" loading="${eager ? "eager" : "lazy"}" decoding="async" alt="${esc(a.alt)}">` : ""; };
  const ctaFor = (e) => isPast(e) ? (e.replayUrl ? `<a class="btn btn-secondary" href="${esc(e.replayUrl)}">Watch the replay</a>` : `<span class="small">This session has taken place.</span>`) : e.status === "cancelled" ? "" : `<a class="btn btn-primary" href="${esc(e.url)}" data-ev-register>Register free on Maven<span class="visually-hidden">: ${esc(e.title)}</span></a>`;
  const card = (e) => `<li class="cm-evc${isPast(e) ? " is-past" : ""}${e.status !== "scheduled" ? " is-" + e.status : ""}" data-cm-ev data-start="${esc(e.start)}" data-end="${esc(e.end)}" data-status="${esc(e.status)}">
  ${cover(e)}
  <div class="cm-evc-body">
    <h3><a href="/community/events/${esc(e.slug)}/">${esc(e.title)}</a></h3>
    <p class="cm-evc-when">${icon("clock")}<span><time datetime="${esc(e.start)}">${esc(dateLong(e))}</time>, ${esc(timeRange(e))}</span></p>
    ${statusBadge(e)}<p>${esc(e.description)}</p>
    <ul class="cm-evc-learn" aria-label="What you will do">${(e.outcomes || []).map((o) => `<li>${esc(o)}</li>`).join("")}</ul>
    <p class="cm-evc-meta">Hosted by ${esc(e.host)} <span aria-hidden="true">|</span> ${esc(e.price)} <span aria-hidden="true">|</span> ${esc(e.format)} <span aria-hidden="true">|</span> 60 minutes</p>
    <p class="cm-evc-cta"><span data-ev-cta>${ctaFor(e)}</span><a class="text-link" href="/community/events/${esc(e.slug)}/">Session details<span class="visually-hidden">: ${esc(e.title)}</span></a></p>
  </div>
</li>`;
  // Static, readable list first. community.js re-sorts nothing: it only moves a card to "Past sessions" when its end time has
  // passed in the visitor's browser (local clock, no network). Cancelled and rescheduled cards are never moved by the clock.
  const events = () => {
    const up = EV.filter((e) => !isPast(e)), past = EV.filter(isPast);
    return `<p class="cm-ev-none" data-ev-none${up.length ? " hidden" : ""}>No public sessions are scheduled at the moment. When new dates are confirmed, they will appear here with their time, format, host and registration link.</p><ol class="cm-evlist" data-ev-up>${up.map(card).join("")}</ol><p class="cm-ev-note">Registration takes place on Maven, not on My Spiky Profile. It is separate from the community and from founding membership.</p><div data-ev-pastwrap${past.length ? "" : " hidden"}><h3 class="cm-past-h">Past sessions</h3><ol class="cm-evlist" data-ev-past>${past.map(card).join("")}</ol></div>`;
  };
  // Compact preview for /community/ and /community/founding-members/: three dated links, not a copy of the events page.
  const eventsmini = () => {
    const up = EV.filter((e) => !isPast(e) && e.status !== "cancelled").slice(0, 3);
    if (!up.length) return "";
    return `<section class="cm-evmini" aria-labelledby="evm-h"><div class="wrap"><div class="cm-evmini-head"><h2 id="evm-h">Free live sessions</h2><a class="text-link" href="/community/events/">All upcoming events</a></div><ul>${up.map((e) => `<li><a href="/community/events/${esc(e.slug)}/"><span class="cm-evm-date">${fmtIn(e.start, e.timeZone, { day: "numeric", month: "short" })}</span><span class="cm-evm-t">${esc(e.shortTitle)}</span><span class="cm-evm-s">${esc(e.tagline)}</span></a></li>`).join("")}</ul></div></section>`;
  };
  // Founding page link: the free sessions are the way to get to know the project while the campaign is closed.
  const freelink = () => `<p class="cm-freelink">${icon("people")}<span>Get to know the project at a <a class="text-link" href="/community/events/">free live session</a>.</span></p>`;

  // One detail page per session: a unique, crawlable address with Event structured data. Fully virtual events are not eligible for
  // Google's Event rich results, so the markup is for clarity and discovery only. No rich result is promised.
  const eventPage = (slug) => {
    const e = EV.find((x) => x.slug === slug); if (!e) return null;
    const url = `${CFG.siteUrl}/community/events/${e.slug}/`;
    const past = isPast(e);
    const pastDesc = (x) => { const d = `Past session held on ${dateLong(x)} with ${x.host}. ${x.description}`; return d.length <= 170 ? d : `Past session held on ${dateLong(x)} with ${x.host}. ${x.tagline}`; };
    const meta = { ui: "editorial", community: true, path: `/community/events/${e.slug}/`, nav: "community", title: past ? `Past session: ${e.title} | My Spiky Profile` : e.metaTitle, description: past ? pastDesc(e) : e.metaDescription, breadcrumb: [["Home", "/"], ["Community", "/community/"], ["Events", "/community/events/"], [e.shortTitle, `/community/events/${e.slug}/`]], updated: e.lastVerified, ogTitle: e.title,
      eventLd: { "@type": "Event", "@id": url + "#event", name: e.title, description: e.description, url, startDate: e.start, endDate: e.end, eventStatus: e.status === "cancelled" ? "https://schema.org/EventCancelled" : e.status === "rescheduled" ? "https://schema.org/EventRescheduled" : "https://schema.org/EventScheduled", eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode", location: { "@type": "VirtualLocation", url: e.url }, organizer: { "@id": "PERSON" }, performer: { "@id": "PERSON" }, isAccessibleForFree: true, ...(past || e.status === "cancelled" ? {} : { offers: { "@type": "Offer", url: e.url, price: "0", priceCurrency: "EUR", availability: "https://schema.org/InStock" } }), ...(e.language ? { inLanguage: e.language } : {}) } };
    const body = `<header class="page-hero cm-ev-hero" data-cm-ev data-start="${esc(e.start)}" data-end="${esc(e.end)}" data-status="${esc(e.status)}"><div class="wrap cm-ev-herogrid"><div>
  <p class="eyebrow">${past ? "Past session" : "Free online session"}</p>
  ${spike(2)}
  <h1>${esc(e.title)}</h1>
  <p class="lead">${esc(e.description)}</p>
  ${statusBadge(e)}
  <dl class="cm-ev-facts"><div><dt>When</dt><dd><time datetime="${esc(e.start)}">${esc(dateLong(e))}</time><br>${esc(timeRange(e))}</dd></div><div><dt>Format</dt><dd>${esc(e.format)}, 60 minutes</dd></div><div><dt>Price</dt><dd>${esc(e.price)}</dd></div><div><dt>Host</dt><dd>${esc(e.host)}</dd></div>${e.language ? `<div><dt>Language</dt><dd>${esc(e.language)}</dd></div>` : ""}</dl>
  <div class="cta-row"><span data-ev-cta>${past ? '<span class="small">This session has taken place.</span>' : e.status === "cancelled" ? "" : `<a class="btn btn-primary btn-lg" href="${esc(e.url)}" data-ev-register>Register free on Maven</a>`}</span><a class="btn btn-secondary" href="/community/events/">All free sessions</a></div>
  <p class="small">Registration takes place on Maven, not on My Spiky Profile. You do not need a diagnosis or founding membership.</p>
</div>${cover(e, true)}</div></header>
<section class="section" aria-labelledby="about-h"><div class="wrap grid-2">
  <div><h2 id="about-h">About this session</h2></div>
  <div><p>${esc(e.description)}</p><h3>What you will do</h3><ul>${(e.outcomes || []).map((o) => `<li>${esc(o)}</li>`).join("")}</ul><p>This is an educational session, not therapy, diagnosis or medical advice. Share only what feels comfortable to you.</p><p>${esc(e.host)} created My Spiky Profile. He is an engineer and researcher with a doctorate in engineering (Dr.-Ing.), not a medical doctor, psychiatrist or clinical psychologist. <a class="text-link" href="/about/">About the founder</a>.</p></div>
</div></section>
<section class="section tint" aria-labelledby="rel-h"><div class="wrap"><h2 id="rel-h">Keep exploring</h2>
  <ul class="link-list"><li><a class="text-link" href="/what-is-a-spiky-profile/">What is a Spiky Profile?</a></li><li><a class="text-link" href="/understand-your-mind/adhd/">Understand ADHD</a></li><li><a class="text-link" href="/guides/gender-masking-and-adaptation/">Masking, adaptation and energy</a></li><li><a class="text-link" href="/guides/spiky-profile-scientific-evidence/">The scientific evidence</a></li><li><a class="text-link" href="/community/">The My Spiky Profile community</a></li></ul>
  <p class="small">Details last checked on ${esc(fmtIn(e.lastVerified, "UTC", { day: "numeric", month: "long", year: "numeric" }))}. Registration and dates are managed on Maven.</p>
</div></section>`;
    return { meta, body };
  };
  const eventSlugs = () => EV.map((e) => e.slug);

  // Contact form (Round 2): a static Netlify Forms form, independent of community.backend and of the campaign. No function, no
  // third-party script. Netlify stores the submission and emails the owner. The privacy notice describes it.
  const FORM_ON = CFG.community?.contactForm === true; // owner/legal release gate: when false, no form markup exists at all
  const formwords = (arg) => arg === "short" ? (FORM_ON ? "one optional contact form (on the commitments page), no accounts" : "no forms, no accounts") : arg === "lead" ? (FORM_ON ? "Its only form is an optional contact form on the commitments page. It has no accounts" : "It has no forms, no accounts") : (FORM_ON ? "one optional contact form" : "no forms");
  const formprivacy = () => FORM_ON ? `<h2 id="form">The contact form</h2>
    <p>The commitments page has an optional form for general enquiries and collaboration proposals. It asks for your email address and a message, and optionally your name, your organisation and how you would like to contribute. We use it only to reply to you. The proposed legal basis is our legitimate interest in answering enquiries (Article 6(1)(f) GDPR), and the controller and the arrangements below are subject to owner and legal review before release. Netlify, our hosting provider and processor, stores submissions and forwards them to us. We plan to keep a message for up to 12 months after the last contact unless it leads to an engagement. Please do not send medical information, diagnoses, assessment results or details about other people: this form is not a channel for health data, and a tick box would not make that appropriate. You can ask for access, correction or deletion, object, or complain to your data protection authority, by writing to <a href="mailto:{{op:privacyEmail}}">{{op:privacyEmail}}</a>. The form sets no cookies, loads no third-party script and is kept separate from assessment results, research data and aggregate usage counts. It does not enrol you in a mailing list.</p>` : "";
  const contactsection = () => FORM_ON ? `<section class="section" id="contribute-cause" aria-labelledby="cc-h">
  <div class="wrap grid-2">
    <div>
      <h2 id="cc-h">Contribute to the cause</h2>
      <p>Would you like to help us build a world that works for every kind of mind? Share an idea or tell us how your expertise, time, research or collaboration could contribute.</p>
      <p>You can also connect with Dr. Sven Mulfinger on <a class="text-link" href="https://www.linkedin.com/in/svenmulfinger">LinkedIn</a>.</p>
      <p class="small">We use your details only to reply to you. Read the <a class="text-link" href="/privacy/#form">privacy notice</a>.</p>
    </div>
    <div>${contactform()}</div>
  </div>
</section>` : `<section class="section" id="contribute-cause" aria-labelledby="cc-h">
  <div class="wrap"><h2 id="cc-h">Contribute to the cause</h2>
  <p>Want to share an idea or explore a collaboration? Connect with Dr. Sven Mulfinger on <a class="text-link" href="https://www.linkedin.com/in/svenmulfinger">LinkedIn</a>. Please do not send health information or assessment results.</p></div>
</section>`;
  // Contact form (Round 2, revised in the final iteration): a static Netlify Forms form, independent of community.backend and of
  // the campaign. community.js sends it in the page and shows the thank-you message; without JavaScript it posts to /impact/thanks/.
  const contactform = () => `<form class="cm-form" name="contribute-cause" method="post" action="/impact/thanks/" data-netlify="true" netlify-honeypot="company" data-cm-contact>
<div class="cm-form-status" role="status" aria-live="polite" tabindex="-1" data-cm-contact-msg hidden></div>
<input type="hidden" name="form-name" value="contribute-cause">
<p class="small">Only the email address and the message are required.</p>
<p class="cm-hp" aria-hidden="true"><label>Leave this field empty<input type="text" name="company" tabindex="-1" autocomplete="off"></label></p>
<div class="cm-field"><label for="cc-name">Your name (optional)</label><input id="cc-name" name="name" type="text" autocomplete="name" maxlength="120"></div>
<div class="cm-field"><label for="cc-email">Email address (required)</label><input id="cc-email" name="email" type="email" autocomplete="email" required maxlength="200"></div>
<div class="cm-field"><label for="cc-org">Organisation (optional)</label><input id="cc-org" name="organisation" type="text" autocomplete="organization" maxlength="160"></div>
<div class="cm-field"><label for="cc-how">How would you like to contribute? (optional)</label><select id="cc-how" name="contribution"><option value="">Choose one</option><option>Expertise or professional skills</option><option>Research or evidence</option><option>Partnership or collaboration</option><option>Funding or sponsorship</option><option>An idea for the community</option><option>Something else</option></select></div>
<div class="cm-field"><label for="cc-msg">Your message (required)</label><p class="cm-hint" id="cc-msg-h">Up to 1,500 characters. Please do not include medical information, diagnoses, assessment results or other sensitive personal information, including details about other people. This form is for general enquiries and collaboration proposals.</p><textarea id="cc-msg" name="message" rows="6" required maxlength="1500" aria-describedby="cc-msg-h"></textarea></div>
<div class="cm-field"><label class="cm-check"><input type="checkbox" name="privacy_read" value="yes" required> I have read the <a class="text-link" href="/privacy/#form">privacy notice</a>. (required)</label></div>
<button class="btn btn-primary" type="submit">Send my message</button>
</form>`;

  const home = () => !CFG.community || CFG.community.status !== "public" ? "" : `<section class="section cm-home" aria-labelledby="cm-home-h">
  <div class="wrap grid-2">
    <div><h2 id="cm-home-h">Different minds. Shared discoveries.</h2></div>
    <div>
      <p>Understanding how your mind works is personal. You do not have to explore it alone. We are creating a community where different minds can learn from one another.</p>
      <div class="cta-row"><a class="btn btn-secondary" href="/community/">Explore the community</a></div>
    </div>
  </div>
</section>`;

  return { macro: { interest, progress, tiers, checkout, terms, home, register, suggest, dots, phases, events, eventsmini, freelink, contactform, contactsection, formprivacy, formwords, icon: (n) => icon(n), spike }, eventPage, eventSlugs, backend };
}
