// Builds the static site into public/ from src/ and site.config.json. No dependencies: Node 20 or later.
//   node tools/build.mjs           build and run the release checks (Netlify runs this)
// The build stops with an error if a check fails, so a broken page never reaches production.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import * as G from "./graphics.mjs";
import * as W from "./wave.mjs";
import { comparePair } from "./compare.mjs";
import { CARDS } from "./social.mjs";
const SOCIAL_V = "?v=41";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), SRC = ROOT + "/src", PREVIEW = process.env.GUIDES_PREVIEW === "1", OUT = ROOT + (PREVIEW ? "/public-preview" : "/public"); // Stage 21: GUIDES_PREVIEW=1 builds the whole site plus the unpublished Knowledge Hub into public-preview/
const CFG = JSON.parse(fs.readFileSync(ROOT + "/site.config.json", "utf8"));
const FAQ = JSON.parse(fs.readFileSync(SRC + "/content/faq.json", "utf8"));
const FAQLIB = JSON.parse(fs.readFileSync(SRC + "/content/faq-library.json", "utf8")).chapters; // Stage 17: the editorial FAQ library for /faq/
const REFS = JSON.parse(fs.readFileSync(SRC + "/content/references.json", "utf8"));
const V = CFG.assetVersion, SITE = CFG.siteUrl;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const errors = [], warn = (m) => errors.push(m);

// ---------- shared pieces ----------
// Stage 31: navigation follows visitor intentions (Spiky Profiles, Knowledge Hub, For professionals), not the editorial inventory.
// An item is shown only when its destination exists. href may be a function of the hub inventory that returns null while a guide is not published,
// so a link appears on its own when the guide is published and never before. "hub: true" needs the Knowledge Hub landing page to be built.
const pubRoute = (key) => { const e = HUB.byKey[key]; return e && HUB.published(e) ? e.route : null; };
const catLive = (cat) => HUB.ENTRIES.some((e) => e.category === cat && HUB.published(e));
// Stage 33: the four condition entries are honest about their destination. Until the dedicated guide is published they are labelled as fictional
// examples and link to the example page. When the guide is published (status "published" in guides.json) the entry switches to the guide by itself.
const COND = { adhd: ["GUIDE-05", "ADHD", "/understand-your-mind/adhd/"], autism: ["GUIDE-06", "Autism", "/understand-your-mind/autism/"], dyslexia: ["GUIDE-07", "Dyslexia", "/understand-your-mind/dyslexia/"], giftedness: ["GUIDE-08", "Giftedness", "/understand-your-mind/giftedness/"] };
const condLink = (k) => { const [g, name, ex] = COND[k], r = pubRoute(g); return r ? { href: r, t: name, d: "Research and what a profile can show" } : { href: ex, t: name + " example", d: "A fictional example profile" }; };
const GA_NAV = JSON.parse(fs.readFileSync(new URL("../src/content/gender-adaptation.json", import.meta.url), "utf8"))["en-GB"].research;
const NAV = [
  { k: "profiles", label: "Spiky Profiles", sub: [
    { k: "spiky", href: "/what-is-a-spiky-profile/", t: "What is a Spiky Profile?", d: "The idea, in plain language" },
    { k: "examples", href: () => pubRoute("GUIDE-03") || "/guides/#examples", hub: true, t: "Spiky Profile examples", d: "Six fictional profiles to compare" },
    { k: "read", href: () => pubRoute("GUIDE-13"), t: "How to read your profile", d: "What the shape does and does not show" },
    { k: "tests", href: () => pubRoute("GUIDE-02"), t: "Tests and assessments", d: "Free and paid tools compared" },
    { k: "how", href: "/how-it-works/", t: "How our tool works", d: "What the reflection asks and what you get" },
    { k: "faq", href: "/faq/", t: "Frequently asked questions", d: "Short, honest answers" },
  ] },
  { k: "hub", label: "Knowledge Hub", hub: true, prefixes: ["/guides/", "/understand-your-mind/"], sub: [
    { k: "evidence", href: () => pubRoute("GUIDE-01:scientific"), t: "Scientific evidence", d: "The research and its limits" },
    { k: "gender", href: () => pubRoute("GUIDE-16"), t: esc(GA_NAV.navLabel), d: esc(GA_NAV.navDesc) }, // Gender & neurodivergence (13 Dec 2026), copy from src/content/gender-adaptation.json
    { k: "adhd", cond: "adhd", href: () => true },
    { k: "autism", cond: "autism", href: () => true },
    { k: "dyslexia", cond: "dyslexia", href: () => true },
    { k: "giftedness", cond: "giftedness", href: () => true },
    { k: "examples-by-condition", href: () => Object.values(COND).some(([g]) => pubRoute(g)) ? "/understand-your-mind/" : null, t: "Examples by condition", d: "Fictional example profiles" },
    { k: "everyday", href: () => catLive("everyday") ? "/guides/#everyday-life" : null, t: "Everyday life and work", d: "Energy, effort and environment" },
    { k: "all", href: "/guides/", hub: true, t: "Explore all guides", d: "Every published guide in one place" },
  ] },
  { k: "community", label: "Community", community: true, prefixes: ["/community/", "/purpose/", "/impact/"], sub: [
    { k: "cm-home", href: "/community/", t: "Explore the community", d: "Different minds, shared discoveries" },
    { k: "cm-101", href: "/community/founding-members/", t: "101 Different Minds", d: "The founding campaign" },
    { k: "cm-events", href: "/community/events/", t: "Events", d: "Spiky Circles and gatherings" },
    { k: "cm-roadmap", href: "/community/roadmap/", t: "Roadmap", d: "Four phases, honest status" },
    { k: "cm-impact", href: "/impact/", t: "Our commitments", d: "Responsible growth and accountability" },
  ] },
  { k: "pro", href: "/for-coaches/", label: "For professionals" },
  { k: "book", href: "/book/", label: "Book" }, // 26 Dec 2026
  { k: "about", href: "/about/", label: "About" },
];
const GUIDES_ON = CFG.guides?.status === "public" || PREVIEW;
const COMM_ON = CFG.community?.status === "public"; // Community pillar (21 Dec 2026): routes, navigation and footer links exist only while this is public
const CM = createCommunity({ esc, CFG });
import { LOGO } from "./logo-data.mjs";
import { FIGURES, bySlug, GALLERY, LIBRARY, ALT } from "./figures.mjs";
import { createGuideFigures, exportFig as gfExport, csv as gfCsv, ALL_KEYS as GF_KEYS } from "./guide-figures.mjs";
import * as P from "./profile.mjs";
import { createHub } from "./hub.mjs";
import { SPECS as HSPECS, exportHub, hubCsv, hubJson } from "./figure-specs.mjs";
import { createHubFigures } from "./hub-figures.mjs";
import { ASSETS as IMG_ASSETS, imgpv, imgapp, library as imgLibrary, dims as imgDims } from "./image-assets.mjs";
import { externalLinks, auditExternal } from "./external-links.mjs";
import { createCommunity } from "./community.mjs";
import { createAdaptation } from "./adaptation.mjs";
const logoSymbol = () => `<g class="lg-sym"><line class="lg-ref" x1="${LOGO.ref.x}" x2="${LOGO.ref.x}" y1="${LOGO.ref.y1}" y2="${LOGO.ref.y2}" stroke-width="${LOGO.ref.sw}" stroke-dasharray="${LOGO.ref.dash}" stroke-opacity=".75"/><polyline points="${LOGO.nodes.map(([x, y]) => x + "," + y).join(" ")}" fill="none" stroke-width="${LOGO.sw}" stroke-linejoin="round" stroke-linecap="round"/>${LOGO.nodes.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${LOGO.r}"/>`).join("")}</g>`;
const wordmark = (cls = "") => `<svg class="logo ${cls}" viewBox="-8 -4 ${Math.round(LOGO.width) + 16} ${LOGO.height + 8}" aria-hidden="true" focusable="false">${logoSymbol()}<path class="lg-a" d="${LOGO.paths.my}"/><path class="lg-b" d="${LOGO.paths.spiky}"/><path class="lg-a" d="${LOGO.paths.profile}"/></svg>`;
const extIcon = `<svg class="ext-ico" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M4 2h6v6M10 2 3 9" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`;
function ext(key, text, cls = "") {
  const l = CFG.links[key]; if (!l) { warn("unknown link key " + key); return text; }
  return `<a class="ext ${cls}" href="${esc(l.url)}" rel="noopener">${text}${extIcon}<span class="visually-hidden"> (external site)</span></a>`;
}
const AD = createAdaptation({ esc, SRC, SITE, CFG, wordmark, extIcon }); // gender, masking and adaptation release (13 Dec 2026)
const NEWTAB = { de: "öffnet in einem neuen Tab", es: "se abre en una pestaña nueva", fr: "s’ouvre dans un nouvel onglet" };
function header(active, path = "") {
  const chev = `<svg viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`;
  // Resolve every item once. Items without a destination, or that need a hub that is closed, are dropped.
  const groups = NAV.filter((n) => (!n.hub || GUIDES_ON) && (!n.community || COMM_ON)).map((n) => !n.sub ? n : { ...n, sub: n.sub.filter((i) => !i.hub || GUIDES_ON).map((i) => i.cond ? { ...i, ...condLink(i.cond) } : { ...i, href: typeof i.href === "function" ? i.href() : i.href }).filter((i) => i.href) }).filter((n) => !n.sub || n.sub.length);
  // The item for this page is marked current only when its link has no fragment. The group for this page is the one that lists it, else the one whose route prefix contains it.
  const isCur = (i) => !i.href.includes("#") && i.href === path;
  const here = groups.find((n) => n.sub && n.sub.some(isCur)) || groups.find((n) => (n.prefixes || []).some((x) => path.startsWith(x)) && n.sub);
  const items = groups.map((n) => {
    if (!n.sub) return `<li><a href="${n.href}"${n.href === path || n.k === active ? ' aria-current="page"' : ""}>${n.label}</a></li>`;
    return `<li class="has-sub${here === n ? " here" : ""}"><button class="nav-trigger" type="button" aria-expanded="false" aria-controls="sub-${n.k}"><span>${n.label}</span>${chev}</button>
<ul class="sub" id="sub-${n.k}" aria-label="${n.label}">${n.sub.map((i) => `<li><a href="${i.href}"${isCur(i) ? ' aria-current="page"' : ""}><span class="sub-t">${i.t}</span><span class="sub-d">${i.d}</span></a></li>`).join("")}</ul></li>`;
  }).join("");
  return `<a class="skip" href="#main">Skip to content</a>
<header class="site-header"><div class="wrap header-inner">
<a class="brand" href="/" aria-label="My Spiky Profile, home">${wordmark()}</a>
<nav class="site-nav" id="site-nav" aria-label="Main"><ul class="nav-list">${items}</ul>
<a class="btn btn-primary btn-nav btn-nav-panel" href="/discover/">Discover my profile</a></nav>
<div class="hdr-actions"><a class="btn btn-primary btn-nav btn-nav-bar" href="/discover/">Discover my profile</a>
<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav"><span class="menu-open-label">Menu</span><span class="menu-close-label">Close</span></button></div>
</div></header>`;
}
function footer() {
  // Footer (26 Dec 2026): four columns of similar length, one full-width legal block. Columns are native details elements: open in the HTML
  // (crawlers and no-JavaScript visitors see every link), collapsed on phones by site.js. Same links as before, none removed.
  const col = (h, links) => `<details class="f-col" open><summary class="f-h">${h}</summary><ul>${links.map((l) => `<li>${l}</li>`).join("")}</ul></details>`;
  const pub = CFG.discovery.status === "public";
  const cta = CFG.discovery.paused ? esc(CFG.discovery.pausedLabel) : "Discover my profile";
  const examples = `<li class="f-sub"><a href="/understand-your-mind/">Examples by condition</a><ul class="f-inline">${Object.keys(COND).map((k) => { const l = condLink(k); return `<li><a href="${l.href}">${COND[k][1]}<span class="visually-hidden"> and the Spiky Profile</span></a></li>`; }).join("")}</ul></li>`;
  const learn = [...(GUIDES_ON ? ['<a href="/what-is-a-spiky-profile/">What is a Spiky Profile?</a>', '<a href="/guides/">Explore all guides</a>', ...[["GUIDE-01", "The essential guide"], ["GUIDE-01:scientific", "Scientific evidence"], ["GUIDE-02", "Tests and assessments"]].filter(([k]) => pubRoute(k)).map(([k, t]) => `<a href="${pubRoute(k)}">${t}</a>`), `<a href="${AD.route("en-GB")}">${esc(AD.R("en-GB").navLabel)}</a>`] : ['<a href="/what-is-a-spiky-profile/">What is a Spiky Profile?</a>']), '<a href="/book/">The book</a>', '<a href="/visual-library/">Visual library</a>'];
  const lis = (arr) => arr.map((l) => `<li>${l}</li>`).join("");
  return `<footer class="site-footer"><div class="wrap">
<div class="f-top"><div class="f-brand">${wordmark("on-dark")}<p class="f-tag">Understand your mind. Discover how to work with it.</p><p><a class="btn btn-primary f-cta" href="/discover/">${cta}</a></p><p class="f-small">Powered by the Non-Linear Operating System.</p></div>
<nav class="f-nav" aria-label="Footer">
${col("Discover", [`<a href="${esc(pub ? CFG.discovery.url : "/discover/")}"${pub ? ' rel="noopener"' : ""}>${cta}</a>`, ...(pub ? ['<a href="/discover/">Before you begin</a>'] : []), '<a href="/how-it-works/">How our tool works</a>', '<a href="/faq/">FAQ</a>', '<a href="/spiky-profile-template/">Spiky Profile template</a>'])}
<details class="f-col" open><summary class="f-h">Learn</summary><ul>${lis(learn)}${examples}</ul></details>
${COMM_ON ? col("Community", ['<a href="/community/">Community</a>', '<a href="/community/founding-members/">Founding members</a>', '<a href="/purpose/">Purpose</a>', '<a href="/impact/">Our commitments</a>', '<a href="/community/charter/">Community charter</a>', '<a href="/community/events/">Events</a>', '<a href="/community/roadmap/">Roadmap</a>']) : ""}
${col("About", ['<a href="/about/">About</a>', '<a href="/research/">Our perspective</a>', '<a href="/for-coaches/">For coaches and professionals</a>', ext("ndHome", "Neurodisruptors"), ext("mulfinger", "Dr. Sven Mulfinger"), ext("kuma", "Kuma Partners")])}
</nav></div>
<div class="f-base"><p class="f-disclaimer">My Spiky Profile is a personal discovery experience. It is not a clinical assessment, diagnostic instrument or standardised cognitive ability test.</p>
<div class="f-row"><p class="f-legal">© 2026 My Spiky Profile. A Neurodisruptors initiative by ${esc(CFG.operator.displayName)}, Barcelona, Spain. Operator details are in the <a href="/terms/#operator">terms</a>.</p>
<nav aria-label="Legal"><ul class="f-legalnav"><li><a href="/privacy/">Privacy</a></li><li><a href="/terms/">Terms</a></li><li><a href="/accessibility/">Accessibility</a></li></ul></nav></div></div>
</div></footer>`;
}

