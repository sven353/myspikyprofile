// Community pillar (21 Dec 2026): the few dynamic blocks of the 101 Different Minds pages, as build-time macros.
// Everything here renders the DRAFT-safe state: no payment control, no counters, no fabricated numbers. When
// site.config.json community.backend is true, the small script /assets/js/community.js reads the server status
// (netlify/functions/community-status.mjs) and, only when the server reports mode TEST or LIVE, reveals the tier buttons.
// The client never chooses the mode, the tier price or the cap.

export const TIERS = [
  { slug: "member", name: "Founding Member", places: 71, eur: 250, lead: "Become one of our first 101 founding members.", body: "12 months of founding membership from community activation; invitations to founding Spiky Circles and educational meetings; early access to community pilots as they become available; opportunities to propose ideas and help shape priorities.", cta: "Choose Founding Member" },
  { slug: "patron", name: "Founding Patron", places: 20, eur: 500, lead: "Support the development of a more accessible community.", body: "Everything included in Founding Member, plus an additional contribution to development and accessibility; optional acknowledgement as a Founding Patron; invitations to dedicated community development conversations.", cta: "Choose Founding Patron" },
  { slug: "champion", name: "Founding Champion", places: 10, eur: 1000, lead: "Help accelerate responsible community development.", body: "Everything included in Founding Member, plus a larger contribution to community development and accessibility; optional acknowledgement as a Founding Champion; invitations to quarterly strategic conversations during the founding year.", cta: "Choose Founding Champion" },
];
export const CAP = TIERS.reduce((n, t) => n + t.places, 0);
export const GROSS = TIERS.reduce((n, t) => n + t.places * t.eur, 0);
const fmt = (n) => "€" + n.toLocaleString("en-GB");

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
<p class="cm-counter-closed" data-cm-closed>Campaign not yet open.</p>
<p>The founding campaign is being prepared. Register your interest to receive an invitation when it opens.</p>
<div class="cm-counters" data-cm-counters hidden>
<p>Founding members confirmed: <span data-cm-count>0</span> of ${CAP}</p>
<p>Founding contributions received: <span data-cm-net>0</span> of ${fmt(GROSS)}</p>
<p class="small" data-cm-asof></p>
<p class="small">Numbers reflect verified, settled payments, less refunds and reversals, before payment fees and tax deductions. Available places may change while someone completes checkout.</p>
</div>
<p class="small" data-cm-unavailable hidden>Progress is temporarily unavailable.</p>
<p class="cm-testtag" data-cm-test hidden>Test data</p>
</div>`;

  const tiers = () => `<div class="cm-tiers">${TIERS.map((t) => `<article class="cm-tier" aria-labelledby="tier-${t.slug}-h">
<h3 id="tier-${t.slug}-h">${t.name}</h3>
<p class="cm-price"><span class="visually-hidden">One-off price: </span>${fmt(t.eur)}</p>
<p class="cm-places">${t.places} places</p>
<p class="cm-lead-in">${t.lead}</p>
<p>${t.body}</p>
<p class="cm-avail" data-cm-avail="${t.slug}" hidden></p>
<button class="btn btn-primary" type="button" data-cm-choose="${t.slug}" data-cm-name="${t.name}" hidden>${t.cta}</button>
</article>`).join("")}</div>
<p class="cm-note" data-cm-closed><a class="text-link" href="#register-interest">Register your interest</a> to receive an invitation when the campaign opens.</p>`;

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

  // The proposed purchase terms stay inside a template: they are not rendered, and so not published, until the server reports TEST or LIVE.
  const terms = () => `<p data-cm-closed>Paid membership is not yet available; we will publish confirmed terms before opening.</p>
<template data-cm-terms-tpl><p>This is a one-off advance payment for 12 months of founding membership, starting when the founding community activates. It is not a subscription and does not renew automatically. Our proposed campaign review date is 31 March 2027. We intend to launch the founding cohort when at least 15 paid memberships and €5,000 in verified net paid contributions have been reached, and the minimum programme and safety arrangements are ready. If we do not proceed, we will refund the membership payment in full. Your applicable consumer rights are not affected.</p></template>
<div data-cm-terms hidden></div>`;

  const home = () => !CFG.community || CFG.community.status !== "public" ? "" : `<section class="section cm-home" aria-labelledby="cm-home-h">
  <div class="wrap grid-2">
    <div><h2 id="cm-home-h">Different minds. Shared discoveries.</h2></div>
    <div>
      <p>Understanding how your mind works is personal. You do not have to explore it alone. We are creating a community where different minds can learn from one another.</p>
      <div class="cta-row"><a class="btn btn-secondary" href="/community/">Explore the community</a></div>
    </div>
  </div>
</section>`;

  return { macro: { interest, progress, tiers, checkout, terms, home }, backend };
}
