// Stage 21: Knowledge Hub. One module for the Guides landing page parts, the reusable article shell and the resource previews.
// Data lives in src/content/hub/guides.json (editorial inventory) and resources.json (resource library).
// Guides and the landing page are built only when the hub is switched on (site.config.json guides.status "public", or GUIDES_PREVIEW=1
// for a local preview build). Individual guides are public only when their status is "published". See docs/knowledge-hub/WORKFLOW.md.
import fs from "node:fs";
import { CARDS } from "./social.mjs";

const CAT = {
  foundations: { label: "Foundations", id: "foundations", lead: "The ideas everything else rests on." },
  neurodivergence: { label: "Neurodivergence", id: "neurodivergence", lead: "How uneven strengths and difficulties relate to ADHD, autism, dyslexia and giftedness, without turning a profile into a diagnosis." },
  everyday: { label: "Everyday life", id: "everyday-life", lead: "Energy, effort, environment and conversations: what to do with what you notice." },
  research: { label: "Scientific research", id: "scientific-research", lead: "" }, // 13 Dec 2026: Gender & neurodivergence (GUIDE-16); no lead copy supplied
};
// Existing pages that already serve an intent. Guides link to them as "available now" until a guide is published.
const EXISTING = {
  "/what-is-a-spiky-profile/": "What is a Spiky Profile?", "/how-it-works/": "How it works", "/understand-your-mind/": "Understand your mind",
  "/understand-your-mind/adhd/": "ADHD: fictional example", "/understand-your-mind/autism/": "Autism: fictional example",
  "/understand-your-mind/dyslexia/": "Dyslexia: fictional example", "/understand-your-mind/giftedness/": "Giftedness: fictional example",
  "/spiky-profile-template/": "The free Spiky Profile template", "/faq/": "Frequently asked questions", "/research/": "Our perspective", "/for-coaches/": "For professionals",
};
// Three fictional example profiles. Same six activities, three different shapes. Invented values, not tied to any diagnosis.
export const EXAMPLE_ACTIVITIES = ["Generating ideas", "Starting tasks", "Keeping track of details", "Speaking in groups", "Reading dense text", "Finishing what I start"];
export const EXAMPLES = [
  { key: "a", name: "Profile A", tag: "Ideas first", values: [7, 3, 2, 6, 5, 2], note: "Ideas come easily and conversation is comfortable. Tracking details and finishing take real effort." },
  { key: "b", name: "Profile B", tag: "Steady and exact", values: [4, 6, 7, 2, 6, 6], note: "Details, reading and follow-through feel easy. Speaking in groups takes effort." },
  { key: "c", name: "Profile C", tag: "Mostly even, one dip", values: [5, 4, 5, 4, 3, 5], note: "A more even shape with one lower point. Not every profile is dramatic, and not every dip is a difficulty." },
];

