// Stage 21: Knowledge Hub. One module for the Guides landing page parts, the reusable article shell and the resource previews.
// Data lives in src/content/hub/guides.json (editorial inventory) and resources.json (resource library).
// Guides and the landing page are built only when the hub is switched on (site.config.json guides.status "public", or GUIDES_PREVIEW=1
// for a local preview build). Individual guides are public only when their status is "published". See docs/knowledge-hub/WORKFLOW.md.
import fs from "node:fs";

const CAT = {
  foundations: { label: "Foundations", id: "foundations", lead: "The ideas everything else rests on." },
  neurodivergence: { label: "Neurodivergence", id: "neurodivergence", lead: "How uneven strengths and difficulties relate to ADHD, autism, dyslexia and giftedness, without turning a profile into a diagnosis." },
  everyday: { label: "Everyday life", id: "everyday-life", lead: "Energy, effort, environment and conversations: what to do with what you notice." },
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
  const published = (g) => g.status === "published";
  const STATE_LABEL = { planned: "In preparation", drafting: "In preparation", review: "In review", approved: "Approved", published: "Published" };
  const chip = (g) => `<span class="hub-chip hub-chip--${published(g) ? "live" : "soon"}">${STATE_LABEL[g.status]}</span>`;
  const internal = (g) => (g.existingOverlap || []).filter((o) => EXISTING[o.route] && (o.degree === "high" || o.degree === "medium"))[0];
  const num = (g) => g.id.replace("GUIDE-", "");

  // ---------- hero: the existing homepage graph component, with its own accessible name instead of the homepage heading ----------
  const graph = () => spikyFig({ home: true, hub: true, dl: false });

  // ---------- question navigation ----------
  const questions = () => {
    const rows = [
      ["01", "What is a Spiky Profile?", "The concept, in plain language.", "/what-is-a-spiky-profile/", null],
      ["02", "Which test should I use?", "Compare the approaches. Guide in preparation.", "#guide-02", "soon"],
      ["03", "What might mine look like?", "Three fictional examples, linear and radar.", "#examples", null],
    ];
    if (!preview) { const g1 = byId["GUIDE-01"], g2 = byId["GUIDE-02"]; if (published(g1)) { rows[0][3] = g1.route; rows[0][2] = "The complete guide, from definition to your own profile."; } if (published(g2)) { rows[1][3] = g2.route; rows[1][2] = "Compare the approaches."; } else rows.splice(1, 1); }
    return `<ol class="hub-qs">${rows.map(([n, t, d, h, s]) => `<li><a href="${h}"><span class="hub-q-n" aria-hidden="true">${n}</span><span class="hub-q-b"><span class="hub-q-t">${t}</span><span class="hub-q-d">${d}</span></span><span class="hub-q-a" aria-hidden="true">→</span></a></li>`).join("")}</ol>`;
  };

  // ---------- featured foundational guide ----------
  const featured = () => {
    const g = byId["GUIDE-01"], ex = internal(g), toc = `<div class="hub-feat-toc"><p class="hub-feat-toc-h" id="feat-toc-h">${published(g) ? "What it covers" : "What it will cover"}</p><ol aria-labelledby="feat-toc-h">${g.outline.map((o) => `<li>${esc(o)}</li>`).join("")}</ol></div>`;
    const lead = `<p class="hub-feat-lead">One structured route from the first definition to your own profile, with a link onward to every other guide.</p>`;
    const act = published(g)
      ? `<p class="hub-feat-now"><a class="btn btn-primary" href="${g.route}">Read the complete guide</a></p>`
      : `<p class="hub-feat-state">${chip(g)} <span>Guide ${num(g)} of ${GUIDES.length}. Not yet published.</span></p>
<p class="hub-feat-now">Available now: <a href="${ex.route}">${esc(EXISTING[ex.route])}</a>, the short explainer.${preview ? ` <a href="/guides/preview-article/">See the article template</a> (preview only).` : ""}</p>`;
    return `<div class="hub-feat-grid"><div class="hub-feat-copy"><p class="ed-label">Start here</p><h2 id="feat-h">${esc(g.title)}</h2>
${lead}
${act}</div>
${toc}</div>`;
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
  const list = (cat) => `<ol class="hub-gl">${GUIDES.filter((g) => g.category === cat && (preview || published(g))).map((g) => {
    const ex = internal(g);
    return `<li id="guide-${num(g)}"><span class="hub-g-n" aria-hidden="true">${num(g)}</span><div class="hub-g-b"><h3 class="hub-g-t">${published(g) ? `<a href="${g.route}">${esc(g.title)}</a>` : esc(g.title)}</h3><p class="hub-g-i">${esc(g.primaryIntent)}</p><p class="hub-g-s">${chip(g)}${ex && !published(g) ? ` <span class="hub-g-now">Meanwhile: <a href="${ex.route}">${esc(EXISTING[ex.route])}</a></span>` : ""}</p></div></li>`;
  }).join("")}</ol>`;
  const catHead = (cat) => `<div class="hub-cat-head"><p class="ed-label">${CAT[cat].label}</p><p class="hub-cat-lead">${esc(CAT[cat].lead)}</p></div>`;

  // ---------- resource previews. No download control exists until a resource has a real file. ----------
  const resourceCard = (r) => {
    const fileOk = r.file && fs.existsSync(`${SRC}/downloads/${r.file}`);
    if (r.file && !fileOk) warn(`resource ${r.id}: file ${r.file} does not exist`);
    const rel = (r.relatedGuides || []).map((id) => byId[id]).filter(Boolean);
    return `<li class="hub-res"><div class="hub-res-page" aria-hidden="true"><span class="hub-res-bar"></span><span class="hub-res-t">${esc(r.title)}</span><span class="hub-res-l"></span><span class="hub-res-l"></span><span class="hub-res-l s"></span><span class="hub-res-box"><i></i><i></i><i></i></span></div>
<h3 class="hub-res-h">${esc(r.title)}</h3><p class="hub-res-d">${esc(r.description)}</p><p class="hub-res-m">${r.format}, about ${r.pages} pages. ${fileOk ? `<a href="/downloads/${r.file}" download>Download</a>` : "<span class=\"hub-chip hub-chip--soon\">In preparation</span>"}</p>${r.availableNow ? `<p class="hub-res-m">${esc(r.availableNow.label)}: <a href="${r.availableNow.route}">open it</a>.</p>` : ""}</li>`;
  };
  const resources = () => `<ul class="hub-shelf">${RES.map(resourceCard).join("")}</ul>`;

  // ---------- article shell ----------
  const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  function shell(meta, body, refsHtml) {
    const g = meta.guideId && byId[meta.guideId], cat = CAT[meta.category || (g && g.category)] || CAT.foundations;
    const text = body.replace(/<[^>]+>/g, " "), words = text.split(/\s+/).filter(Boolean).length, mins = Math.max(1, Math.round(words / 220));
    const toc = []; body = body.replace(/<h2>([\s\S]*?)<\/h2>/g, (_, t) => { const id = slugify(t.replace(/<[^>]+>/g, "")); toc.push([id, t]); return `<h2 id="${id}">${t}</h2>`; });
    const url = SITE + meta.path, cite = `Mulfinger, S. (${(meta.published || "2026").slice(0, 4)}). ${meta.headline || meta.title}. My Spiky Profile. ${url}`;
    // Stage 23.1: progressive publication. In a production build a link to a guide that is not published becomes plain text and the guide
    // is left out of related guides. The preview keeps the complete editorial linking plan. Links appear on their own once the target is published.
    if (!preview) body = body.replace(/<a href="(\/guides\/[a-z0-9-]+\/)(?:#[^"]*)?"[^>]*>([\s\S]*?)<\/a>/g, (m, h, t) => { const tg = GUIDES.find((x) => x.route === h); return tg && !published(tg) ? t : m; });
    const rel = (meta.related || []).map((id) => byId[id]).filter(Boolean).filter((r) => preview || published(r)), rs = (meta.resources || []).map((id) => resById[id]).filter(Boolean);
    const pub = meta.published ? `Published <time datetime="${meta.published}">${meta.published}</time>` : "Not published", rev = meta.reviewed ? `Reviewed <time datetime="${meta.reviewed}">${meta.reviewed}</time>` : "Not yet reviewed";
    return `<article class="g-article" aria-labelledby="g-h">
<header class="g-head"><div class="wrap g-head-in"><p class="ed-label">${cat.label}</p><h1 id="g-h">${esc(meta.headline || meta.title)}</h1><p class="g-sub">${esc(meta.subtitle || "")}</p>
<p class="g-by"><span>By <a href="/about/">Dr. Sven Mulfinger</a></span><span>${pub}</span><span>${rev}</span><span>${mins} min read</span></p>${meta.heroFigure ? `<div class="g-hero">${meta.heroFigure}</div>` : ""}</div></header>
<div class="wrap g-layout"><nav class="g-toc" aria-labelledby="g-toc-h"><h2 id="g-toc-h" class="g-toc-h">In this guide</h2><ol>${toc.map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join("")}<li><a href="#references">References</a></li></ol></nav>
<div class="g-body prose">${body}</div></div>
<div class="wrap g-after">
<section class="g-refs" id="references" aria-labelledby="refs-h"><h2 id="refs-h">References</h2>${refsHtml}<p class="small">${esc(meta.evidenceNote || "Published research, the author's professional observations and the author's own conceptual framework are labelled separately in the text.")}</p></section>
${rel.length ? `<section class="g-rel" aria-labelledby="rel-h"><h2 id="rel-h">Related guides</h2><ul>${rel.map((r) => `<li>${published(r) ? `<a href="${r.route}">${esc(r.title)}</a>` : esc(r.title)} ${chip(r)}</li>`).join("")}</ul></section>` : ""}
${rs.length ? `<section class="g-res" aria-labelledby="gres-h"><h2 id="gres-h">Free resources to keep</h2><ul class="hub-shelf hub-shelf--s">${rs.map(resourceCard).join("")}</ul></section>` : ""}
<section class="g-cite" aria-labelledby="cite-h"><h2 id="cite-h">Cite and share</h2><p class="cite-text">${esc(cite)}</p><button type="button" class="cite-copy" hidden>Copy citation</button>
${shareBlock({ url, title: meta.headline || meta.title, text: `${meta.headline || meta.title}. A guide from My Spiky Profile:`, pin: `${SITE}${meta.pinImage || "/assets/img/og-image.png"}` })}</section>
<section class="g-cta" aria-labelledby="gcta-h"><h2 id="gcta-h">Curious about your own pattern?</h2><p>A Spiky Profile is a personal self-reflection, free and without an email address. It is not a clinical assessment.</p><p><a class="btn btn-primary btn-lg" href="/discover/">Discover my Spiky Profile</a></p></section>
</div></article>`;
  }

  // Stage 23.1: the public landing page shows only what exists. Sections with no published guide and the resource shelf (no files exist yet) are removed. Previews keep everything.
  const landing = (html) => {
    if (preview) return html;
    const anyIn = (c) => GUIDES.some((g) => g.category === c && published(g));
    const drop = (h, id) => h.replace(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>\\s*`), "");
    for (const [c, id] of [["foundations", "foundations"], ["neurodivergence", "neurodivergence"], ["everyday", "everyday-life"]]) if (!anyIn(c)) html = drop(html, id);
    if (!RES.some((r) => r.file && fs.existsSync(`${SRC}/downloads/${r.file}`))) html = drop(html, "resources");
    return html;
  };
  const navOk = (k) => preview || (k === "resources" ? RES.some((r) => r.file && fs.existsSync(`${SRC}/downloads/${r.file}`)) : ({ foundations: "foundations", neurodivergence: "neurodivergence", everyday: "everyday" }[k] ? GUIDES.some((g) => g.category === k && published(g)) : true));
  return { GUIDES, RES, STATUSES, byId, hubOn, published, shell, landing, navOk, macro: { graph, questions, featured, examples, facets, list, catHead, resources } };
}