// ---------- figures ----------
const DL = {
  spiky: ["Every mind has its own shape", () => W.exportSpiky()],
  "radar-chart": ["The Shape of a Mind", () => G.exportSimple(() => G.radarGraph({ compare: false }), "The Shape of a Mind.", "An illustrative example of a Spiky Profile.", "Illustrative profiles of perceived cognitive ease. Not population averages or diagnostic assessments.", 860)],
  "radar-comparison": ["The Shape of a Mind, with a relatively even profile", () => G.exportSimple(() => G.radarGraph({ compare: true }), "The Shape of a Mind.", "An illustrative example of a Spiky Profile, with a fictional relatively even profile for comparison.", "Illustrative profiles of perceived cognitive ease. Not population averages or diagnostic assessments.", 860)],
  radar: ["Circular Spiky Profile radar chart", () => G.exportSimple(G.radarGraph, "A Spiky Profile, seen as a circle.", "An invented pattern across eight everyday activities. Some feel much easier than others within the same mind.", "Educational illustration with invented values. Not a measurement, a result, IQ or a diagnostic profile. The grey outline is fictional, not a population average.", 900)],
  "same-average": ["Same average, different patterns", () => W.exportSameAverage()],
  conditions: ["Same mind, different conditions", () => W.exportConditions()],
  "conditions-natural": ["Same mind, natural conditions", () => W.exportConditionState("natural")],
  "conditions-supported": ["Same mind, supported conditions", () => W.exportConditionState("supported")],
  "conditions-overloaded": ["Same mind, overloaded conditions", () => W.exportConditionState("overloaded")],
  effort: ["Similar outcomes, different effort", () => G.exportSimple(G.effortGraph, "Same result. Different cost.", "Two people may complete the same task to the same standard, yet experience very different levels of effort.", "Fictional example of perceived effort, not a measured relationship. Conceptual bars without numbers.")],
  matrix: ["Ease and energy", () => G.exportSimple(G.matrixGraph, "Ease and energy are different.", "An activity can feel easy and still drain energy, or feel difficult and still give energy.", "Conceptual quadrants. Difficult activities do not always drain energy.", 640)],
  venn: ["Both can be true", () => G.exportSimple(G.vennGraph, "Both can be true.", "The same activity may feel energising or draining depending on the circumstances.", "Conceptual illustration.", 760)],
  dimensions: ["Three dimensions of discovery", () => G.exportSimple(G.dimensionsGraph, "One mind. Different dimensions.", "Cognitive landscape, energy and effort, and operating conditions.", "An educational framework, not assessment scores.", 640)],
  relationships: ["From self-awareness to relationships", () => G.exportSimple(G.relationshipsGraph, "Understanding yourself changes the conversation.", "Other-regulation means adapting your own behaviour to support an interaction. It does not mean controlling another person.", "An educational framework, not assessment scores.", 900)],
  hidden: ["Effort is not always visible", () => G.exportSimple(G.hiddenEffortGraph, "Effort is not always visible.", "Others may see the result without seeing the preparation, concentration, self-monitoring and recovery behind it.", "Conceptual illustration, not to scale.", 900)],
  adhd: ["Task context changes perceived ease", () => G.exportSimple(G.adhdGraphic, "Knowing what to do is not the same as getting started.", "A fictional example: one person, two task contexts, invented qualitative ease.", "Fictional example only. Separate activities, not a time series.", 760)],
  autism: ["Environment changes perceived ease", () => G.exportSimple(G.autismGraphic, "Same task, different environment.", "A fictional example of how operating conditions can change perceived ease. Preferences and support needs vary.", "Invented experience. Not a measured sensory response, a universal pattern or a way to identify autism.", 760)],
  dyslexia: ["Same information, different formats", () => G.exportSimple(G.dyslexiaGraphic, "Same instruction. Three formats.", "The format can change how much effort the same information takes.", "Illustration only. A preference for one format does not establish dyslexia.", 1000)],
  gifted: ["Uneven perceived ease", () => G.exportSimple(G.giftedGraphic, "Advanced understanding does not make everything easy.", "A fictional example: one person, uneven everyday experiences.", "Perceived ease only. Not IQ, ability measurement or identification.", 760)],
  overlap: ["Overlapping perspectives", () => G.exportSimple(G.overlapGraphic, "Overlapping perspectives.", "ADHD, autism, dyslexia and giftedness can each offer a perspective, and people may recognise aspects of several or none.", "Circles are the same size and overlaps are not to scale. They do not show how common any experience is.", 760)],
  relmap: ["How the names relate", () => G.exportSimple(G.relationMapGraph, "How the names relate.", "Neurodisruptors publishes the framework. My Spiky Profile is informed by it.", "Conceptual relationship, not an organisation chart.", 900)],
  "template-blank": ["Reflection worksheet", () => G.exportWorksheet(false)],
  "template-example": ["Reflection worksheet, fictional example", () => G.exportWorksheet(true)],
  journey: ["A professional discovery journey", () => G.exportSimple(G.journeyGraph, "From recognition to application.", "A professional discovery journey: recognition, understanding, reflection, application.", "An educational framework.", 1000)],
};
for (const k of GF_KEYS) DL[k] = [bySlug[k].title, () => gfExport(k)];
for (const p of Object.values(P.PROFILES)) {
  DL["profile-" + p.key] = [p.heading, () => W.exportProfileLinear(p, P.QUAL)];
  DL["profile-" + p.key + "-radar"] = [p.heading + " (radar view)", () => P.exportRadar(p)];
}
// ---------- Stage 7: sharing ----------
// One component. Plain links and native platform URLs only: no SDK, no widget, no tracking. The links work without JavaScript;
// site.js adds Copy link and native sharing where the browser supports them. Only public page URLs and fixed text are shared.
let CURRENT = null;
const INVITE_URL = (CFG.share && CFG.share.inviteUrl) || `${SITE}/`; // general educational invitation; direct discovery invitations use CFG.discovery.url (the Neurodisruptors application)
const INVITE_TEXT = "Finally, something that explains it. Does this remind you of someone? Discover your own Spiky Profile for free.";
function shareBlock({ url, text, title, subject, image, pin, nativeLabel = "Share", copyLabel = "Copy link", copyText }) {
  const u = encodeURIComponent(url), tt = encodeURIComponent(subject || title), body = encodeURIComponent(`${text} ${url}`);
  const a = (href, label, name, ext = true) => `<li><a class="share-act" href="${href}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ""} aria-label="${name}${ext ? " (opens in a new tab)" : ""}">${label}</a></li>`;
  return `<div class="share" data-share${image ? ` data-image="${image}"` : ""}${copyText ? ` data-copy-text="${esc(copyText)}"` : ""} data-url="${esc(url)}" data-title="${esc(title)}" data-text="${esc(text)}"><ul class="share-list"><li><button type="button" class="share-act" data-share-native hidden aria-label="${nativeLabel}${nativeLabel === "Share" ? " using your device" : ""}">${nativeLabel}</button></li>${a(`https://www.linkedin.com/sharing/share-offsite/?url=${u}`, "LinkedIn", "Share on LinkedIn")}${a(`https://wa.me/?text=${body}`, "WhatsApp", "Share on WhatsApp")}${pin ? a(`https://www.pinterest.com/pin/create/button/?url=${u}&media=${encodeURIComponent(pin)}&description=${encodeURIComponent(text)}`, "Pinterest", "Share on Pinterest") : ""}${a(`mailto:?subject=${tt}&body=${body}`, "Email", "Share by email", false)}<li><button type="button" class="share-act" data-share-copy hidden aria-label="${copyLabel} to clipboard">${copyLabel}</button></li>${image ? `<li><button type="button" class="share-act" data-share-image hidden aria-label="Share image">Share image</button></li><li><a class="share-act" href="${image}" download aria-label="Download image">Download image</a></li>` : ""}</ul><p class="share-status" role="status" aria-live="polite"></p></div>`;
}
function shareFig(f) {
  return `<div class="fig-share"><p class="fig-dl">Share this insight with someone who might understand.</p>${shareBlock({ url: `${SITE}${f.page}#${f.id}`, title: f.title, text: `Does this remind you of someone? ${f.title}. An illustration from My Spiky Profile.`, image: f.portrait ? `/downloads/${f.slug}-portrait.png` : null })}</div>`;
}
function shareMacro(kind) {
  const m = CURRENT || {}, pageUrl = SITE + (m.path || "/"), head = (m.title || "").split(" | ")[0];
  if (kind === "sharing-strip") {
    const inv = "I came across this explanation of Spiky Profiles and thought you might find it interesting. It explains how different strengths, challenges and experiences can coexist within the same mind.";
    return `<section class="section band-paper ed-sharing" aria-labelledby="sharing-h" id="sharing"><div class="wrap ed-sharing-in"><div class="ed-sharing-copy"><p class="ed-label">Sharing</p><h2 id="sharing-h">Different minds. Better conversations.</h2><p>Know someone who might recognise themselves in this? Send them this page and start a different kind of conversation.</p></div><div class="ed-sharing-act">${shareBlock({ url: pageUrl, title: "Different minds. Better conversations.", text: inv, subject: "Different minds. Better conversations.", nativeLabel: "Share this page", copyLabel: "Copy invitation", copyText: inv + " " + pageUrl })}<p class="small">Only public educational content is shared.</p></div></div></section>`;
  }
  if (kind === "faq-share") {
    const inv = "I found a page of plain answers about Spiky Profiles, cognitive differences and how the mind works, and thought it might explain something you have experienced.";
    return `<section class="section band-paper ed-sharing faq-sharing" aria-labelledby="faq-share-h" id="faq-share"><div class="wrap ed-sharing-in"><div class="ed-sharing-copy"><p class="ed-label">Sharing</p><h2 id="faq-share-h">An answer worth sharing.</h2><p>Found an answer that explains something you have experienced? Share it with someone who might understand.</p><p class="small">Every answer above has its own link and share options. Only the public page link is shared, never answers, reports or personal data.</p></div><div class="ed-sharing-act">${shareBlock({ url: pageUrl, title: "Spiky Profile: Frequently Asked Questions", text: inv, subject: "Questions and answers about Spiky Profiles", nativeLabel: "Share this page", copyLabel: "Copy invitation", copyText: inv + " " + pageUrl })}<p><a class="btn btn-primary btn-lg" href="/discover/">Discover my Spiky Profile</a></p></div></div></section>`;
  }
  if (kind === "effort-moment") return `<aside class="ed-effort-moment" aria-labelledby="em-h"><div><h3 id="em-h">Does this remind you of someone?</h3><p>Sometimes understanding begins with seeing what others cannot.</p></div>${shareBlock({ url: `${SITE}${bySlug.effort.page}#${bySlug.effort.id}`, title: "Same result. Different cost.", text: "Does this remind you of someone? An illustration of how the same result can take very different effort, from My Spiky Profile:", nativeLabel: "Share this insight", copyLabel: "Copy link", copyText: `Does this remind you of someone? An illustration of how the same result can take very different effort, from My Spiky Profile: ${SITE}${bySlug.effort.page}#${bySlug.effort.id}`, image: `/downloads/${bySlug.effort.slug}.png` })}</aside>`;
  if (kind === "page") return `<details class="share-pop"><summary>Share this page</summary>${shareBlock({ url: pageUrl, title: head, text: `Does this remind you of someone? ${head}.` })}</details>`;
  if (kind === "template") return `<details class="share-pop"><summary>Share the free worksheet</summary>${shareBlock({ url: pageUrl, title: head, text: "A free printable Spiky Profile worksheet for personal reflection, with a fictional example:" })}</details>`;
  if (kind === "invite") return `<div class="invite"><div><h3 class="invite-h">Different minds. Better conversations.</h3><p>What if someone close to you experiences the world differently? Discover your profiles independently and explore what you learn about each other.</p></div><details class="share-pop share-invite"><summary class="btn btn-secondary">Invite someone to discover their profile</summary>${shareBlock({ url: INVITE_URL, title: "Different minds. Better conversations.", text: INVITE_TEXT })}<p class="small">You choose who receives this link. Nothing about you, your answers or your results is shared.</p></details></div>`;
  if (kind === "home-recognise") return `<div class="rec-share"><h3 class="invite-h">Does this remind you of someone?</h3><p>Sometimes understanding another person begins with recognising that their mind works differently.</p>${shareBlock({ url: INVITE_URL, title: "Does this remind you of someone?", text: "This made me think about how differently our minds work. Have a look:" })}<p class="small">Only this fixed message and the public address of this site are shared. Nothing you select here is included.</p></div>`;
  if (kind === "home-final") return `<div class="final-invite"><h3 class="invite-h">Discover it together.</h3><p>Invite someone you care about to explore their own profile.</p><details class="share-pop"><summary>Invite someone</summary>${shareBlock({ url: INVITE_URL, title: "Different minds. Better conversations.", text: "Different minds. Better conversations. Explore your own Spiky Profile:" })}</details></div>`;
  if (kind === "insight" || kind === "conversation") {
    const t = kind === "insight" ? ["An insight worth sharing.", "Know someone who might find this useful? Send it to them."] : ["Understanding starts with a conversation.", "Working with a client, team or class? Share this free Spiky Profile reflection worksheet."];
    const text = kind === "insight" ? (m.shareText || `${head}. A neutral, educational explanation from My Spiky Profile:`) : "A free printable Spiky Profile reflection worksheet, with a fictional example:";
    return `<section class="section band-paper ed-moment-band"><div class="wrap"><aside class="ed-moment ed-moment-${kind}" aria-labelledby="mom-${kind}"><h2 class="ed-moment-h" id="mom-${kind}">${t[0]}</h2><p>${t[1]}</p>${shareBlock({ url: pageUrl, title: head, text })}</aside></div></section>`;
  }
  if (kind === "recognise" || kind === "worth") {
    const t = kind === "recognise" ? ["Does this remind you of someone?", "Some people recognise the cost of an ordinary task in a sentence. Share this page with someone who might."] : ["An insight worth sharing.", "Different minds. Better conversations. Share this page, or the radar chart, with someone who might understand."];
    const wrapIn = (h) => kind === "recognise" ? `<section class="section band-paper ed-moment-band"><div class="wrap">${h}</div></section>` : h;
    return wrapIn(`<aside class="ed-moment ed-moment-${kind}" aria-labelledby="mom-${kind}"><h2 class="ed-moment-h" id="mom-${kind}">${t[0]}</h2><p>${t[1]}</p>${shareBlock({ url: pageUrl, title: head, text: `Finally, something that explains it. Does this remind you of someone? ${head}.`, image: `/downloads/${bySlug.radar.slug}-portrait.png` })}<p class="small">Only this public page address, this wording and a public image are shared. Nothing about you, your answers or your results.</p></aside>`);
  }
  warn("unknown share macro " + kind); return "";
}
const ED = () => !!CURRENT && CURRENT.ui === "editorial"; // pages opted in to the editorial design system (editorial.css and editorial.js)
function downloads(name, label = "Download, cite or share this figure", extra = "") {
  const base = `/downloads/${bySlug[name].slug}`, f = bySlug[name], url = `${SITE}${f.page}#${f.id}`, text = f.cite || `Mulfinger, S. (2026). ${f.title}. My Spiky Profile. ${url}`;
  if (ED()) {
    const dl = `<p class="fig-dl">Download: <a href="${base}.svg" download>SVG</a> <span aria-hidden="true">·</span> <a href="${base}.png" download>PNG, high resolution</a>${f.csv ? ` <span aria-hidden="true">·</span> <a href="${base}.csv" download>CSV data</a>` : ""}${f.hub ? ` <span aria-hidden="true">·</span> <a href="${base}.json" download>JSON metadata</a>` : ""}${f.portrait ? ` <span aria-hidden="true">·</span> <a href="${base}-portrait.png" download>Portrait, 1080 × 1350</a>` : ""}${f.social ? ` <span aria-hidden="true">·</span> <a href="/assets/img/social/${f.social}.png" download>Social graphic, 1200 × 630</a>` : ""}</p>${extra}`;
    return `<div class="fig-bar" role="group" aria-label="Figure actions"><details class="fb"><summary>Download</summary><div class="fb-panel">${dl}</div></details><details class="fb"><summary>Cite</summary><div class="fb-panel"><p class="cite-text">${esc(text)}</p>${f.hub ? `<p class="small">This cites the illustration. Cite the scientific sources separately from the guide's reference list.</p>` : ""}<button type="button" class="cite-copy" hidden>Copy citation</button></div></details><details class="fb"><summary>Share</summary><div class="fb-panel">${shareFig(f)}</div></details></div>`;
  }
  return `<details class="fig-more"><summary>${label}</summary><div class="fig-more-in"><p class="fig-dl">Download: <a href="${base}.svg" download>SVG</a> <span aria-hidden="true">·</span> <a href="${base}.png" download>PNG, high resolution</a>${f.portrait ? ` <span aria-hidden="true">·</span> <a href="${base}-portrait.png" download>Portrait, 1080 × 1350</a>` : ""}${f.social ? ` <span aria-hidden="true">·</span> <a href="/assets/img/social/${f.social}.png" download>Social graphic, 1200 × 630</a>` : ""}</p>${extra}<p class="cite-text">${esc(text)}</p><button type="button" class="cite-copy" hidden>Copy citation</button>${shareFig(f)}</div></details>`;
}
function gallery(compact) {
  const items = GALLERY.map((k) => {
    const f = bySlug[k], png = path.join(SRC, "downloads", f.slug + ".png"); let w = 2400, h = 1800;
    if (fs.existsSync(png)) { const b = fs.readFileSync(png); w = b.readUInt32BE(16); h = b.readUInt32BE(20); }
    const base = `/downloads/${f.slug}`, hw = Math.round((h * 1200) / w);
    return `<li><figure class="gal-fig"><a class="gal-link" href="${f.page}#${f.id}"><img src="${base}.png" srcset="${base}-1200.webp 1200w, ${base}.png ${w}w" sizes="(min-width: 64rem) 30vw, (min-width: 40rem) 45vw, 92vw" width="${w}" height="${h}" loading="lazy" decoding="async" alt="${esc(ALT[k])}"></a><figcaption><span class="gal-t">${esc(f.title)}</span> <span class="gal-l"><a href="${f.page}#${f.id}">See it in context</a> <span aria-hidden="true">·</span> <a href="${base}.svg" download>SVG</a> <span aria-hidden="true">·</span> <a href="${base}.png" download>PNG</a>${f.portrait ? ` <span aria-hidden="true">·</span> <a href="${base}-portrait.png" download>Portrait</a>` : ""}</span></figcaption></figure></li>`;
  }).join("");
  return `<ul class="gal${compact ? " gal-compact" : ""}">${items}</ul><p class="small">Illustrations with invented values. They are not results, scores or clinical data.</p>`;
}
function table(head, rows, caption) {
  return `<div class="table-wrap"><table><caption class="visually-hidden">${esc(caption)}</caption><thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
const activityList = `<ol class="act-list">${G.ACTIVITIES.map((a) => `<li>${esc(a)}</li>`).join("")}</ol>`;
function figure(name, opts = {}) {
  const f = {
    spiky: () => spikyFig({ compact: true, dl: opts.dl }),
    signature: () => spikyFig({ home: true, hub: true, dl: opts.dl }),
    "spiky-wide": () => spikyFig({ bare: true, dl: opts.dl }),
    "spiky-hero": () => spikyFig({ hero: true, dl: opts.dl }),
    "spiky-home": () => spikyFig({ home: true, dl: opts.dl }),
    "matrix-control": () => matrixControl(),
    action: () => actionFig(),
    library: () => libraryGallery(),
    "same-average": () => sameAvgFig(),
    ...Object.fromEntries(Object.keys(P.PROFILES).map((k) => ["profile-" + k, () => profileFig(k)])),
    radar: () => simple("radar", G.radarGraph(), "A Spiky Profile, seen as a circle.", "The same invented eight-activity pattern as the line graph, drawn as a circle. The grey dashed outline is a fictional, relatively even profile, not a population average. An educational illustration, not a result and not a chart from anyone's report.", true, "fig-narrow fig-radar"),
    "radar-hero": () => simple("radar", G.radarGraph().replace('class="gfx gfx-graph"', 'class="gfx gfx-graph sig-desk"') + G.radarGraph(true).replace('class="gfx gfx-graph"', 'class="gfx gfx-graph sig-mob"'), "Every mind has its own shape.", "Perceived ease, not measured ability. The same invented pattern as the line graph below. The dashed outline is a fictional even profile, not a population average. An illustration, not a result.", true, "fig-radar fig-hero-radar"),
    gallery: () => gallery(false),
    "gallery-compact": () => gallery(true),
    compare: () => comparePair(),
    "final-art": () => finalArt(),
    effort: () => effortBlock(),
    matrix: () => simple("matrix", G.matrixGraph(), "Ease and energy are different.", "Ease describes how an activity feels to do. Energy describes what it gives or takes. Difficult activities do not always drain energy.", true, "fig-wide fig-split"),
    venn: () => simple("venn", G.vennGraph(), "Both can be true.", "The same activity may feel energising or draining depending on the circumstances.", true, "fig-narrow"),
    dimensions: () => simple("dimensions", G.dimensionsGraph(), "One mind. Different dimensions.", "My Spiky Profile looks at your cognitive landscape. My Operating Profile looks at energy, effort and operating conditions.", true, "fig-narrow"),
    relationships: () => relationshipsFig(),
    journey: () => simple("journey", G.journeyGraph(), "From recognition to application.", "A professional discovery journey moves from recognition and understanding to reflection and application.", true),
    hidden: () => simple("hidden", G.hiddenEffortGraph(), "Effort is not always visible.", "Others may see the result without seeing what it takes. Conceptual, not to scale.", true, "fig-wide"),
    adhd: () => stateFig("adhd"),
    autism: () => stateFig("autism"),
    dyslexia: () => dyslexiaFig(),
    gifted: () => stateFig("gifted"),
    overlap: () => simple("overlap", G.overlapGraphic(), "Overlapping perspectives.", "The circles are the same size and their overlaps are not to scale. They do not show how common any experience is.", true, "fig-wide fig-split"),
    relmap: () => simple("relmap", G.relationMapGraph(), "How the names relate.", "Neurodisruptors publishes the framework and runs the discovery experience. My Spiky Profile is informed by the framework.", true, "fig-wide"),
    conditions: () => conditionsFig(),
    "conditions-explainer": () => conditionsFig(true),
    "template-blank": () => tplFigure("template-blank", "Blank reflection worksheet", "The blank worksheet: eight activities, a seven-point scale from 1, feels more demanding, to 7, feels easier, and a mark for whether each activity gives, is neutral for or drains energy. Print it or copy it by hand.", true),
    "template-example": () => tplFigure("template-example", "Fictional example", "A fictional example. An invented person has marked the same eight activities. The values are illustrative, are not scores and do not describe any real person.", false),
  }[name];
  if (!f) { warn("unknown figure " + name); return ""; }
  return f();
}
function tplFigure(name, title, note, pdf) {
  const f = bySlug[name], base = `/downloads/${f.slug}`;
  return `<figure class="fig fig-wide fig-tpl" id="${f.id}"><p class="fig-kicker">${esc(title)}</p><img src="${base}.png" width="1200" height="900" loading="lazy" decoding="async" alt="${esc(name === "template-blank" ? "A blank Spiky Profile reflection worksheet listing eight cognitive activities, each with a row of seven empty circles from 1, feels more demanding, to 7, feels easier, and three empty boxes for energy: gives, neutral or drains." : "A fictional example of the reflection worksheet. One filled circle per activity joins up to form an uneven line, with energy marked as gives, neutral or drains for each activity.")}"><figcaption><span class="fig-note">${esc(note)}</span></figcaption><details class="fig-more"><summary>Download, cite or share this figure</summary><div class="fig-more-in"><p class="fig-dl">Download: <a href="${base}.svg" download>SVG</a> <span aria-hidden="true">·</span> <a href="${base}.png" download>PNG</a>${pdf ? ` <span aria-hidden="true">·</span> <a href="${base}.pdf" download>PDF</a>` : ""}</p><p class="cite-text">${esc(`Mulfinger, S. (2026). ${f.title}. My Spiky Profile. ${SITE}${f.page}#${f.id}`)}</p><button type="button" class="cite-copy" hidden>Copy citation</button>${shareFig(f)}</div></details></figure>`;
}
function sel(label, items, cls = "") {
  return `<div class="sel ${cls}" data-sel><div class="sel-btns" role="group" aria-label="${esc(label)}">${items.map(([k, b], i) => `<button type="button" class="sel-btn" aria-pressed="${i === 0}" data-key="${k}">${esc(b)}</button>`).join("")}</div><div class="sel-panels" aria-live="polite">${items.map(([k, b, t], i) => `<div class="sel-p${i === 0 ? " on" : ""}" data-key="${k}"><p class="sel-h">${esc(b)}</p><p>${esc(t)}</p></div>`).join("")}</div></div>`;
}
const SELS = {
  matrix: ["Choose a quadrant to read an illustrative example", [
    ["ee", "Easier and energising", "Sketching ideas for a project you enjoy. It comes naturally, and you finish with more energy than you started with."],
    ["ed", "Easier and draining", "Answering routine messages you can handle without thinking. Each one takes little effort, yet a full day of them can still wear you down."],
    ["de", "More difficult and energising", "Learning a new skill you care about. It takes real effort, and the challenge can still leave you feeling energised."],
    ["dd", "More difficult and draining", "A detailed administrative task in a noisy space. It is hard to do and it costs a lot of energy."]]],
  overlap: ["Choose a perspective to highlight it", [
    ["all", "All perspectives", "Four perspectives, shown as circles of the same size. They overlap because people may recognise aspects of several or none. Overlaps are not to scale and say nothing about how common any experience is."],
    ["adhd", "ADHD", "Attention, activation and regulation: attention can vary with interest, context and demands, and getting started or switching can take considerable effort."],
    ["autism", "Autism", "Information, predictability and sensory experience: differences in sensory processing, communication and predictability may shape everyday experiences."],
    ["dyslexia", "Dyslexia", "Language, literacy and information processing: reading, spelling and written-language demands may take different amounts of effort, and formats and support can matter."],
    ["gifted", "Giftedness", "Advanced ability and uneven development: advanced abilities in particular areas may sit beside ordinary or harder experiences in others."]]],
};
function simple(name, svg, title, note, dl, cls = "") {
  const extra = SELS[name] ? sel(...SELS[name]) : "";
  return `<figure class="fig ${cls}${extra ? " fig-sel" : ""}"${bySlug[name] ? ` id="${bySlug[name].id}"` : ""}><p class="fig-kicker">${esc(title)}</p><div class="fig-gfx">${svg}</div>${extra}<figcaption><span class="fig-note">${esc(note)}</span></figcaption>${dl ? downloads(name) : ""}</figure>`;
}

const STATE_UI = {
  adhd: { h: "Knowing what to do is not the same as getting started.", kick: "One person. Two task contexts.", who: "Imagine someone who can plan a complex project but finds it difficult to begin routine administration. Different demands can bring different experiences of ease and effort. This is one possible experience, not a defining feature of ADHD.", group: "Choose a task context",
    btns: [["a", "Engaging project"], ["b", "Routine task"], ["compare", "Compare"]],
    panels: { a: "Once engaged, Alex finds it easier to sustain attention on this project.", b: "Getting started and returning to the form may require more deliberate effort.", compare: "The contrast is about Alex’s experience, not intelligence or motivation." },
    note: "Fictional example only, with qualitative levels of ease and no scores. Separate activities, not a time series. It does not interpret anyone’s results. The research link is to executive functions as distinct processes (Miyake and colleagues, 2000), not to these values." },
  autism: { h: "Same task, different environment.", kick: "Writing a report in two environments.", who: "A quieter or more predictable setting may reduce competing demands for some people. Preferences and support needs vary. Here Sam writes the same report in a quiet room or in a busy open office.", group: "Choose an environment",
    btns: [["a", "Quiet and predictable"], ["b", "Busy and changing"], ["compare", "Compare"]],
    panels: { a: "Fewer competing demands may leave Sam more attention for writing.", b: "Managing interruptions may require additional effort even when the report is completed.", compare: "The environment can influence perceived ease without changing the person’s underlying ability." },
    note: "Invented experience. Not a measured sensory response or a universal pattern. What helps differs between autistic people.", chips: ["Sound", "Interruptions", "Unexpected changes"] },
  gifted: { h: "Advanced ability is not uniform ease.", kick: "One fictional person, uneven everyday experiences.", who: "High ability in one area does not rule out difficulties or disability in another. Twice-exceptionality describes the coexistence of giftedness and disability or learning differences. Here Taylor grasps a complex concept quickly but finds organising routine paperwork demanding.", group: "Choose an activity to highlight",
    btns: [["ideas", "Explore a complex idea"], ["paperwork", "Organise routine work"]],
    panels: { ideas: "Taylor describes learning this concept as relatively easy.", paperwork: "Taylor describes organising the paperwork as demanding." },
    note: "Perceived ease only. Not IQ, ability measurement or identification, and no inference about giftedness or twice-exceptionality can be drawn from the shape." },
};
// Stage 15: reusable educational profile (linear and radar, two scenarios, compare, table, exports). Data: tools/profile.mjs.
function profileFig(key) {
  const p = P.PROFILES[key], f = bySlug["profile-" + key], r = bySlug["profile-" + key + "-radar"], id = `pf-${key}`, [sa, sb] = p.scenarios.map((x) => x.label);
  const ST = [["a", sa, `${p.person} in the “${sa}” scenario. Each point shows how that activity feels, from more demanding to easier.`], ["b", sb, `${p.person} in the “${sb}” scenario. The same activities, in the same order, can feel different.`], ["compare", "Compare", p.insight]];
  const sets = { a: p.a, b: p.b, compare: p.a };
  const btns = ST.map(([k, b]) => `<button type="button" data-cond="${k}" aria-pressed="${k === "compare"}">${esc(b)}</button>`).join("");
  const panels = ST.map(([k, b, t]) => `<div class="wv-panel" data-cond-panel="${k}"><p class="vw-h">${esc(b)}</p><p>${esc(t)}</p></div>`).join("");
  const rad = ["a", "b", "compare"].map((k) => `<div data-rs="${k}"${k === "compare" ? "" : " hidden"}>${P.profileRadar(p, k).replace('class="gfx gfx-graph"', 'class="gfx gfx-graph sig-desk"')}${P.profileRadar(p, k, { compact: true }).replace('class="gfx gfx-graph"', 'class="gfx gfx-graph sig-mob"')}</div>`).join("");
  const tbl = table(["Activity", sa, sb], p.activities.map((a, i) => [`${i + 1}. ${a}`, String(p.a[i]), String(p.b[i])]), `Invented values for ${p.person} from 1, feels more demanding, to 7, feels easier, in two scenarios`);
  const rdl = `<p class="fig-dl">Radar view: <a href="/downloads/${r.slug}.svg" download>SVG</a> <span aria-hidden="true">·</span> <a href="/downloads/${r.slug}.png" download>PNG</a></p>`;
  return `<figure class="fig fig-wave wv-profile" id="${f.id}" data-wave data-views data-dl-linear="/downloads/${f.slug}" data-dl-radar="/downloads/${r.slug}" data-dl-radar-cmp="/downloads/${r.slug}" aria-labelledby="${id}-h">
<div class="wv-head"><p class="fig-kicker">${esc(p.kicker)}</p><h2 class="vw-title" id="${id}-h">${esc(p.heading)}</h2><p class="wv-sub">Fictional individual: ${esc(p.person)}. Scenarios: ${esc(sa)} / ${esc(sb)}.</p>
<div class="wv-ctls"><div class="wv-seg wv-view" role="group" aria-label="Choose a view of the same values" data-view-seg hidden><button type="button" aria-pressed="true" data-view="linear">Linear view</button><button type="button" aria-pressed="false" data-view="radar">Radar view</button></div>
<div class="wv-seg" role="group" aria-label="Choose a scenario to show" data-cond-seg>${btns}</div></div></div>
<div class="wv-pane" data-view-pane="linear">
${W.waveSvgs({ id, title: `${p.person}: perceived ease in two scenarios`, desc: P.desc(p), sets, state: "compare", cmp: p.b, cmpStates: ["compare"], labels: p.activities, localSide: true, cmpAware: true })}
<ul class="wv-legend"><li><span class="key key-bright" aria-hidden="true"></span>${esc(sa)}</li><li><span class="key key-even" aria-hidden="true"></span>${esc(sb)}</li></ul>
</div>
<div class="wv-pane wv-radar" data-view-pane="radar" hidden><div class="wv-radar-gfx">${rad}</div></div>
<p class="wv-key">${P.SCALE_NOTE} Orange: ${esc(sa)}. Grey: ${esc(sb)}.</p>
<div class="wv-panels" aria-live="polite">${panels}</div>
<figcaption><span class="fig-lead">${P.QUAL}</span> <span class="fig-note">${P.ORDER} Strengths and challenges vary within every group, and the shape of a profile establishes no diagnosis. ${key === "dyslexia" ? "No format is better for everyone: preferences differ. " : ""}${W.SCALE}</span></figcaption>
<details class="data"><summary>Show the values as a table</summary>${tbl}</details>
${downloads("profile-" + key, undefined, rdl)}</figure>`;
}
// Stage 15: expandable chapters. The existing h2 sections of an article become native details elements (full text stays in the HTML).
function chapters(html) {
  return html.replace(/(<article class="prose">)([\s\S]*?)(<\/article>)/, (_, a, inner, z) => {
    const parts = inner.split(/<h2 id="([\w-]+)">([\s\S]*?)<\/h2>/); // [intro, id, title, body, id, title, body ...]
    let out = parts[0] + '<h2 class="chap-lead" id="behind">Explore what lies behind the contrasts.</h2><div class="chaps">';
    for (let i = 1; i < parts.length; i += 3) out += `<details class="chap" id="${parts[i]}"><summary><span class="chap-n" aria-hidden="true">${String((i + 2) / 3).padStart(2, "0")}</span><h3 class="chap-h">${parts[i + 1]}</h3><span class="chap-ico" aria-hidden="true"></span></summary><div class="chap-body">${parts[i + 2]}</div></details>`;
    return a + out + "</div>" + z;
  });
}
// Stage 15: small static preview of a page's fictional example (decorative, not a typical profile of any group).
function miniature(key) {
  const p = P.PROFILES[key], n = p.activities.length, sx = (i) => 10 + (i * 140) / (n - 1), sy = (v) => 6 + (7 - v) * 7, pts = (a) => a.map((v, i) => `${sx(i).toFixed(0)},${sy(v)}`).join(" ");
  return `<svg class="mini" viewBox="0 0 160 50" aria-hidden="true" focusable="false"><line x1="6" x2="154" y1="${sy(4)}" y2="${sy(4)}" stroke="#bdb8ad" stroke-dasharray="3 4"/><polyline points="${pts(p.b)}" fill="none" stroke="#7d807e" stroke-width="1.8" stroke-linejoin="round"/><polyline points="${pts(p.a)}" fill="none" stroke="#D45B2C" stroke-width="2.4" stroke-linejoin="round"/>${p.a.map((v, i) => `<circle cx="${sx(i).toFixed(0)}" cy="${sy(v)}" r="2.6" fill="#D45B2C"/>`).join("")}</svg>`;
}
function stateFig(name) {
  const u = STATE_UI[name], f = bySlug[name], lines = name !== "gifted", first = u.btns[0][0];
  const btns = u.btns.map(([k, b], i) => `<button type="button" class="vw-btn" aria-pressed="${k === (lines ? "compare" : first)}" data-v="${k}">${esc(b)}</button>`).join("");
  const panels = u.btns.map(([k, b]) => `<div class="vw-p" data-v="${k}"><p class="vw-h">${esc(b)}</p><p>${esc(u.panels[k])}</p></div>`).join("");
  const chips = u.chips ? `<ul class="chips" aria-label="Demands in the busy environment">${u.chips.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>` : "";
  return `<figure class="fig fig-vw ${lines ? "vw-lines" : "vw-bars"}" id="${f.id}" data-vw data-kind="${lines ? "lines" : "bars"}" data-view="${lines ? "compare" : "all"}">
<p class="fig-kicker">${esc(u.kick)}</p><h3 class="vw-title">${esc(u.h)}</h3><p class="vw-who">${esc(u.who)}</p>
<div class="vw-btns" role="group" aria-label="${esc(u.group)}">${btns}</div>
<div class="vw-main"><div class="fig-gfx">${G[name + "Graphic"]()}</div><div class="vw-side"><div class="vw-panels" aria-live="polite">${panels}</div>${chips}</div></div>
<figcaption><span class="fig-note">${esc(u.note)}</span></figcaption>${downloads(name)}</figure>`;
}
const DYS = { brief: "Read the brief, choose the correct file and send the draft.",
  longer: "Before the Thursday review, please read the brief carefully, choose the correct file from the shared folder and send the draft once it has been checked, so that the team can comment before the end of the day." };
function dyslexiaFig() {
  const f = bySlug.dyslexia, wave = Array.from({ length: 28 }, (_, i) => { const h = 8 + Math.abs(Math.sin(i * 0.8)) * 34; return `<rect x="${i * 9}" y="${22 - h / 2 + 12}" width="5" height="${h}" fill="#D45B2C"/>`; }).join("");
  const tabs = [["text", "Dense text"], ["spoken", "Spoken"], ["visual", "Structured visual"]];
  const btns = tabs.map(([k, b], i) => `<button type="button" class="vw-btn" aria-pressed="${i === 0}" data-v="${k}">${b}</button>`).join("");
  const panel = (k, head, body) => `<div class="vw-p dys-p" data-v="${k}"><p class="vw-h">${head}</p>${body}<p class="dys-tag">Same information</p></div>`;
  return `<figure class="fig fig-vw vw-dys" id="${f.id}" data-vw data-kind="panels" data-view="text">
<p class="fig-kicker">Change the format, not the person.</p><h3 class="vw-title">Same information, different format.</h3>
<p class="vw-who">Written, spoken and visual formats can place different demands on a person. Preferences are individual. Here Jordan understands a project readily in conversation but needs longer to process written instructions. A structured visual may help Jordan find the sequence. A preference for one format does not establish dyslexia.</p>
<div class="vw-btns" role="group" aria-label="Choose a format">${btns}</div>
<div class="vw-stage" aria-live="polite">
${panel("text", "Read the instructions", `<p class="dys-text">${esc(DYS.longer)}</p>`)}
${panel("spoken", "Hear the instructions", `<svg class="dys-wave" viewBox="0 0 252 68" role="img" aria-label="Illustration of a sound wave. This page has no audio recording."><title>Illustration of a sound wave. This page has no audio recording.</title>${wave}</svg><p class="dys-tr"><span class="dys-trl">Transcript</span> ${esc(DYS.brief)}</p><p class="small">An illustration of a spoken format. There is no audio on this page.</p>`)}
${panel("visual", "See the steps", `<ol class="dys-steps"><li>Read brief</li><li>Choose file</li><li>Send draft</li></ol>`)}
</div>
<figcaption><span class="fig-note">Fictional example. The task is identical in every format: ${esc(DYS.brief)} Illustration only, not a test of reading and not a universal learning style.</span></figcaption>${downloads("dyslexia")}</figure>`;
}
function miniLine(vals, tone) {
  const sx = (i) => 8 + i * 30, sy = (v) => 92 - (v - 1) * 13, p = vals.map((v, i) => `${sx(i)},${sy(v).toFixed(1)}`).join(" ");
  const col = tone === "orange" ? G.C.orange : G.C.grey;
  return `<svg viewBox="0 0 226 100" class="mini" aria-hidden="true" focusable="false"><line x1="0" x2="226" y1="53" y2="53" stroke="${G.C.rule}" stroke-dasharray="2 4"/><polyline points="${p}" fill="none" stroke="${col}" stroke-width="3"${tone === "orange" ? "" : ' stroke-dasharray="7 5"'}/></svg>`;
}
function effortBlock() {
  const lv = G.EFFORT_LEVELS, d = G.EFFORT_DEFAULT;
  const rows = lv.map((l, i) => `<tr><th scope="row">${esc(l.label)}</th><td>${esc(l.text)}</td></tr>`).join("");
  return `<figure class="fig fig-wide fig-effort" id="fig-same-result-different-cost" aria-labelledby="cap-effort" data-levels="${esc(JSON.stringify(lv.map((l) => ({ label: l.label, w: l.w, text: l.text }))))}">
<p class="fig-kicker visually-hidden">Two people, one result.</p>
${G.effortGraph()}
<div class="effort-ctl" hidden>
<label for="effort-range" class="effort-lab">Change Person B’s effort</label>
<input id="effort-range" class="effort-range" type="range" min="1" max="${lv.length}" step="1" value="${d + 1}" aria-valuetext="${esc(lv[d].label)}">
<div class="effort-scale" aria-hidden="true">${["Little", "Moderate", "Noticeable", "Considerable", "Very high"].map((t) => `<span>${t}</span>`).join("")}</div>
</div>
<p class="effort-take">The result stays the same.</p><p class="effort-text" aria-live="polite" data-effort-text>${esc(lv[d].text)}</p>
<figcaption id="cap-effort"><span class="fig-note">Fictional, qualitative example. Not a measurement. Not a scale for evaluating people. The bars carry no numbers.</span></figcaption>
<details class="data"><summary>Show the five effort levels as text</summary>${`<div class="table-wrap"><table><caption class="visually-hidden">Person B's five illustrative effort levels. The outcome is the same at every level.</caption><thead><tr><th scope="col">Person B's effort</th><th scope="col">What it means</th></tr></thead><tbody>${rows}</tbody></table></div>`}<p class="small">Person A completes the task with moderate effort. In every row the outcome is the same.</p></details>
${downloads("effort")}</figure>`;
}
function conditionsDl() {
  const one = ["natural", "supported", "overloaded"].map((k) => `<a href="/downloads/${bySlug["conditions-" + k].slug}.svg" download>${k[0].toUpperCase() + k.slice(1)} (SVG)</a> <a href="/downloads/${bySlug["conditions-" + k].slug}.png" download><span class="visually-hidden">${k} </span>PNG</a>`).join(" <span aria-hidden=\"true\">·</span> ");
  const extra = `<p class="fig-dl">Or one condition: ${one}</p>`;
  return ED() ? downloads("conditions", undefined, extra) : downloads("conditions").replace('<div class="fig-share">', `${extra}<div class="fig-share">`);
}
function sameAvgFig() {
  const f = bySlug["same-average"], A = G.SAME_A, B = G.SAME_B, m = G.SAME_MEAN.toFixed(1);
  const ST = [["even", "Even", A, "Pattern A, even: every rating sits close to the middle of the scale. The mean is " + m + "."], ["spiky", "Spiky", B, "Pattern B, spiky: some ratings are very high and others very low. The mean is also " + m + "."], ["compare", "Compare", B, "Both patterns add up to 32, so both have a mean of " + m + ". The averages match, the shapes do not."]];
  const sets = Object.fromEntries(ST.map(([k, , v]) => [k, v]));
  const btns = ST.map(([k, b], i) => `<button type="button" data-cond="${k}" aria-pressed="${i === 2}">${b}</button>`).join("");
  const panels = ST.map(([k, b, , t]) => `<div class="wv-panel" data-cond-panel="${k}"><p class="vw-h">${b}</p><p>${esc(t)}</p></div>`).join("");
  const tbl = table(["Rating", "Pattern A, even", "Pattern B, spiky"], [...A.map((v, i) => [G.SAME_LABELS[i], String(v), String(B[i])]), ["Total", "32", "32"], ["Arithmetic mean", m, m]], "Eight fictional ratings from 1, feels more demanding, to 7, feels easier, for two patterns. Both add up to 32 and have a mean of " + m);
  return `<figure class="fig fig-wave wv-same" id="${f.id}" data-wave aria-labelledby="wv-same-h">
<h3 class="fig-kicker visually-hidden" id="wv-same-h">Same average. Different patterns.</h3>
<div class="wv-means" role="group" aria-label="Both patterns have the same arithmetic mean"><p><span class="wv-mn">${m}</span><span class="wv-ml">Pattern A, even. Arithmetic mean.</span></p><p><span class="wv-mn">${m}</span><span class="wv-ml">Pattern B, spiky. Arithmetic mean.</span></p></div>
<div class="wv-ctl"><div class="wv-seg" role="group" aria-label="Choose a pattern to show" data-cond-seg>${btns}</div>
<button type="button" class="wv-switch" role="switch" aria-checked="true" data-avg-toggle><span class="wv-track" aria-hidden="true"><span class="wv-knob"></span></span>Show shared average</button></div>
${W.waveSvgs({ id: "wv-same", title: "Same average, different patterns: two fictional sets of ratings with the same mean", desc: W.sameDesc(), sets, state: "compare", cmp: A, cmpStates: ["compare"], avg: G.SAME_MEAN, labels: G.SAME_LABELS, localSide: true })}
<ul class="wv-legend"><li><span class="key key-bright" aria-hidden="true"></span>Pattern B, spiky</li><li><span class="key key-even" aria-hidden="true"></span>Pattern A, even</li><li><span class="key key-avg" aria-hidden="true"></span>Shared average ${m}</li></ul>
<div class="wv-panels" aria-live="polite">${panels}</div>
<figcaption id="cap-same"><span class="fig-lead">Two fictional sets of ratings can have the same arithmetic mean while showing very different patterns. A summary can be useful, but it does not describe every individual difference.</span> <span class="fig-note">Illustrative ratings only. These are not IQ scores, clinical data or results from a research study. ${W.SCALE_SAME}</span></figcaption>
<details class="data"><summary>Show the two patterns as a table</summary>${tbl}</details>
${downloads("same-average")}</figure>`;
}
const RADAR_QUAL = "Illustrative profiles of perceived cognitive ease. Not population averages or diagnostic assessments.";
function spikyFig({ compact = false, bare = false, dl = true, hero = false, home = false, hub = false } = {}) {
  const f = bySlug.spiky, id = compact ? "wv-spiky-c" : "wv-spiky", rc = bySlug["radar-chart"], rm = bySlug["radar-comparison"];
  const tbl = table(["Activity", "Illustrative Spiky Profile", "Fictional comparison"], G.ACTIVITIES.map((a, i) => [`${i + 1}. ${a}`, String(G.SPIKY[i]), String(G.EVEN[i])]), "Illustrative values from 1, feels more demanding, to 7, feels easier");
  const rad = G.radarGraph({ theme: "dark", noteOn: !hero }).replace('class="gfx gfx-graph"', 'class="gfx gfx-graph sig-desk"') + G.radarGraph({ theme: "dark", compact: true, noteOn: !hero }).replace('class="gfx gfx-graph"', 'class="gfx gfx-graph sig-mob"');
  const rdl = `<p class="fig-dl">Radar view: <a href="/downloads/${rc.slug}.svg" download>SVG</a> <span aria-hidden="true">·</span> <a href="/downloads/${rc.slug}.png" download>PNG</a>. With the relatively even profile: <a href="/downloads/${rm.slug}.svg" download>SVG</a> <span aria-hidden="true">·</span> <a href="/downloads/${rm.slug}.png" download>PNG</a></p>`;
  if (home) { // Stage 18: the homepage signature graph. One dataset, two views, one optional comparison.
    const radH = G.radarGraph({ theme: "dark", noteOn: false, legendOn: false }).replace('class="gfx gfx-graph"', 'class="gfx gfx-graph sig-desk"') + G.radarGraph({ theme: "dark", compact: true, noteOn: false, legendOn: false }).replace('class="gfx gfx-graph"', 'class="gfx gfx-graph sig-mob"');
    return `<figure class="fig fig-wave wv-spiky wv-home" id="${f.id}" data-wave data-views data-draw data-dl-linear="/downloads/${f.slug}" data-dl-radar="/downloads/${rc.slug}" data-dl-radar-cmp="/downloads/${rm.slug}" ${hub ? 'aria-label="An illustrative Spiky Profile and a fictional comparison"' : 'aria-labelledby="wv-home-h"'}>
${hub ? '<div class="wv-top"><p class="wv-eye">An illustrative Spiky Profile</p><p class="wv-sup">Different strengths. Different challenges. One mind.</p></div>' : '<div class="wv-top"><p class="wv-eye">The shape of a mind</p><h2 class="wv-h" id="wv-home-h">Every mind has its own shape.</h2><p class="wv-sup">Different strengths. Different challenges. One mind.</p></div>'}
<div class="wv-ctls"><div class="wv-seg wv-view" role="group" aria-label="Choose a view of the same illustrative profile" data-view-seg hidden><button type="button" aria-pressed="true" data-view="linear">Linear</button><button type="button" aria-pressed="false" data-view="radar">Radar</button></div>
<button type="button" class="wv-switch" role="switch" aria-checked="true" data-cmp-toggle><span class="wv-track" aria-hidden="true"><span class="wv-knob"></span></span>Show comparison</button></div>
<div class="wv-pane" data-view-pane="linear">
${W.waveSvgs({ plot: true, id, title: "Every mind has its own shape: an illustrative Spiky Profile and a fictional comparison", desc: W.spikyDesc(), sets: { natural: G.SPIKY }, cmp: G.EVEN, localSide: true, plotMob: hub })}
</div>
<div class="wv-pane wv-radar" data-view-pane="radar" data-cmp="on" hidden><div class="wv-radar-gfx">${radH}</div><p class="wv-dir"><span>Feels more demanding</span> <span aria-hidden="true">→</span> <span>Feels easier</span><span class="wv-dir-n"> (centre to outer ring)</span></p></div>
<ul class="wv-legend"><li><span class="key key-bright" aria-hidden="true"></span>Illustrative Spiky Profile</li><li class="wv-l-cmp"><span class="key key-even" aria-hidden="true"></span>Fictional comparison</li></ul>
<p class="wv-key">Neither shape is better than the other.</p>
<p class="wv-qual" id="cap-spiky">Illustrative patterns of perceived cognitive ease. Not measured ability or diagnostic results.</p>
<details class="data wv-understand"><summary>Understanding this graph</summary><p>The graph illustrates how different cognitive activities might feel within the same mind. The values are invented examples, ranging from 1, feels more demanding, to 7, feels easier.</p><p>The grey line represents a fictional, relatively even profile. It is not a population average or a neurotypical baseline.</p><p>The linear and radar views represent the same activities, values and scale. The radar shape also depends on the order of its dimensions.</p><p>Neither representation measures intelligence, potential or overall capability.</p></details>
<details class="data wv-table"><summary>Show the graph as a table</summary>${tbl}</details>
${dl === false ? "" : downloads("spiky", undefined, rdl)}</figure>`;
  }
  return `<figure class="fig fig-wave wv-spiky${compact ? " wv-compact" : ""}${bare ? " wv-bare" : ""}${hero ? " wv-hero wv-nocmp" : ""}" id="${f.id}" data-wave data-views${hero ? ' data-default-view="radar"' : ""} data-dl-linear="/downloads/${f.slug}" data-dl-radar="/downloads/${rc.slug}" data-dl-radar-cmp="/downloads/${rm.slug}" aria-labelledby="${id}-k">
<div class="wv-head"><p class="fig-kicker" id="${id}-k">Every mind has its own shape.</p>
<div class="wv-ctls"><div class="wv-seg wv-view" role="group" aria-label="Choose a view of the same illustrative profile" data-view-seg hidden>${hero ? `<button type="button" aria-pressed="true" data-view="radar">Radar view</button><button type="button" aria-pressed="false" data-view="linear">Linear view</button>` : `<button type="button" aria-pressed="true" data-view="linear">Linear view</button><button type="button" aria-pressed="false" data-view="radar">Radar view</button>`}</div>
<button type="button" class="wv-switch" role="switch" aria-checked="${hero ? "false" : "true"}" data-cmp-toggle><span class="wv-track" aria-hidden="true"><span class="wv-knob"></span></span>Show relatively even profile</button></div></div>
${hero ? "" : `<p class="wv-sub">Two ways to visualise cognitive differences.</p>`}
<div class="wv-pane" data-view-pane="linear"${hero ? " hidden" : ""}>
${W.waveSvgs({ id, title: "Every mind has its own shape: an illustrative Spiky Profile and a relatively even profile", desc: W.spikyDesc(), sets: { natural: G.SPIKY }, cmp: G.EVEN, compact, localSide: true })}
<ul class="wv-legend"><li><span class="key key-bright" aria-hidden="true"></span>Spiky Profile</li><li class="wv-l-cmp"><span class="key key-even" aria-hidden="true"></span>Relatively even profile</li></ul>
</div>
<div class="wv-pane wv-radar${hero ? " wv-in" : ""}" data-view-pane="radar"${hero ? ' data-cmp="off"' : " hidden"}>
${hero ? "" : `<p class="fig-lead">An illustrative example of a Spiky Profile.</p>`}
<div class="wv-radar-gfx">${rad}</div>
${hero ? "" : `<p class="wv-key">Different strengths. Different challenges.</p>`}
<p class="fig-note">${hero ? "Illustrative profile of perceived ease. Not measured ability. Neither shape is inherently better than the other." : `${RADAR_QUAL} The same eight activities, values and scale as the linear view, in the same fixed order. Source: myspikyprofile.com`}</p>
</div>
<figcaption id="cap-spiky">${hero ? `<span class="fig-note">The grey line is a fictional comparison, not a population average or a neurotypical baseline. ${W.SCALE}</span>` : `<span class="fig-lead">Different cognitive activities can feel very different within the same mind.</span> <span class="fig-note">Illustrative patterns. The grey line is a fictional comparison, not a population average or a neurotypical baseline. Neither shape is better. ${W.SCALE}</span>`}</figcaption>
<details class="data"><summary>How the two views relate</summary><p>The same cognitive profile can be represented in different ways. The linear view highlights peaks and troughs across activities, while the radar view reveals the overall pattern. Neither representation measures intelligence, potential or overall capability.</p><p>The shape of a radar chart depends partly on the order of its dimensions. Here the order is fixed and identical in both views, the filled area is decoration and carries no meaning, and no totals or averages are calculated.</p></details>
<details class="data"><summary>Show the graph as a table</summary>${tbl}</details>
${dl === false ? "" : downloads("spiky", undefined, rdl)}</figure>`;
}
const AWICO = ['<svg class="aw-ico" viewBox="0 0 28 28" aria-hidden="true" focusable="false"><circle cx="14" cy="14" r="5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M3 14c3-6 7-9 11-9s8 3 11 9c-3 6-7 9-11 9S6 20 3 14z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>', '<svg class="aw-ico" viewBox="0 0 28 28" aria-hidden="true" focusable="false"><circle cx="14" cy="14" r="9" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M14 5v4M14 19v4M5 14h4M19 14h4" stroke="currentColor" stroke-width="1.5"/></svg>', '<svg class="aw-ico" viewBox="0 0 28 28" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="4" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="19" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M3 23c0-4 3-6 7-6s7 2 7 6M16 23c0-3 2-5 5-5s4 2 4 5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>', '<svg class="aw-ico" viewBox="0 0 28 28" aria-hidden="true" focusable="false"><path d="M4 18c4-8 8-8 10-4s6 4 10-4" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M4 23h20" stroke="currentColor" stroke-width="1.5"/></svg>'];
function relationshipsFig() {
  const f = bySlug.relationships, tag = ["Yourself", "Yourself", "Others", "Others"], row = ["Awareness", "Regulation", "Awareness", "Regulation"];
  const tiles = G.FOUR.map(([t, d, e], i) => `<li class="aw-tile aw-${i % 2 ? "reg" : "aw"}">${ED() ? AWICO[i] : ""}<p class="aw-tag">${tag[i]} · ${row[i]}</p><h4 class="aw-h">${esc(t)}</h4><p>${esc(d)}</p><p class="aw-ex"><span>Example</span> ${esc(e)}</p></li>`).join("");
  return `<figure class="fig fig-aware" id="${f.id}" aria-labelledby="aw-k">
<h3 class="fig-kicker" id="aw-k">Understanding creates possibilities.</h3>
<p class="aw-cols" aria-hidden="true"><span>Yourself</span><span>Others</span></p>
<ol class="aw-grid">${tiles}</ol>
<figcaption><span class="fig-note">Other-regulation means adapting your own behaviour, never controlling another person. The four dimensions are an educational framework, not assessment scores or a validated scientific model.</span></figcaption>
${downloads("relationships")}</figure>`;
}
function conditionsFig(explainer = false) {
  const f = bySlug.conditions, ST = Object.entries(G.STATES), sets = Object.fromEntries(ST.map(([k, s]) => [k, s.values]));
  const btns = ST.map(([k, s], i) => `<button type="button" data-cond="${k}" aria-pressed="${i === 0}">${s.label}</button>`).join("");
  const EXP = { natural: "Familiar, everyday conditions.", supported: "Suitable support, recovery and environment may make some activities more manageable.", overloaded: "Pressure, insufficient recovery and competing demands may make activities more difficult." };
  const panels = ST.map(([k, s]) => `<div class="wv-panel" data-cond-panel="${k}"><p class="vw-h">${s.label}</p><p>${esc(explainer ? EXP[k] : s.text)}</p></div>`).join("");
  const rows = G.ACTIVITIES.map((a, i) => `<tr><th scope="row">${i + 1}. ${esc(a)}</th>${ST.map(([k, s]) => `<td data-col="${k}">${s.values[i]}</td>`).join("")}</tr>`).join("");
  const tbl = `<div class="table-wrap"><table><caption class="visually-hidden">Illustrative values under three conditions, from 1, feels more demanding, to 7, feels easier. The selected condition is highlighted.</caption><thead><tr><th scope="col">Activity</th>${ST.map(([k, s]) => `<th scope="col" data-col="${k}">${s.label}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>`;
  return `<figure class="fig fig-wave wv-cond" id="${f.id}" data-wave aria-labelledby="wv-cond-h">
<p class="visually-hidden" id="wv-cond-h">Same mind, different conditions</p>
<div class="wv-ctl"><div class="wv-seg" role="group" aria-label="Choose an operating condition" data-cond-seg>${btns}</div><button type="button" class="wv-compare" aria-pressed="true" data-ref-toggle hidden>Compare with Natural</button></div>
${W.waveSvgs({ id: "wv-cond", title: "Same mind, different conditions: one illustrative profile under three conditions", desc: W.condDesc(), sets, cond: true, localSide: true, cmpAware: true })}
<ul class="wv-legend"><li><span class="key key-bright" aria-hidden="true"></span><span data-cond-name>Natural</span></li><li class="wv-l-ref" data-cond-ref hidden><span class="key key-ref" aria-hidden="true"></span>Natural, for reference</li></ul>
<div class="wv-panels" aria-live="polite">${panels}</div>
<figcaption id="cap-cond"><span class="fig-note">${explainer ? "Invented scenarios, not measured effects or predictions. Support does not guarantee improvement. Scale from 1, feels more demanding, to 7, feels easier. The dashed midpoint is not an average." : `Conceptual illustration of operating variability with invented values. Actual experiences differ between people and situations. Support does not guarantee an improvement. ${W.SCALE}`}</span></figcaption>
<details class="data"><summary>Show all three conditions as a table</summary>${tbl}</details>
${conditionsDl()}</figure>`;
}


// ---------- Stage 16B: explainer components ----------
function matrixControl() {
  const f = bySlug.matrix;
  const Q = [["de", "Demanding and energising", "Learning a challenging new skill that genuinely interests you."], ["ee", "Easy and energising", "Sketching ideas for a project you enjoy."], ["dd", "Demanding and draining", "Completing detailed administration in a noisy environment."], ["ed", "Easy and draining", "Answering routine messages throughout the day."]];
  const tiles = Q.map(([k, t], i) => `<label class="mx-q mx-${k}" for="mx-${k}"><input class="mx-in" type="radio" name="mx" id="mx-${k}" value="${k}"${i === 0 ? " checked" : ""}><span class="mx-t">${t}</span><span class="mx-tick" aria-hidden="true"></span></label>`).join("");
  const panels = Q.map(([k, t, e]) => `<div class="mx-p" data-q="${k}"><p class="vw-h">${t}</p><p>${esc(e)}</p></div>`).join("");
  return `<figure class="fig fig-mx" id="${f.id}" aria-labelledby="mx-k">
<p class="fig-kicker visually-hidden" id="mx-k">Ease and energy are different.</p>
<div class="mx">
<fieldset class="mx-set"><legend class="visually-hidden">Choose a quadrant to read an example</legend>
<p class="mx-y mx-yt">Gives energy</p><div class="mx-grid">${tiles}</div><p class="mx-y mx-yb">Drains energy</p>
<p class="mx-x"><span>More demanding</span><span aria-hidden="true">→</span><span>Feels easier</span></p>
</fieldset>
<div class="mx-out" aria-live="polite" role="group" aria-label="Example for the selected quadrant">${panels}</div>
</div>
<figcaption><span class="fig-note">Examples for reflection. Experiences vary between people and situations. Horizontal axis: from more demanding to feels easier. Vertical axis: from drains energy to gives energy.</span></figcaption>
${downloads("matrix")}</figure>`;
}
function actionFig() {
  const f = bySlug.relationships, F = G.FOUR;
  const short = ["Recognise your own patterns.", "Adapt how you operate.", "Recognise different experiences.", "Adapt how you interact."];
  const card = (i, kind) => `<details class="ac ac-${kind}"><summary><span class="ac-h">${esc(F[i][0])}</span><span class="ac-s">${short[i]}</span></summary><div class="ac-b"><p>${esc(F[i][1])}</p><p class="aw-ex"><span>Example</span> ${esc(F[i][2])}</p></div></details>`;
  return `<figure class="fig fig-action" id="${f.id}" aria-labelledby="ac-k">
<p class="fig-kicker visually-hidden" id="ac-k">Understanding creates possibilities.</p>
<div class="ac-grid">
<div class="ac-col ac-you"><p class="ac-tag">Yourself</p>${card(0, "aw")}<span class="ac-link" aria-hidden="true"></span>${card(1, "reg")}</div>
<div class="ac-col ac-oth"><p class="ac-tag">Others</p>${card(2, "aw")}<span class="ac-link" aria-hidden="true"></span>${card(3, "reg")}</div>
</div>
<figcaption><span class="fig-note">Other-regulation means adapting your own behaviour, never controlling another person. This is an educational framework, not a validated scientific model.</span></figcaption>
${downloads("relationships")}</figure>`;
}
function libraryGallery() {
  const FEAT = new Set(["radar", "hidden"]);
  const items = LIBRARY.map((k) => {
    const f = bySlug[k], png = path.join(SRC, "downloads", f.slug + ".png"); let w = 2400, h = 1800;
    if (fs.existsSync(png)) { const b = fs.readFileSync(png); w = b.readUInt32BE(16); h = b.readUInt32BE(20); }
    const base = `/downloads/${f.slug}`, ctx = `${f.page}#${f.id}`, ft = FEAT.has(k);
    const dl = `<details class="lib-dl"><summary>Download</summary><ul><li><a href="${base}.svg" download>SVG<span class="visually-hidden">, ${esc(f.title)}</span></a></li><li><a href="${base}.png" download>PNG<span class="visually-hidden">, ${esc(f.title)}</span></a></li>${f.portrait ? `<li><a href="${base}-portrait.png" download>Portrait<span class="visually-hidden">, ${esc(f.title)}</span></a></li>` : ""}</ul></details>`;
    const sh = `<details class="lib-dl lib-sh"><summary>Share</summary>${shareBlock({ url: SITE + ctx, title: f.title, text: `${f.title}. An educational illustration from My Spiky Profile:`, image: `${base}.png` })}</details>`;
    return `<li class="lib-i${ft ? " lib-feat" : ""}"><figure class="lib-fig"><a class="lib-img" href="${ctx}"><img src="${base}.png" srcset="${base}-1200.webp 1200w, ${base}.png ${w}w" sizes="${ft ? "(min-width: 64rem) 560px, (min-width: 40rem) 90vw, 92vw" : "(min-width: 64rem) 360px, (min-width: 40rem) 45vw, 92vw"}" width="${w}" height="${h}" loading="lazy" decoding="async" alt="${esc(ALT[k])}"></a><figcaption><span class="gal-t">${esc(f.title)}</span><span class="lib-act"><a href="${ctx}">Explore<span class="visually-hidden"> ${esc(f.title)} in context</span></a>${dl}${sh}</span></figcaption></figure></li>`;
  }).join("");
  return `<ul class="lib">${items}</ul><p class="small">Illustrations with invented values. They are not results, scores or clinical data.</p>`;
}

// Stage 18: one reusable publication card for the Medium article (further reading, not scientific evidence).
const PUB = { url: "https://medium.com/@Sven_23843/why-can-the-difficult-feel-easy-and-the-easy-feel-impossible-b6065de24047", title: "Why can the difficult feel easy, and the easy feel impossible?", headline: "Why Can the Difficult Feel Easy, and the Easy Feel Impossible?", published: "2026-12-05", fig: "hidden" };
function publication(kind = "") {
  const f = bySlug[PUB.fig], base = `/downloads/${f.slug}`, research = kind === "research";
  return `<section class="section pub-band" aria-labelledby="pub-h"><div class="wrap"><article class="pub-card"><div class="pub-img"><img src="${base}-1200.webp" width="1200" height="1101" loading="lazy" decoding="async" alt="${esc(ALT.hidden)}"></div><div class="pub-body"><p class="ed-label">Further reading</p><h2 id="pub-h">${esc(PUB.title)}</h2><p>Explore cognitive variability, hidden effort and the relationship between My Spiky Profile and the Non-Linear Operating System.</p><p class="pub-meta">${kind === "about" ? "Dr Sven Mulfinger" : '<a href="/about/">Dr Sven Mulfinger</a>'} · Medium · December 2026</p>${research ? `<p class="pub-note">An editorial perspective on the framework and its applications. Not a peer-reviewed scientific publication.</p>` : ""}<p><a class="pub-link" href="${PUB.url}" rel="noopener">Read the article on Medium <span aria-hidden="true">↗</span><span class="visually-hidden"> (external site)</span></a></p></div></article></div></section>`;
}
// ---------- FAQ and references ----------
const plain = (h) => h.replace(/<span class="visually-hidden">[^<]*<\/span>/g, "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").replace(/\s+([.,;:])/g, "$1").trim();
const faqAnswer = (it) => `<p>${esc(it.a)}</p>${it.more ? expand(it.more) : ""}`; // the visible answer: direct answer first, optional depth second
const FIGPOS = { radar: "radar", effort: "effort", matrix: "matrix", conditions: "conditions" };
function faqTopics() {
  const tones = ["terra", "sage", "blue", "terra", "sage", "blue"];
  return `<nav class="faq-topics" aria-labelledby="faq-topics-h"><h2 id="faq-topics-h" class="faq-topics-h">Explore by topic</h2><ul>${FAQLIB.map((c, i) => `<li><a class="faq-topic faq-t-${tones[i]}" href="#${c.id}"><span>${esc(c.label)}</span><span class="faq-n">${c.items.length}</span></a></li>`).join("")}</ul></nav>`;
}
function faqNav() {
  return `<nav class="ed-nav" aria-label="Topics on this page"><div class="wrap"><ul>${FAQLIB.map((c) => `<li><a href="#${c.id}">${esc(c.label)}</a></li>`).join("")}</ul></div><span class="ed-prog" aria-hidden="true"></span></nav>`;
}
function faqLibrary() {
  const callout = `<aside class="faq-callout" aria-labelledby="faq-pro-h"><h3 id="faq-pro-h">When understanding needs professional support.</h3><p>My Spiky Profile is a starting point for personal reflection, not a medical assessment.</p><p>If you are feeling unwell, distressed or concerned about your health or everyday functioning, please speak to a qualified healthcare professional.</p><h4>Our medical partnership</h4><p>For those seeking a professional clinical assessment, we partner with Dr Andreina Mendez and her team. You can contact them directly to discuss your needs and the assessment services available.</p><p>You are always free to choose your own healthcare professional.</p><p><a class="ext btn btn-secondary" href="https://andreinamendez.com/" rel="noopener">Visit Dr Andreina Mendez’s website${extIcon}<span class="visually-hidden"> (external site)</span></a></p></aside>`;
  let n = 0;
  return FAQLIB.map((c, ci) => `<section class="section faq-chapter faq-c${ci % 3}" aria-labelledby="${c.id}" data-faq-chapter><div class="wrap faq-wrap"><header class="faq-chead"><p class="ed-label">Topic ${ci + 1} of ${FAQLIB.length}</p><h2 id="${c.id}">${esc(c.title)}</h2></header><div class="faq-list">${c.items.map((it) => {
    n++; const url = `${SITE}/faq/#${it.id}`, fig = it.fig ? bySlug[it.fig] : null;
    const al = (it.old || []).map((o) => `<span class="faq-alias" id="faq-all-${o}" aria-hidden="true"></span>`).join("");
    return `<details class="faq-q" id="${it.id}" data-faq><summary><h3 class="faq-h">${esc(it.q)}</h3><span class="acc-ico" aria-hidden="true"></span></summary><div class="faq-a">${al}<div class="faq-a-text">${faqAnswer(it)}</div>${fig ? `<div class="faq-fig">${figure(it.fig)}<p class="faq-fig-link"><a href="${fig.page}#${fig.id}">Open the original figure and explanation</a></p></div>` : ""}${it.refs ? `<div class="faq-src"><p class="faq-src-h">Sources</p>${refs(it.refs)}</div>` : ""}<div class="faq-act">${shareBlock({ url, title: it.q, text: `${it.q} An answer from My Spiky Profile:`, subject: it.q, copyLabel: "Copy link to this answer" })}</div></div></details>`;
  }).join("")}</div>${ci === 3 ? callout : ""}</div></section>`).join("");
}
function faq(which) {
  if (which === "library") return faqLibrary();
  if (which === "topics") return faqTopics();
  if (which === "nav") return faqNav();
  const items = which === "home" ? FAQ.filter((f) => f.home) : FAQ;
  return `<div class="accordion">${items.map((f, i) => { const id = `faq-${which}-${i}`; return `<div class="acc-item"><h3 class="acc-h"><button type="button" class="acc-btn" aria-expanded="false" aria-controls="${id}">${esc(f.q)}<span class="acc-ico" aria-hidden="true"></span></button></h3><div class="acc-panel" id="${id}" role="region" aria-label="${esc(f.q)}"><div class="acc-inner">${expand(f.a)}</div></div></div>`; }).join("")}</div>`;
}
function refs(keys) {
  return `<ol class="refs">${keys.split(",").map((k) => { const r = REFS[k.trim()]; if (!r) { warn("unknown reference " + k); return ""; } return `<li>${esc(r.cite)}${r.url ? ` <a class="ext" href="${esc(r.url)}" rel="noopener">${esc(r.linkText || "Source")}${extIcon}<span class="visually-hidden"> (external site)</span></a>` : ""}</li>`; }).join("")}</ol>`;
}
function discoverBlock() {
  const d = CFG.discovery;
  if (d.status === "public") return `<div class="discover-go">${d.paused ? `<p class="discover-paused">${esc(d.pausedNote)}</p>` : ""}<a class="btn btn-primary btn-lg" href="${esc(d.url)}" rel="noopener">${d.paused ? esc(d.pausedLabel) : `Start My Spiky Profile on ${esc(d.host)}`}${extIcon}</a><p class="small">You will continue on ${esc(d.host)}, where the discovery experience runs under its own <a class="ext" href="${esc(d.privacyUrl)}" rel="noopener">privacy notice${extIcon}<span class="visually-hidden"> (external site)</span></a>.</p></div>`;
  return `<div class="discover-go"><p>The discovery experience is not open to the public at the moment. Nothing on this page collects your details.</p><p>${ext("ndFramework", "Learn about the framework on Neurodisruptors", "btn btn-secondary")}</p></div>`;
}

// Stage 16A: homepage variant of the shared report component. Same previews, same viewer (.shot-link), same fictional data.
const HOME_REPORTS = [
  ["01", "My Spiky Profile", null, "Discover your cognitive contrasts.", "Explore what comes naturally, what feels more demanding and which contrasting experiences coexist within your mind."],
  ["02", "My Operating Profile", "Not yet available", "Understand your energy and operating conditions.", "Explore what gives you energy, what drains it and what helps you operate."],
  ["03", "How to work with me", "Created from your discoveries", "Turn personal understanding into better conversations.", "Explore how you work, communicate and collaborate."],
];
function reportsHome() {
  const items = fs.readFileSync(SRC + "/content/reports.html", "utf8").match(/<li class="report">[\s\S]*?<\/li>/g) || [];
  if (items.length !== HOME_REPORTS.length) { warn("reports.html: expected 3 reports"); return ""; }
  return `<ol class="rp-home">${items.map((li, i) => {
    const shot = (li.match(/<div class="shot rp-shot">[\s\S]*?<\/div>/) || [""])[0].replace(/<img class="rp-back"[^>]*>/, "").replace(/<span class="rp-back rp-back-sheet"[^>]*><\/span>/, "").replace('class="shot rp-shot"', `class="shot rp-shot rp-s${i + 1}"`).replace('sizes="(min-width: 56rem) 22rem, 90vw"', 'sizes="(min-width: 56rem) 24rem, (min-width: 40rem) 20rem, 86vw"').replace('loading="lazy" ', "");
    const [n, t, opt, tag, d] = HOME_REPORTS[i];
    return `<li class="rp-item">${shot}<div class="rp-text"><p class="rp-n">${n}${opt ? ` <span class="rp-opt">${opt}</span>` : ""}</p><h3>${esc(t)}</h3><p class="rp-tag">${esc(tag)}</p><p>${esc(d)}</p></div></li>`;
  }).join("")}</ol>`;
}
// Decorative closing composition: the existing illustrative Spiky shape as a radar and as a line, no new values, hidden from assistive technology.
function finalArt() {
  const v = G.SPIKY, e = G.EVEN, cx = 150, cy = 150, R = 118, n = v.length, ang = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
  const pt = (val, i) => `${(cx + (val / 7) * R * Math.cos(ang(i))).toFixed(1)},${(cy + (val / 7) * R * Math.sin(ang(i))).toFixed(1)}`;
  const spokes = v.map((_, i) => `<line x1="${cx}" y1="${cy}" x2="${(cx + R * Math.cos(ang(i))).toFixed(1)}" y2="${(cy + R * Math.sin(ang(i))).toFixed(1)}" stroke="#F7F5F0" stroke-opacity=".22"/>`).join("");
  const line = (vals, y0, h) => vals.map((x, i) => `${(350 + i * 40).toFixed(0)},${(y0 + ((7 - x) / 6) * h).toFixed(1)}`).join(" ");
  return `<svg class="final-graphic" viewBox="0 0 660 300" aria-hidden="true" focusable="false"><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#F7F5F0" stroke-opacity=".28"/><circle cx="${cx}" cy="${cy}" r="${(R * 4) / 7}" fill="none" stroke="#F7F5F0" stroke-opacity=".28" stroke-dasharray="4 5"/>${spokes}<polygon points="${e.map(pt).join(" ")}" fill="none" stroke="#F7F5F0" stroke-opacity=".6" stroke-width="2" stroke-dasharray="6 5"/><polygon class="ln" pathLength="1" points="${v.map(pt).join(" ")}" fill="#F7F5F0" fill-opacity=".12" stroke="#F7F5F0" stroke-width="3.5" stroke-linejoin="round"/><line x1="350" x2="630" y1="150" y2="150" stroke="#F7F5F0" stroke-opacity=".4" stroke-dasharray="3 6"/><polyline points="${line(e, 40, 220)}" fill="none" stroke="#F7F5F0" stroke-opacity=".6" stroke-width="2" stroke-dasharray="6 5"/><polyline class="ln" pathLength="1" points="${line(v, 40, 220)}" fill="none" stroke="#F7F5F0" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}
// ---------- placeholders ----------
function expand(s) {
  return s
    .replace(/\{\{mini:([a-z]+)\}\}/g, (_, k) => miniature(k))
    .replace(/\{\{adapt:([a-z]+)\}\}/g, (_, k) => (AD.macro[k] ? AD.macro[k]() : (warn("unknown adapt macro " + k), "")))
    .replace(/\{\{gfig:([a-z0-9-]+)(?:\|([^}]*))?\}\}/g, (_, k, cap) => (GF_KEYS.includes(k) ? GFIG(k, cap) : (warn("unknown gfig " + k), "")))
    .replace(/\{\{hubfig:([a-z]+)(?:#(\d+))?\|([^}]*)\}\}/g, (_, n, num, cap) => (HUBFIG[n] ? HUBFIG[n](cap, num) : (warn("unknown hubfig " + n), "")))
    .replace(/\{\{hub:([a-zA-Z]+)(?::([a-z-]+))?\}\}/g, (_, n, a) => (HUB.macro[n] ? HUB.macro[n](a) : (warn("unknown hub macro " + n), "")))
    .replace(/\{\{publication(?::([a-z]+))?\}\}/g, (_, k) => publication(k || ""))
    .replace(/\{\{reports(:home)?\}\}/g, (_, v) => (v ? reportsHome() : fs.readFileSync(SRC + "/content/reports.html", "utf8")))
    .replace(/\{\{imglibrary\}\}/g, () => imgLibrary())
    .replace(/\{\{imgpv:([0-9]+)\}\}/g, (_, id) => imgpv(id, warn))
    .replace(/\{\{imgapp:([0-9]+)(:compact)?\}\}/g, (_, id, c) => imgapp(id, !!c, warn))
    .replace(/\{\{figure:([a-z-]+)\}\}/g, (_, n) => figure(n))
    .replace(/\{\{icon:([a-z]+)\}\}/g, (_, n) => G.ICONS[n] || (warn("unknown icon " + n), ""))
    .replace(/\{\{ext:([A-Za-z]+)\|([^}|]+)(?:\|([^}]+))?\}\}/g, (_, k, t, c) => ext(k, t, c || ""))
    .replace(/\{\{url:([A-Za-z]+)\}\}/g, (_, k) => (CFG.links[k] ? esc(CFG.links[k].url) : (warn("unknown url " + k), "#")))
    .replace(/\{\{op:([A-Za-z]+)\}\}/g, (_, k) => esc(CFG.operator[k] ?? (warn("unknown operator field " + k), "")))
    .replace(/\{\{faq:([a-z]+)\}\}/g, (_, w) => faq(w))
    .replace(/\{\{refs:([A-Za-z0-9,\- ]+)\}\}/g, (_, k) => refs(k))
    .replace(/\{\{share:([a-z-]+)\}\}/g, (_, k) => shareMacro(k))
    .replace(/\{\{community:([a-z]+)(?:\|([a-z0-9]+))?\}\}/g, (_, k, a) => (CM.macro[k] ? CM.macro[k](a) : (warn("unknown community macro " + k), "")))
    .replace(/\{\{discover\}\}/g, () => discoverBlock())
    .replace(/\{\{discoveryPrivacy\}\}/g, () => esc(CFG.discovery.privacyUrl))
    .replace(/\{\{discoveryHost\}\}/g, () => esc(CFG.discovery.host))
    .replace(/\{\{date:checked\}\}/g, () => CFG.discovery.checked);
}

// ---------- head ----------
// Figures that belong to a page: its own, plus the six gallery images on pages that show the gallery.
function pageFigs(meta, withStates = false) {
  const own = FIGURES.filter((x) => (x.page === meta.path || (x.pages || []).includes(meta.path)) && (withStates || !x.state)), extra = meta.gallery ? GALLERY.map((k) => bySlug[k]).filter((f) => !own.includes(f)) : [];
  return [...own, ...extra];
}
const PERSON_ID = "https://mulfinger.com/#sven-mulfinger"; // stable @id, shared with mulfinger.com
const PERSON_REF = { "@id": PERSON_ID };
function personNode() {
  return { "@type": "Person", "@id": PERSON_ID, name: "Sven Mulfinger", honorificPrefix: "Dr.", url: "https://mulfinger.com", sameAs: ["https://www.linkedin.com/in/svenmulfinger", "https://mulfinger.com"] };
}
function orgNode() { // Stage 32: one definition, emitted wherever the graph references the organisation by @id
  return { "@type": "Organization", "@id": SITE + "/#organization", name: "My Spiky Profile", url: SITE + "/", logo: SITE + "/assets/img/logo-mark-512.png",
    founder: PERSON_REF,
    parentOrganization: { "@type": "Organization", name: "Neurodisruptors", url: CFG.links.ndHome.url } };
}
const pngSize = (slug) => { // width and height from the PNG header of a published figure, when the file is present
  try { const b = fs.readFileSync(`${SRC}/downloads/${slug}.png`); return b.toString("ascii", 1, 4) === "PNG" ? { width: b.readUInt32BE(16), height: b.readUInt32BE(20) } : {}; } catch { return {}; }
};
function jsonld(meta) {
  const url = SITE + meta.path, graph = [];
  if (meta.path === "/") {
    graph.push({ "@type": "WebSite", "@id": SITE + "/#website", url: SITE + "/", name: "My Spiky Profile", inLanguage: "en-GB", publisher: { "@id": SITE + "/#organization" } });
    graph.push(orgNode());
  }
  graph.push({ "@type": meta.schemaType || "WebPage", "@id": url + "#webpage", url, name: meta.title, description: meta.description, inLanguage: meta.lang || "en-GB", isPartOf: { "@id": SITE + "/#website" }, ...(meta.schemaType === "Article" ? { headline: meta.headline || meta.ogTitle || meta.title.split(" | ")[0], author: PERSON_REF, publisher: { "@id": SITE + "/#organization" }, dateModified: meta.updated, datePublished: meta.published || meta.updated, mainEntityOfPage: url, ...(meta.citations ? { citation: meta.citations } : {}), image: SITE + (CARDS.find((c) => c.path === meta.path) ? `/assets/img/social/${CARDS.find((c) => c.path === meta.path).slug}.png` : "/assets/img/og-image.png") } : {}) });
  if (meta.path === "/guides/") { // Stage 32: the hub is a collection of the published guides only
    const wp = graph.find((n) => n["@id"] === url + "#webpage"); wp["@type"] = "CollectionPage";
    wp.mainEntity = { "@type": "ItemList", itemListElement: HUB.ENTRIES.filter(HUB.published).map((e, i) => ({ "@type": "ListItem", position: i + 1, name: e.title, url: SITE + e.route })) };
  }
  if (meta.path === "/faq/") { // Stage 17: FAQPage mirrors the visible questions and answers exactly (parity is verified in the release checks)
    const wp = graph.find((n) => n["@id"] === url + "#webpage"); wp["@type"] = "FAQPage"; wp.dateModified = "2026-12-05";
    wp.mainEntity = FAQLIB.flatMap((c) => c.items).map((it) => ({ "@type": "Question", "@id": `${url}#${it.id}`, name: it.q, acceptedAnswer: { "@type": "Answer", text: plain(faqAnswer(it)) } }));
  }
  for (const f of pageFigs(meta)) graph.push({ "@type": "ImageObject", "@id": `${url}#${f.id}-image`, name: f.title, caption: f.title, contentUrl: `${SITE}/downloads/${f.slug}.png`, url: `${SITE}${f.page}#${f.id}`, encodingFormat: "image/png", ...pngSize(f.slug), inLanguage: "en-GB", creator: PERSON_REF, representativeOfPage: false });
  // Image SEO (22 Dec 2026): reviewed public figures whose primary landing page is this page, when not already described above. No licence is stated until the owner confirms it.
  for (const a of IMG_ASSETS.filter((x) => x.landing === meta.path)) { const cu = `${SITE}/downloads/${a.file}.png`; if (graph.some((n) => n.contentUrl === cu)) continue; const d = imgDims(a.file); graph.push({ "@type": "ImageObject", "@id": `${url}#${a.figureId}-image`, name: a.headline, caption: a.caption, description: a.alt, contentUrl: cu, url: `${url}#imgpv-${a.id}`, encodingFormat: "image/png", width: d.w, height: d.h, inLanguage: "en-GB", creator: PERSON_REF, representativeOfPage: false }); }
  // Gender, adaptation and invisible effort (14 Dec 2026): the four figures of the article in the page language.
  for (const im of meta.images || []) graph.push({ "@type": "ImageObject", "@id": `${url}#${im.id}-image`, name: im.caption, caption: im.caption, description: im.alt, contentUrl: `${SITE}/downloads/${im.file}.png`, url: `${url}#${im.id}`, encodingFormat: "image/png", width: im.w, height: im.h, inLanguage: meta.lang || "en-GB", creator: PERSON_REF, representativeOfPage: false });
  if (["/about/", "/what-is-a-spiky-profile/", "/research/"].includes(meta.path)) { // Stage 18: the external Medium article, linked to the existing author entity
    const wp = graph.find((n) => n["@id"] === url + "#webpage"), aid = `${PUB.url}#article`;
    graph.push({ "@type": "Article", "@id": aid, url: PUB.url, headline: PUB.headline, author: PERSON_REF, datePublished: PUB.published, inLanguage: "en", publisher: { "@type": "Organization", name: "Medium" } });
    wp.mentions = { "@id": aid };
  }
  if (meta.eventLd) graph.push(JSON.parse(JSON.stringify(meta.eventLd).replaceAll('{"@id":"PERSON"}', JSON.stringify(PERSON_REF))));
  if (meta.path === "/community/events/") { const wp = graph.find((n) => n["@id"] === url + "#webpage"); wp.mainEntity = { "@type": "ItemList", itemListElement: CM.eventSlugs().map((sl, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/community/events/${sl}/` })) }; }
  if (meta.faqLd) graph.push({ "@type": "FAQPage", "@id": url + "#faq", inLanguage: meta.lang || "en-GB", mainEntity: meta.faqLd.map(([q, a], i) => ({ "@type": "Question", "@id": `${url}#faq-${i + 1}`, name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
  if (meta.breadcrumb) graph.push({ "@type": "BreadcrumbList", itemListElement: meta.breadcrumb.map(([n, p], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: SITE + p })) });
  if (meta.path === "/about/") graph.find((n) => n["@id"] === url + "#webpage").about = PERSON_REF;
  if (meta.bookLd) { // Book page (26 Dec 2026): a Book node as the main entity. sameAs lists the Amazon product pages (1 Jan 2027). No ISBN, price, offer or publication date until the owner supplies and verifies them.
    const b = meta.bookLd; graph.find((n) => n["@id"] === url + "#webpage").mainEntity = { "@id": url + "#book" };
    graph.push({ "@type": "Book", "@id": url + "#book", url, name: b.name, alternateName: b.alternateName, author: PERSON_REF, inLanguage: "en-GB", bookEdition: b.bookEdition, description: b.description, image: SITE + b.image, sameAs: ["book", "bookDe", "bookEs", "bookFr"].map((k) => CFG.links[k].url), about: b.about });
  }
  if (meta.path !== "/" && JSON.stringify(graph).includes(`"@id":"${SITE}/#organization"`)) graph.unshift(orgNode());
  // Define the Person once per page graph wherever it is referenced (founder, author, creator, about).
  if (JSON.stringify(graph).includes(`"@id":"${PERSON_ID}"`)) graph.unshift(personNode());
  return `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph })}</script>`;
}
function head(meta) {
  const card = CARDS.find((c) => c.path === meta.path || c.paths?.includes(meta.path)), url = SITE + meta.path;
  const img = SITE + (card ? `/assets/img/social/${card.slug}.png` : "/assets/img/og-image.png") + SOCIAL_V; // Stage 41: versioned URL so platforms refetch replaced cards
  const isArt = meta.schemaType === "Article";
  const alt = card ? card.alt : "The My Spiky Profile wordmark beside an illustrative Spiky Profile graph";
  return `<!doctype html>
<html lang="${meta.lang || "en-GB"}" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}">
${meta.noindex ? `<meta name="robots" content="noindex, follow">${meta.live ? `\n<link rel="canonical" href="${url}">` : ""}` : `<link rel="canonical" href="${url}">\n<meta name="robots" content="index, follow">`}
<meta property="og:type" content="${isArt ? "article" : "website"}">
<meta property="og:site_name" content="My Spiky Profile">
<meta property="og:title" content="${esc(meta.ogTitle || meta.title)}">
<meta property="og:description" content="${esc(meta.ogDescription || meta.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta property="og:image:secure_url" content="${img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:type" content="image/png">
<meta property="og:image:alt" content="${esc(alt)}">
<meta property="og:locale" content="${meta.lang ? AD.UI[meta.lang].locale : "en_GB"}">${(meta.alternates || []).map(([h, p]) => `\n<link rel="alternate" hreflang="${h}" href="${SITE + p}">`).join("")}${isArt ? `
<meta property="article:published_time" content="${meta.published || meta.updated}">
<meta property="article:modified_time" content="${meta.updated}">
<meta property="article:author" content="https://mulfinger.com/">` : ""}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(meta.ogTitle || meta.title)}">
<meta name="twitter:description" content="${esc(meta.ogDescription || meta.description)}">
<meta name="twitter:image" content="${img}">
<meta name="twitter:image:alt" content="${esc(alt)}">
<meta name="theme-color" content="#222625">
<meta name="p:domain_verify" content="4f8c6cba3740c12141b1fcd81f0eccc5"/>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-16.png" sizes="16x16" type="image/png">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="icon" href="/favicon-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/inter-latin-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/site.css?v=${V}">
<script src="/assets/js/site.js?v=${V}"></script>
${meta.ui === "editorial" ? `<link rel="stylesheet" href="/assets/css/editorial.css?v=${V}">\n<script src="/assets/js/editorial.js?v=${V}" defer></script>\n` : ""}${(meta.css || []).map((c) => `<link rel="stylesheet" href="/assets/css/${c}.css?v=${V}">\n`).join("")}${meta.noindex ? "" : jsonld(meta)}
</head>`;
}
function crumbs(meta) {
  if (!meta.breadcrumb || meta.breadcrumb.length < 2) return "";
  return `<nav class="crumbs wrap" aria-label="Breadcrumb"><ol>${meta.breadcrumb.map(([n, p], i, a) => i === a.length - 1 ? `<li><span aria-current="page">${esc(n)}</span></li>` : `<li><a href="${p}">${esc(n)}</a></li>`).join("")}</ol></nav>`;
}

// ---------- build ----------
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
fs.cpSync(SRC + "/assets", OUT + "/assets", { recursive: true });
for (const f of fs.readdirSync(SRC + "/root")) fs.copyFileSync(SRC + "/root/" + f, OUT + "/" + f);
fs.mkdirSync(OUT + "/downloads", { recursive: true });
const LEGACY = new Set(["spiky", "conditions", "conditions-natural", "conditions-supported", "conditions-overloaded", "effort", "matrix", "venn", "dimensions", "relationships", "journey"]); // keys whose my-spiky-profile-<key> URLs already exist
for (const k of Object.keys(HSPECS)) DL[k] = [HSPECS[k].title, () => exportHub(k)];
AD.writeDownloads(OUT); // gender and adaptation diagrams, one SVG per language; the PNGs are in src/downloads (tools/export-adaptation.mjs)
for (const k of Object.keys(HSPECS)) { const f = bySlug[k]; if (hubCsv(k)) fs.writeFileSync(`${OUT}/downloads/${f.slug}.csv`, hubCsv(k)); fs.writeFileSync(`${OUT}/downloads/${f.slug}.json`, hubJson(k)); }
for (const k of GF_KEYS) fs.writeFileSync(`${OUT}/downloads/${bySlug[k].slug}.csv`, gfCsv(k));
for (const [n, [, fn]] of Object.entries(DL)) { const svg = fn(); if (LEGACY.has(n)) fs.writeFileSync(`${OUT}/downloads/my-spiky-profile-${n}.svg`, svg); fs.writeFileSync(`${OUT}/downloads/${bySlug[n].slug}.svg`, svg); }
for (const f of fs.readdirSync(SRC + "/downloads")) { fs.copyFileSync(SRC + "/downloads/" + f, OUT + "/downloads/" + f); const m = f.match(/^my-spiky-profile-(.+)\.png$/); if (m && bySlug[m[1]]) fs.copyFileSync(SRC + "/downloads/" + f, OUT + `/downloads/${bySlug[m[1]].slug}.png`); }

const HUBFIG = createHubFigures({ esc, downloads });
const GFIG = createGuideFigures({ downloads, table });
const HUB = createHub({ esc, W, P, table, shareBlock, SITE, CFG, SRC, extIcon, spikyFig, warn, preview: PREVIEW });
const pages = [];
const pageFiles = fs.readdirSync(SRC + "/pages").filter((x) => x.endsWith(".html") && !(x === "impact-thanks.html" && CFG.community?.contactForm !== true)).sort().map((f) => ["pages", f]);
if (HUB.hubOn) pageFiles.push(...fs.readdirSync(SRC + "/guides").filter((x) => x.endsWith(".html")).sort().map((f) => ["guides", f]));
if (COMM_ON) pageFiles.push(...CM.eventSlugs().map((sl) => ["__event", sl])); // Round 2: one page per confirmed public session
// Gender and adaptation (13 Dec 2026): the canonical guide in German, Spanish and French, built from src/content/gender-adaptation.json.
// 14 Dec 2026: GUIDE-16 is English only; /de/, /es/ and /fr/guides/gender-masking-and-adaptation/ redirect to it (netlify.toml).
for (const [dir, f] of pageFiles) {
  const lp = dir === "__adapt" ? AD.localPage(f) : dir === "__event" ? CM.eventPage(f) : null;
  const raw = lp ? `<!--meta ${JSON.stringify(lp.meta)}-->` + lp.body : fs.readFileSync(SRC + "/" + dir + "/" + f, "utf8"), m = raw.match(/^<!--meta\s*([\s\S]*?)-->/);
  if (!m) { warn(f + ": no meta block"); continue; }
  const meta = JSON.parse(m[1]);
  // Stage 21 and 24: workflow gate. A guide page is built for production only when its inventory status (per edition) is "published".
  // Stage 24: a built page stays noindex until its indexing value is "index" (src/content/hub/guides.json, and site.config.json guides.indexing for
  // the landing page). meta.live marks a page that is publicly reachable even while it is noindex: it keeps a self-referencing canonical and its checks.
  if (dir === "guides") {
    const me = meta.guideId ? HUB.entryFor(meta) : null, landing = meta.path === "/guides/";
    const live = !PREVIEW && (landing ? CFG.guides?.status === "public" : !!me && HUB.published(me));
    if (!live && !PREVIEW) continue;
    if (PREVIEW) meta.noindex = true;
    else { meta.live = true; if (!(landing ? CFG.guides?.indexing === "index" && CFG.guides?.approval?.owner === true : HUB.indexable(me))) meta.noindex = true; }
    meta.ui = "editorial"; meta.bodyClass = "hub"; meta.nav = meta.nav || "all";
  }
  // Gender and adaptation (13 Dec 2026): the DE, ES and FR guide pages follow the same gate as the English guide (GUIDE-16).
  if (dir === "__adapt") { if (PREVIEW) meta.noindex = true; else { meta.live = true; if (!HUB.indexable(HUB.byId["GUIDE-16"])) meta.noindex = true; } }
  // Gender & neurodivergence (13 Dec 2026): FAQPage for the visible FAQ and the bibliography as Article citations, in every language.
  if (meta.guideId === "GUIDE-16" || dir === "__adapt") { const l = meta.lang || "en-GB"; meta.faqLd = AD.faqLd(l); meta.citations = AD.R(l).refs.map((r) => { const m = r.match(/^(.*?)\s*(https:\/\/doi\.org\/\S+)$/); return { "@type": "ScholarlyArticle", name: m ? m[1] : r, ...(m ? { url: m[2] } : {}) }; }); }
  if (meta.community) { if (!COMM_ON) continue; meta.live = true; if (!meta.noindex && CFG.community?.indexing !== "index") meta.noindex = true; }
  CURRENT = meta;
  const uid0 = meta.path === "/faq/" ? G.uidSwap(5000) : null;
  let body = expand(raw.slice(m[0].length)); if (meta.chapters) body = chapters(body);
  if (dir === "guides" && meta.template === "guide") { const hm = body.match(/<!--hero-->([\s\S]*?)<!--\/hero-->/); if (hm) { meta.heroFigure = hm[1]; body = body.replace(hm[0], ""); } } if (dir === "guides" && meta.template === "guide") { const sm = body.match(/<!--short-->([\s\S]*?)<!--\/short-->/); if (sm) { meta.shortAnswer = sm[1]; body = body.replace(sm[0], ""); } }
  if (dir === "guides" && meta.template === "guide") body = HUB.shell(meta, body, meta.refs ? refs(meta.refs) : "<p class=\"small\">No references for this preview.</p>");
  if (dir === "guides" && meta.path === "/guides/") body = HUB.landing(body);
  if (dir === "guides" && PREVIEW) body = `<p class="hub-preview-bar" role="note">Preview build. Not published and not indexed.</p>\n` + body;
  // Stage 8: every primary call to action goes straight to the Neurodisruptors application while discovery is public.
  // /discover/ stays as the educational landing page, linked from the footer and from text links.
  // Launch pause (8 Dec 2026): while discovery.paused is true, every primary button to the discovery reads discovery.pausedLabel.
  // Same address, no new form or list on this site. /discover/ carries discovery.pausedNote (discoverBlock).
  const paused = (t) => !CFG.discovery.paused ? t : t.replace(new RegExp(`(<a class="(?:btn|bk-btn)[^"]*" href="(?:\\/discover\\/|${esc(CFG.discovery.url).replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")})"(?: rel="noopener")?>)([^<]*)`, "g"), (_, a) => a + esc(CFG.discovery.pausedLabel));
  const direct = (t) => CFG.discovery.status !== "public" || meta.path === "/discover/" ? t : t.replace(/<a class="((?:btn|bk-btn)[^"]*)" href="\/discover\/">([^<]*)<\/a>/g, (_, c, l) => `<a class="${c}" href="${esc(CFG.discovery.url)}" rel="noopener">${l}${extIcon}<span class="visually-hidden"> (continues on ${esc(CFG.discovery.host)})</span></a>`);
  const loc = meta.localized;
  const html = externalLinks(paused(direct(`${head(meta)}\n<body class="page-${meta.bodyClass || "default"}${meta.ui === "editorial" ? " ed" + (meta.calm ? " ed-calm" : "") : ""}">\n${loc ? AD.localHeader(meta.lang) : header(meta.nav, meta.path)}\n<main id="main" tabindex="-1">\n${loc ? "" : crumbs(meta)}\n${body}\n</main>\n${loc ? AD.localFooter(meta.lang) : footer()}\n${body.includes("data-wave") ? `<script src="/assets/js/spiky-charts.js?v=${V}"></script>\n` : ""}${body.includes("data-views") ? `<script src="/assets/js/spiky-views.js?v=${V}" defer></script>\n` : ""}${body.includes("data-cm-") ? `<script src="/assets/js/community.js?v=${V}" defer></script>\n` : ""}</body>\n</html>\n`)), loc ? NEWTAB[meta.lang] : undefined);
  const dest = meta.path === "/404" ? OUT + "/404.html" : OUT + meta.path + "index.html";
  fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, html);
  if (uid0 !== null) G.uidSwap(uid0);
  pages.push({ meta, html, file: dest });
}
if (CFG.guides?.indexing === "index" && CFG.guides?.approval?.owner !== true) throw new Error("Stage 32 guard: guides.indexing is index without owner approval for the hub landing page");
const today = new Date().toISOString().slice(0, 10);
// Image sitemap reconciliation (22 Dec 2026): every educational PNG that the rendered main content shows as a standalone img is listed under its page, so the sitemap cannot drift from the markup. Logos, icons, social cards and webp variants are never listed.
const renderedPngs = (html) => [...((html.match(/<main[\s\S]*?<\/main>/) || [html])[0].matchAll(/<img [^>]*\bsrc="\/downloads\/([a-z0-9-]+)\.png"/g))].map((m) => m[1]).filter((f) => fs.existsSync(`${SRC}/downloads/${f}.png`));
fs.writeFileSync(OUT + "/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${pages.filter((p) => !p.meta.noindex).map((p) => `  <url><loc>${SITE + p.meta.path}</loc><lastmod>${p.meta.updated || today}</lastmod>${[...new Set([...pageFigs(p.meta, true).map((f) => f.slug), ...(p.meta.images || []).map((im) => im.file), ...IMG_ASSETS.filter((a) => a.landing === p.meta.path).map((a) => a.file), ...(p.meta.path === "/visual-library/" ? [] : renderedPngs(p.html))])].map((f) => `<image:image><image:loc>${SITE}/downloads/${f}.png</image:loc></image:image>`).join("")}</url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync(OUT + "/robots.txt", PREVIEW ? `User-agent: *\nDisallow: /\n` : `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`); // the preview site is never indexable

// Stage 32: figure files are kept out of image search while every page that uses them is not approved for indexing. Generated, so approval changes
// need no edit to netlify.toml. A figure shared with an indexable page is never blocked. Netlify merges public/_headers with netlify.toml.
{
  const used = {};
  for (const p of pages) for (const f of pageFigs(p.meta, true)) (used[f.slug] ||= []).push(!p.meta.noindex);
  const blocked = Object.entries(used).filter(([, v]) => v.every((x) => !x)).map(([s]) => s).sort();
  const cardsBlocked = pages.filter((p) => p.meta.noindex).map((p) => CARDS.find((c) => c.path === p.meta.path || c.paths?.includes(p.meta.path))).filter(Boolean).map((c) => c.slug); // Stage 41: the social card of an unapproved page is kept out of image search too
  const lines = PREVIEW ? [] : [...blocked.flatMap((s) => [".png", ".svg"].map((e) => `/downloads/${s}${e}\n  X-Robots-Tag: noindex\n`)), ...cardsBlocked.map((s) => `/assets/img/social/${s}.png\n  X-Robots-Tag: noindex\n`)];
  if (lines.length) fs.writeFileSync(OUT + "/_headers", `# Generated by tools/build.mjs (Stage 32). Figures used only by pages that are not approved for indexing.\n${lines.join("\n")}`);
}

// ---------- release checks ----------
const FORBIDDEN = [/rc2|rc3|nlos-research|invitation[- ]code|access code|\/admin|lab-ops|lab-export|SPIKY_SECRET|LAB_ADMIN/i, /—/, /\.netlify\.app/];
const files = new Set(); (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = d + "/" + e.name; e.isDirectory() ? walk(p) : files.add(p.slice(OUT.length)); } })(OUT);
const titles = new Map(), descs = new Map();
for (const p of pages) {
  const h = p.html, rel = p.file.slice(OUT.length);
  const text = h.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, "");
  FORBIDDEN.forEach((re) => { const x = text.match(re); if (x) warn(`${rel}: forbidden text "${x[0]}"`); });
  const h1 = (h.match(/<h1[\s>]/g) || []).length; if (h1 !== 1) warn(`${rel}: ${h1} h1 elements`);
  if (titles.has(p.meta.title)) warn(`${rel}: duplicate title`); titles.set(p.meta.title, rel);
  for (const bad of auditExternal(h)) warn(`${rel}: link policy: ${bad}`);
  if (descs.has(p.meta.description)) warn(`${rel}: duplicate description`); descs.set(p.meta.description, rel);
  if ((!p.meta.noindex || p.meta.live) && (p.meta.description.length < 70 || p.meta.description.length > (p.meta.localized ? 200 : 170))) warn(`${rel}: description length ${p.meta.description.length}`);
  if (CFG.discovery.status === "public" && p.meta.path !== "/discover/" && /<a class="btn[^"]*" href="\/discover\/"/.test(h)) warn(`${rel}: a primary button still points to /discover/ instead of the application`);
  if (!p.meta.noindex || p.meta.live) { // Stage 7: social metadata. The image must exist as a 1200 x 630 PNG at an absolute HTTPS URL.
    const og = (n) => (h.match(new RegExp(`<meta (?:property|name)="${n}" content="([^"]*)"`)) || [])[1];
    const img = og("og:image"); if (!img || !img.startsWith(SITE + "/")) warn(`${rel}: og:image is not an absolute URL on this site`);
    else { const f = OUT + img.slice(SITE.length).split("?")[0]; if (!fs.existsSync(f)) { if (!process.env.BOOTSTRAP) warn(`${rel}: og:image file missing ${img}`); } else { const b = fs.readFileSync(f); if (b.readUInt32BE(16) !== 1200 || b.readUInt32BE(20) !== 630) warn(`${rel}: og:image is not 1200 x 630`); } }
    if (og("twitter:image") !== img || !og("twitter:image:alt") || !og("og:image:alt") || og("twitter:card") !== "summary_large_image") warn(`${rel}: incomplete Twitter or Open Graph image metadata`);
    if (og("og:url") !== SITE + p.meta.path) warn(`${rel}: og:url does not match the canonical URL`);
  }
  for (const [, href] of h.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|#)/.test(href)) continue;
    const clean = href.split("#")[0].split("?")[0]; if (!clean) continue;
    const target = clean.endsWith("/") ? clean + "index.html" : clean;
    if (!files.has(target)) warn(`${rel}: broken internal link ${href}`);
  }
  for (const [, id] of h.matchAll(/href="#([^"]+)"/g)) if (!h.includes(`id="${id}"`)) warn(`${rel}: missing anchor #${id}`);
  for (const [, href] of h.matchAll(/href="(\/[^"#?]*)#([^"]+)"/g)) { /* cross-page anchors checked below */ }
  const ids = [...h.matchAll(/\sid="([^"]+)"/g)].map((x) => x[1]); const dup = ids.filter((x, i) => ids.indexOf(x) !== i); if (dup.length) warn(`${rel}: duplicate ids ${[...new Set(dup)].join(", ")}`);
}
for (const p of pages) for (const [, pth, id] of p.html.matchAll(/href="(\/[^"#?]*)#([^"]+)"/g)) {
  const t = pages.find((q) => q.meta.path === pth); if (t && !t.html.includes(`id="${id}"`)) warn(`${p.file.slice(OUT.length)}: missing anchor ${pth}#${id}`);
}
// Stage 17: FAQPage parity. Every visible FAQ question and answer must match the structured data exactly, and nothing may be schema-only.
{
  const fp = pages.find((q) => q.meta.path === "/faq/");
  if (fp) {
    const ld = JSON.parse(fp.html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]), me = (ld["@graph"].find((x) => x.mainEntity) || {}).mainEntity || [];
    const vis = [...fp.html.matchAll(/<details class="faq-q" id="([^"]+)"[^>]*><summary><h3 class="faq-h">([\s\S]*?)<\/h3>[\s\S]*?<div class="faq-a-text">([\s\S]*?)<\/div><(?:div class="faq-(?:fig|src|act)"|\/div>)/g)];
    const total = FAQLIB.reduce((a, c) => a + c.items.length, 0);
    if (vis.length !== total || me.length !== total) warn(`/faq/: ${vis.length} visible questions, ${me.length} in FAQPage, ${total} in the library`);
    for (const [, id, q, a] of vis) { const m = me.find((x) => x["@id"].endsWith("#" + id)); if (!m || m.name !== plain(q) || m.acceptedAnswer.text !== plain(a)) warn(`/faq/: FAQPage does not match visible content for #${id}`); }
    for (const c of FAQLIB) for (const it of c.items) for (const o of it.old || []) if (!fp.html.includes(`id="faq-all-${o}"`)) warn(`/faq/: legacy anchor faq-all-${o} is missing`);
  }
}
// IndexNow key file (see plugins/indexnow and README.md). It must be served at the site root, contain only the key,
// stay out of the sitemap and not be blocked by robots.txt, otherwise search engines cannot verify the site.
{
  const k = CFG.indexNow && CFG.indexNow.key;
  if (!/^[A-Za-z0-9-]{8,128}$/.test(k || "")) warn("site.config.json: indexNow.key is missing or is not a valid IndexNow key");
  else {
    const kf = `${OUT}/${k}.txt`;
    if (!fs.existsSync(kf)) warn(`IndexNow key file ${k}.txt is missing from the site root (src/root/${k}.txt)`);
    else if (fs.readFileSync(kf, "utf8") !== k) warn(`IndexNow key file ${k}.txt must contain only the key, with no extra characters or line break`);
    if (fs.readFileSync(OUT + "/sitemap.xml", "utf8").includes(k)) warn("the IndexNow key file must not be listed in the sitemap");
    if (!PREVIEW) for (const [, d] of fs.readFileSync(OUT + "/robots.txt", "utf8").matchAll(/^\s*Disallow:\s*(\S+)/gim)) if (`/${k}.txt`.startsWith(d)) warn(`robots.txt disallows ${d}, which blocks the IndexNow key file`);
  }
}
if (errors.length) { console.error("Build checks failed:\n  " + errors.join("\n  ")); if (!process.env.BOOTSTRAP) process.exit(1); }
console.log(`Built ${pages.length} pages, ${files.size} files. All release checks passed.`);