export function createHub(ctx) {
  const { esc, W, P, table, shareBlock, SITE, CFG, SRC, extIcon, spikyFig, warn, preview } = ctx;
  const read = (f) => JSON.parse(fs.readFileSync(`${SRC}/content/hub/${f}`, "utf8"));
  const GD = read("guides.json"), RD = read("resources.json"), GUIDES = GD.guides, RES = RD.resources, STATUSES = GD.statuses;
  const byId = Object.fromEntries(GUIDES.map((g) => [g.id, g])), resById = Object.fromEntries(RES.map((r) => [r.id, r]));
  const hubOn = CFG.guides?.status === "public" || preview;
  // Stage 24: a guide can have editions (GUIDE-01 has an essential and a scientific edition). Each edition is one public page with its own
  // status and indexing value. ENTRIES lists every page-sized unit; a guide without editions is one entry. Keys: "GUIDE-01", "GUIDE-01:scientific".
  const ENTRIES = GUIDES.flatMap((g) => g.editions ? g.editions.map((e, i) => ({ ...g, ...e, key: i ? `${g.id}:${e.key}` : g.id, edKey: e.key, guide: g })) : [{ ...g, key: g.id, guide: g }]);
  const byKey = Object.fromEntries(ENTRIES.map((e) => [e.key, e]));
  const published = (g) => g.status === "published";
  const entryFor = (meta) => ENTRIES.find((e) => e.id === meta.guideId && (e.edKey || null) === (meta.edition || (e.guide.editions ? "essential" : null)));
  const indexable = (e) => !!e && e.indexing === "index" && e.approval?.owner === true; // Stage 32: indexing needs explicit owner approval
  const unapproved = ENTRIES.filter((e) => e.indexing === "index" && e.approval?.owner !== true).map((e) => e.key);
  if (unapproved.length) throw new Error(`Stage 32 guard: indexing is "index" without owner approval for ${unapproved.join(", ")}`);
  const STATE_LABEL = { planned: "In preparation", drafting: "In preparation", review: "In review", approved: "Approved", published: "Published" };
  const chip = (g) => published(g) ? `<span class="hub-chip hub-chip--live">${g.label || "Published"}</span>` : `<span class="hub-chip hub-chip--soon">${preview ? STATE_LABEL[g.status] : "Coming soon"}</span>`;
  const internal = (g) => (g.existingOverlap || []).filter((o) => EXISTING[o.route] && (o.degree === "high" || o.degree === "medium"))[0];
  const num = (g) => g.id.replace("GUIDE-", "");

  // ---------- hero: the existing homepage graph component, with its own accessible name instead of the homepage heading ----------
  const graph = () => spikyFig({ home: true, hub: true, dl: false });

  // ---------- question navigation ----------
  const questions = () => {
    const [ess, sci, cmp, exg, mkg] = [byKey["GUIDE-01"], byKey["GUIDE-01:scientific"], byKey["GUIDE-02"], byKey["GUIDE-03"], byKey["GUIDE-04"]];
    const rows = [
      ["What is a Spiky Profile?", "The essential guide, in everyday language.", published(ess) ? ess.route : null],
      ["What does the research say?", "The scientific evidence review, with its limits.", published(sci) ? sci.route : null],
      ["Which test or assessment fits my question?", "Free tools, paid profilers and professional assessments compared.", published(cmp) ? cmp.route : null],
      ["What might mine look like?", published(exg) ? "Six fictional people, the same six activities, one scale." : "Three fictional examples, linear and radar.", published(exg) ? exg.route : "#examples"],
      ["How do I create my own?", "A step-by-step method and a free reflection worksheet.", published(mkg) ? mkg.route : null],
    ].filter((r) => r[2]);
    return `<ul class="hub-qs">${rows.map(([t, d, h]) => `<li><a href="${h}"><span class="hub-q-b"><span class="hub-q-t">${t}</span><span class="hub-q-d">${d}</span></span><span class="hub-q-a" aria-hidden="true">→</span></a></li>`).join("")}</ul>`;
  };

  // ---------- featured foundational guide: both editions ----------
  const featured = () => {
    const eds = ENTRIES.filter((e) => e.id === "GUIDE-01"), live = eds.filter(published), both = live.length > 1;
    const how = { essential: "Everyday language, short sections and fictional examples. A good place to start if the idea is new to you.", scientific: "The research, the psychometric debates and the limits of assessment, with sources. A good place to start if you want the evidence." };
    const toc = `<div class="hub-feat-toc"><p class="hub-feat-toc-h" id="feat-toc-h">Same subject, two depths</p><ol aria-labelledby="feat-toc-h">${live.map((e) => `<li><a href="${e.route}"><span class="hub-feat-ed">${esc(e.label)}</span> <span class="hub-feat-sum">${esc(how[e.edKey] || e.summary)}</span></a></li>`).join("")}</ol></div>`;
    const lead = both
      ? `<p class="hub-feat-lead">Two complementary ways to understand Spiky Profiles. Read the essential guide for everyday understanding, or the scientific evidence review for the research and the limits of assessment. Each links to the other, so you can move between them at any point.</p>`
      : `<p class="hub-feat-lead">Start with the essential guide for everyday understanding.</p>`;
    const act = live.length ? `<p class="hub-feat-now">${live.map((e, i) => `<a class="btn ${i ? "btn-light" : "btn-primary"}" href="${e.route}">${esc(e.label === "Essential guide" ? "Read the essential guide" : "Read the scientific review")}</a>`).join(" ")}</p>` : "";
    return live.length ? `<div class="hub-feat-grid"><div class="hub-feat-copy"><p class="ed-label">Start here</p><h2 id="feat-h">${both ? "Two ways to understand Spiky Profiles" : esc(byId["GUIDE-01"].title)}</h2>
${lead}
${act}</div>
${toc}</div>` : "";
  };

  // Stage 31: the assessment comparison is an independent foundational article, not an edition of the essential guide.
  const standalone = () => {
    const g = byKey["GUIDE-02"]; if (!g || !published(g)) return "";
    return `<section class="section hub-solo band-paper" id="compare-tools" aria-labelledby="solo-h"><div class="wrap hub-solo-grid">
<div><p class="ed-label">Choosing a tool</p><h2 id="solo-h">${esc(g.navTitle ? "Which test or assessment fits your question?" : g.title)}</h2></div>
<div><p class="lead">${esc(g.summary || "")}</p><p class="hub-solo-act"><a class="btn btn-primary" href="${g.route}">Read the comparison</a></p><p class="small">A separate article. It stands on its own and does not depend on the guides above.</p></div>
</div></section>`;
  };

  // ---------- interactive examples ----------
  const exampleFig = (e, i) => {
    const id = `hex-${e.key}`, acts = EXAMPLE_ACTIVITIES, rows = acts.map((a, k) => [`${k + 1}. ${a}`, String(e.values[k])]);
    const p = { person: e.name, scenarios: [{ label: e.name }, { label: e.name }], activities: acts, a: e.values, b: e.values };
    const dsc = `Perceived ease across six activities for ${e.name}, a fictional profile, from 1, feels more demanding, to 7, feels easier. ${acts.map((a, k) => `${a} ${e.values[k]}`).join(", ")}.`;
    const rad = P.profileRadar(p, "a").replace('class="gfx gfx-graph"', 'class="gfx gfx-graph sig-desk"') + P.profileRadar(p, "a", { compact: true }).replace('class="gfx gfx-graph"', 'class="gfx gfx-graph sig-mob"');
    return `<figure class="fig fig-wave wv-home wv-hub-ex" id="${id}-fig" data-wave data-views aria-labelledby="${id}-h">
<div class="wv-top"><p class="wv-eye">${esc(e.tag)}</p><h3 class="wv-h" id="${id}-h">${esc(e.name)}</h3><p class="wv-sup">${esc(e.note)}</p></div>
<div class="wv-ctls"><div class="wv-seg wv-view" role="group" aria-label="Choose a view of the same values for ${esc(e.name)}" data-view-seg hidden><button type="button" aria-pressed="true" data-view="linear">Linear</button><button type="button" aria-pressed="false" data-view="radar">Radar</button></div></div>
<div class="wv-pane" data-view-pane="linear">${W.waveSvgs({ plot: true, id, title: `${e.name}: an invented profile`, desc: dsc, sets: { natural: e.values }, labels: acts })}</div>
<div class="wv-pane wv-radar" data-view-pane="radar" hidden><div class="wv-radar-gfx">${rad}</div><p class="wv-dir"><span>Feels more demanding</span> <span aria-hidden="true">→</span> <span>Feels easier</span><span class="wv-dir-n"> (centre to outer ring)</span></p></div>
<p class="wv-qual">Not measured ability, a diagnosis or a typical profile of any group. The radar shape depends partly on the order of the activities.</p>
<details class="data wv-table"><summary>Show ${esc(e.name)} as a table</summary>${table(["Activity", "Ease (1 to 7)"], rows, `Invented values for ${e.name}`)}</details></figure>`;
  };
  const examples = () => `<div class="hub-ex" data-hub-tabs><div class="hub-tabs" role="tablist" aria-label="Choose an example profile" hidden>${EXAMPLES.map((e, i) => `<button type="button" role="tab" id="hex-${e.key}-tab" aria-controls="hex-${e.key}-panel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><span class="hub-tab-n">${esc(e.name)}</span><span class="hub-tab-t">${esc(e.tag)}</span></button>`).join("")}</div>
${EXAMPLES.map((e, i) => `<div class="hub-ex-panel" role="tabpanel" id="hex-${e.key}-panel" aria-labelledby="hex-${e.key}-h"${i ? "" : ""}>${exampleFig(e, i)}</div>`).join("")}</div>`;

  // ---------- capability, effort, energy, environment ----------
  const facets = () => {
    const rows = [
      ["Capability", "What can I do?", "The result a score or an observer can see.", true],
      ["Effort", "What does it cost me?", "How much of me it takes to get there.", false],
      ["Energy", "How do I feel afterwards?", "What the activity gives or takes.", false],
      ["Environment", "What helps or gets in the way?", "Noise, format, time, people and support.", false],
    ];
    return `<ol class="hub-facets">${rows.map(([t, q, d, vis], i) => `<li class="${vis ? "is-seen" : "is-hidden"}"><span class="hub-f-n" aria-hidden="true">0${i + 1}</span><span class="hub-f-t">${t}</span><span class="hub-f-q">${q}</span><span class="hub-f-d">${d}</span><span class="hub-f-bar" aria-hidden="true"><i></i></span><span class="hub-f-k">${vis ? "Usually visible in the result" : "Usually invisible in the result"}</span></li>`).join("")}</ol>`;
  };

  // ---------- guide lists by theme ----------
  // Production shows the complete planned inventory. A published page is a link. Every other guide is its title and the words Coming soon:
  // no link, no anchor, no intent text and no button. The preview keeps the editorial status, intent and the existing page it points to.
  const list = (cat) => `<ol class="hub-gl">${ENTRIES.filter((g) => g.category === cat).map((g) => {
    const n = g.id.replace("GUIDE-", ""), id = g.edKey && g.key !== g.id ? `guide-${n}-${g.edKey}` : `guide-${n}`;
    if (!preview) return published(g)
      ? `<li id="${id}"><span class="hub-g-n" aria-hidden="true">${n}</span><div class="hub-g-b"><h3 class="hub-g-t"><a href="${g.route}">${esc(g.title)}</a></h3>${g.summary ? `<p class="hub-g-i">${esc(g.summary)}</p>` : ""}<p class="hub-g-s">${chip(g)}</p></div></li>`
      : `<li id="${id}" class="is-soon"><span class="hub-g-n" aria-hidden="true">${n}</span><div class="hub-g-b"><h3 class="hub-g-t">${esc(g.title)} <span class="hub-soon">Coming soon</span></h3></div></li>`;
    const ex = internal(g);
    return `<li id="${id}"><span class="hub-g-n" aria-hidden="true">${n}</span><div class="hub-g-b"><h3 class="hub-g-t">${published(g) ? `<a href="${g.route}">${esc(g.title)}</a>` : esc(g.title)}</h3><p class="hub-g-i">${esc(g.summary || g.primaryIntent)}</p><p class="hub-g-s">${chip(g)}${ex && !published(g) ? ` <span class="hub-g-now">Meanwhile: <a href="${ex.route}">${esc(EXISTING[ex.route])}</a></span>` : ""}</p></div></li>`;
  }).join("")}</ol>`;
  const catHead = (cat) => `<div class="hub-cat-head"><p class="ed-label">${CAT[cat].label}</p>${CAT[cat].lead ? `<p class="hub-cat-lead">${esc(CAT[cat].lead)}</p>` : ""}</div>`;

  // ---------- Stage 31: scalable public lists ----------
  // Public lists contain published guides only: no article numbers, no status chips, no Coming soon entries. The complete editorial inventory
  // stays in guides.json and in the preview build. A category section appears by itself when its first guide is published.
  const pubItem = (g) => `<li><div class="hub-g-b"><h3 class="hub-g-t"><a href="${g.route}">${esc(g.title)}</a></h3>${g.summary ? `<p class="hub-g-i">${esc(g.summary)}</p>` : ""}</div></li>`;
  const TOPICS = [
    ["/understand-your-mind/adhd/", "ADHD", "How attention can vary with context, and why starting or switching can take effort. A fictional example."],
    ["/understand-your-mind/autism/", "Autism", "Sensory environments, predictability, communication preferences and hidden effort. A fictional example."],
    ["/understand-your-mind/dyslexia/", "Dyslexia", "Reading and spelling demands, information formats and support. A fictional example."],
    ["/understand-your-mind/giftedness/", "Giftedness", "Advanced ability in some areas, uneven ease and twice-exceptionality. A fictional example."],
  ];
  const topics = () => `<section class="section hub-cat hub-cat--neuro band-ink dark" id="neurodivergence" aria-labelledby="cat-n-h">
  <div class="wrap hub-cat-grid">
    <div>${catHead("neurodivergence")}<h2 id="cat-n-h" class="visually-hidden">Neurodivergence</h2>
      <p class="hub-cat-note">A Spiky Profile does not diagnose, confirm or rule out any condition. If you are worried about your health, speak to a doctor or another qualified healthcare professional.</p>
      <p class="hub-cat-note"><a href="/understand-your-mind/">Understand your mind</a> introduces all four topics. <a href="/research/">Our perspective</a> sets out the research and its limits. <a href="/book/">The book</a> goes deeper, with free reader worksheets.</p></div>
    <ul class="hub-gl hub-gl--plain">${TOPICS.map(([h, t, d]) => `<li><div class="hub-g-b"><h3 class="hub-g-t"><a href="${h}">${t}</a></h3><p class="hub-g-i">${esc(d)}</p></div></li>`).join("")}</ul>
  </div>
</section>`;
  const allGuides = () => {
    if (preview) return ["foundations", "research", "neurodivergence", "everyday"].map((c) => `<section class="section hub-cat" id="${c === "neurodivergence" ? "nd-guides" : CAT[c].id}" aria-labelledby="cat-${c}-h"><div class="wrap hub-cat-grid"><div>${catHead(c)}<h2 id="cat-${c}-h" class="visually-hidden">${CAT[c].label}</h2></div>${list(c)}</div></section>`).join("\n");
    const groups = ["foundations", "research", "neurodivergence", "everyday"].map((c) => [c, ENTRIES.filter((g) => g.category === c && published(g))]).filter(([, l]) => l.length);
    if (!groups.length) return "";
    return `<section class="section hub-all" id="all-guides" aria-labelledby="all-h"><div class="wrap">
<div class="hub-head"><p class="ed-label">Every guide</p><h2 id="all-h">Explore all guides</h2><p class="lead">Each guide is listed here as soon as it is published.</p></div>
${groups.map(([c, l]) => `<div class="hub-all-g" id="${c === "neurodivergence" ? "nd-guides" : CAT[c].id}"><h3 class="hub-all-h">${CAT[c].label}</h3><ul class="hub-gl hub-gl--plain">${l.map(pubItem).join("")}</ul></div>`).join("\n")}
</div></section>`;
  };

  // ---------- resource previews. No download control exists until a resource has a real file. ----------
  const resourceCard = (r) => {
    const fileOk = r.file && fs.existsSync(`${SRC}/downloads/${r.file}`);
    if (r.file && !fileOk) warn(`resource ${r.id}: file ${r.file} does not exist`);
    const rel = (r.relatedGuides || []).map((id) => byId[id]).filter(Boolean);
    return `<li class="hub-res"><div class="hub-res-page" aria-hidden="true"><span class="hub-res-bar"></span><span class="hub-res-t">${esc(r.title)}</span><span class="hub-res-l"></span><span class="hub-res-l"></span><span class="hub-res-l s"></span><span class="hub-res-box"><i></i><i></i><i></i></span></div>
<h3 class="hub-res-h">${esc(r.title)}</h3><p class="hub-res-d">${esc(r.description)}</p><p class="hub-res-m">${r.format}, about ${r.pages} pages. ${fileOk ? `<a href="/downloads/${r.file}" download>Download</a>${r.fillable && fs.existsSync(`${SRC}/downloads/${r.fillable}`) ? ` <a href="/downloads/${r.fillable}" download>Fillable version</a>` : ""}` : "<span class=\"hub-chip hub-chip--soon\">In preparation</span>"}</p>${r.availableNow ? `<p class="hub-res-m">${esc(r.availableNow.label)}: <a href="${r.availableNow.route}">open it</a>.</p>` : ""}</li>`;
  };
  const hasFile = (r) => r.file && fs.existsSync(`${SRC}/downloads/${r.file}`);
  // Stage 37: the public hub lists only resources that have a real file. Previews keep the planned ones.
  const resources = () => `<ul class="hub-shelf">${RES.filter((r) => preview || hasFile(r)).map(resourceCard).join("")}</ul>`;

  // ---------- article shell ----------
  const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  function shell(meta, body, refsHtml) {
    const me = entryFor(meta), g = me && me.guide, cat = CAT[meta.category || (g && g.category)] || CAT.foundations;
    const text = body.replace(/<[^>]+>/g, " "), words = text.split(/\s+/).filter(Boolean).length, mins = meta.readMinutes || Math.max(1, Math.round(words / 220)); // readMinutes: GUIDE-16 counts its article copy only (14 Dec 2026)
    const toc = []; body = body.replace(/<(h2|h3 data-toc)>([\s\S]*?)<\/h[23]>/g, (_, tag, t) => { const id = slugify(t.replace(/<[^>]+>/g, "")), h = tag[1]; toc.push([id, t, h === "3"]); return `<h${h} id="${id}">${t}</h${h}>`; });
    const url = SITE + meta.path, cite = `Mulfinger, S. (${(meta.published || "2026").slice(0, 4)}). ${meta.headline || meta.title}. My Spiky Profile. ${url}`;
    // Progressive publication. In a production build a link in the text to a page that is not published becomes plain text. The preview keeps the
    // complete editorial linking plan. Links appear on their own once the target is published.
    if (!preview) body = body.replace(/<a href="(\/guides\/[a-z0-9-]+\/)(?:#[^"]*)?"[^>]*>([\s\S]*?)<\/a>/g, (m, h, t) => { const tg = ENTRIES.find((x) => x.route === h); return tg && !published(tg) ? t : m; });
    // Related guides: a published page is a link. In production every other guide is shown as its title and the words Coming soon, never as a link.
    const rel = (meta.related || []).map((k) => byKey[k]).filter((r) => r && (preview || published(r))), rs = (meta.resources || []).map((id) => resById[id]).filter(Boolean);
    const relLi = (r) => published(r) ? `<li><a href="${r.route}">${esc(r.title)}</a></li>` : preview ? `<li>${esc(r.title)} <span class="hub-soon">${STATE_LABEL[r.status]}</span></li>` : "";
    const pub = meta.published ? `Published <time datetime="${meta.published}">${meta.published}</time>` : "Not published", rev = meta.reviewed ? `Reviewed <time datetime="${meta.reviewed}">${meta.reviewed}</time>` : meta.showUpdated ? `Updated <time datetime="${meta.updated}">${meta.updated}</time>` : "Editorial review in progress"; // showUpdated: no review claim (GUIDE-16, 13 Dec 2026)
    // Reader choice: two crawlable links, the current edition identified for everyone, not by colour alone.
    const eds = g && g.editions ? ENTRIES.filter((e) => e.id === g.id) : [];
    const choice = eds.length > 1 ? `<nav class="g-ed" aria-labelledby="g-ed-h"><p class="g-ed-h" id="g-ed-h">Two ways to understand Spiky Profiles</p><ul class="g-ed-l">${eds.map((e) => { const cur = e.key === me.key; return `<li${cur ? ' class="is-current"' : ""}>${published(e) ? `<a href="${e.route}"${cur ? ' aria-current="page"' : ""}>${esc(e.label)}${cur ? '<span class="g-ed-now"> (you are here)</span>' : ""}</a>` : `<span>${esc(e.label)} <span class="hub-soon">Coming soon</span></span>`}</li>`; }).join("")}</ul><p class="g-ed-d">The essential guide explains the idea in everyday language. The scientific evidence review examines the research and the limits of assessment. Each complements the other.</p></nav>` : "";
    return `<article class="g-article" aria-labelledby="g-h">
<header class="g-head"><div class="wrap g-head-in"><p class="ed-label">${cat.label}</p><h1 id="g-h">${esc(meta.headline || meta.title)}</h1>${meta.subtitle ? `<p class="g-sub">${esc(meta.subtitle)}</p>` : ""}
<p class="g-by"><span>By <a href="/about/">Dr. Sven Mulfinger</a></span><span>${pub}</span><span>${rev}</span><span>${mins} min read</span></p>${choice}${meta.shortAnswer ? `<div class="g-short">${meta.shortAnswer}</div>` : ""}${meta.heroFigure ? `<div class="g-hero">${meta.heroFigure}</div>` : ""}</div></header>
<div class="wrap g-layout"><nav class="g-toc" aria-labelledby="g-toc-h"><details class="g-toc-d" open><summary id="g-toc-h" class="g-toc-h">In this guide</summary><ol>${toc.map(([id, t, sub]) => `<li${sub ? ' class="g-toc-sub"' : ""}><a href="#${id}">${t}</a></li>`).join("")}${meta.noRefs ? "" : `<li><a href="#references">${esc(meta.refsHeading || "References")}</a></li>`}</ol></details></nav>
<div class="g-body prose">${body}</div></div>
<div class="wrap g-after">
${meta.noRefs ? "" : `<section class="g-refs" id="references" aria-labelledby="refs-h"><h2 id="refs-h">${esc(meta.refsHeading || "References")}</h2>${refsHtml}<p class="small">${esc(meta.evidenceNote || "Published research and the author's own conceptual framework are labelled separately in the text.")}</p></section>`}
${rel.length ? `<section class="g-rel" aria-labelledby="rel-h"><h2 id="rel-h">Related guides</h2><ul>${rel.map(relLi).join("")}</ul></section>` : ""}
${rs.length ? `<section class="g-res" aria-labelledby="gres-h"><h2 id="gres-h">Free resources to keep</h2><ul class="hub-shelf hub-shelf--s">${rs.map(resourceCard).join("")}</ul></section>` : ""}
<section class="g-cite" aria-labelledby="cite-h"><h2 id="cite-h">Cite and share</h2><p class="cite-text">${esc(cite)}</p><button type="button" class="cite-copy" hidden>Copy citation</button>
${shareBlock({ url, title: meta.headline || meta.title, text: `${meta.headline || meta.title}. A guide from My Spiky Profile:`, pin: `${SITE}${meta.pinImage || (CARDS.find((c) => c.path === meta.path) ? `/assets/img/social/${CARDS.find((c) => c.path === meta.path).slug}.png` : "/assets/img/og-image.png")}` })}</section>
${meta.noCta ? "" : `<section class="g-cta" aria-labelledby="gcta-h"><h2 id="gcta-h">Curious about your own pattern?</h2><p>A Spiky Profile is a personal self-reflection, free and without an email address. It is not a clinical assessment.</p><p><a class="btn btn-primary btn-lg" href="/discover/">Discover my Spiky Profile</a></p></section>`}
</div></article>`;
  }

  // The public landing page shows the complete planned inventory. Only the resource shelf is removed while no resource file exists. Previews keep everything.
  const landing = (html) => {
    if (preview) return html;
    const drop = (h, id) => h.replace(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>\\s*`), "");
    if (!RES.some((r) => r.file && fs.existsSync(`${SRC}/downloads/${r.file}`))) html = drop(html, "resources");
    return html;
  };
  const navOk = (k) => preview || (k === "resources" ? RES.some((r) => r.file && fs.existsSync(`${SRC}/downloads/${r.file}`)) : true);
  return { GUIDES, RES, STATUSES, ENTRIES, byId, byKey, hubOn, published, indexable, entryFor, shell, landing, navOk, macro: { graph, questions, featured, standalone, topics, allGuides, examples, facets, list, catHead, resources } };
}
