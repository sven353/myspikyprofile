import { SPECS, hasCsv, citeText } from "./figure-specs.mjs";
import { GF, RADAR, ALL_KEYS, spec as gspec, altFor } from "./guide-figures.mjs";
// Figure registry (Stage 2 foundation for the Stage 4 image sitemap, ImageObject metadata and citation block).
// key: internal name used by {{figure:key}} and the download files my-spiky-profile-<key>.svg/png (kept for existing links).
// slug: descriptive filename, published as a second copy at /downloads/<slug>.svg|png and used by the page links.
// id: stable anchor on the host page. page: canonical host page. Alt text and caption live with the figure markup.
export const FIGURES = [
  { key: "spiky", id: "fig-even-vs-spiky", slug: "spiky-profile-even-vs-uneven-cognitive-ease", title: "Every mind has its own shape", page: "/what-is-a-spiky-profile/", social: "what-is-a-spiky-profile" },
  { key: "same-average", id: "fig-same-average-different-patterns", slug: "spiky-profile-same-average-different-patterns", title: "Same average. Different patterns.", page: "/what-is-a-spiky-profile/", social: "research", portrait: true },
  { key: "radar-chart", id: "fig-even-vs-spiky", slug: "spiky-profile-radar-chart", title: "The Shape of a Mind: radar view of a Spiky Profile", page: "/what-is-a-spiky-profile/" },
  { key: "radar-comparison", id: "fig-even-vs-spiky", slug: "spiky-profile-radar-comparison", title: "The Shape of a Mind: radar view with a relatively even profile", page: "/what-is-a-spiky-profile/" },
  { key: "radar", id: "fig-circular-radar-chart", slug: "spiky-profile-circular-radar-chart", title: "Circular Spiky Profile radar chart", page: "/what-is-a-spiky-profile/", portrait: true },
  { key: "conditions", id: "fig-operating-conditions", slug: "spiky-profile-operating-conditions-natural-supported-overloaded", title: "Same mind, different conditions", page: "/what-is-a-spiky-profile/", social: "operating-conditions" },
  { key: "conditions-natural", id: "fig-operating-conditions-natural", slug: "spiky-profile-operating-conditions-natural", title: "Same mind, different conditions: Natural", page: "/what-is-a-spiky-profile/", state: "natural" },
  { key: "conditions-supported", id: "fig-operating-conditions-supported", slug: "spiky-profile-operating-conditions-supported", title: "Same mind, different conditions: Supported", page: "/what-is-a-spiky-profile/", state: "supported" },
  { key: "conditions-overloaded", id: "fig-operating-conditions-overloaded", slug: "spiky-profile-operating-conditions-overloaded", title: "Same mind, different conditions: Overloaded", page: "/what-is-a-spiky-profile/", state: "overloaded" },
  { key: "effort", id: "fig-same-result-different-cost", slug: "same-result-different-cognitive-effort", title: "Same result. Different cost.", page: "/what-is-a-spiky-profile/", portrait: true },
  { key: "matrix", id: "fig-ease-energy-matrix", slug: "cognitive-ease-energy-matrix", title: "Ease and energy are different", page: "/what-is-a-spiky-profile/" },
  { key: "venn", id: "fig-both-can-be-true", slug: "overlapping-cognitive-experiences", title: "Both can be true", page: "/what-is-a-spiky-profile/" },
  { key: "dimensions", id: "fig-three-dimensions", slug: "spiky-profile-cognitive-dimensions", title: "One mind. Different dimensions", page: "/what-is-a-spiky-profile/" },
  { key: "relationships", id: "fig-self-awareness-relationships", slug: "cognitive-experiences-and-operating-conditions", title: "Understanding yourself changes the conversation", page: "/what-is-a-spiky-profile/" },
  { key: "journey", id: "fig-discovery-journey", slug: "personal-discovery-journey", title: "From recognition to application", page: "/for-coaches/" },
  { key: "hidden", id: "fig-hidden-effort", slug: "spiky-profile-hidden-cognitive-effort", title: "Effort is not always visible", page: "/what-is-a-spiky-profile/", social: "hidden-effort" },
  { key: "adhd", id: "fig-activation-engagement", slug: "adhd-task-context-perceived-ease", title: "Knowing what to do is not the same as getting started", page: "/understand-your-mind/adhd/", portrait: true },
  { key: "autism", id: "fig-same-task-two-environments", slug: "autism-environment-perceived-ease", title: "Same task, different environment", page: "/understand-your-mind/autism/", portrait: true },
  { key: "dyslexia", id: "fig-same-information-three-formats", slug: "dyslexia-information-format-example", title: "The same instruction in three formats: a fictional dyslexia example", page: "/understand-your-mind/dyslexia/" },
  { key: "gifted", id: "fig-uneven-profile", slug: "giftedness-uneven-perceived-ease", title: "Advanced understanding does not make everything easy: a fictional uneven perceived-ease example", page: "/understand-your-mind/giftedness/" },
  { key: "profile-adhd", id: "fig-profile-adhd", slug: "adhd-fictional-profile-engaging-project-routine-task", title: "Knowing what to do is not the same as getting started: a fictional profile in two contexts", page: "/understand-your-mind/adhd/" },
  { key: "profile-adhd-radar", id: "fig-profile-adhd", slug: "adhd-fictional-profile-radar-view", title: "Radar view of the fictional ADHD context example", page: "/understand-your-mind/adhd/" },
  { key: "profile-autism", id: "fig-profile-autism", slug: "autism-fictional-profile-quiet-busy-environment", title: "Same task, different environment: a fictional profile in two environments", page: "/understand-your-mind/autism/" },
  { key: "profile-autism-radar", id: "fig-profile-autism", slug: "autism-fictional-profile-radar-view", title: "Radar view of the fictional autism environment example", page: "/understand-your-mind/autism/" },
  { key: "profile-dyslexia", id: "fig-profile-dyslexia", slug: "dyslexia-fictional-profile-written-accessible-format", title: "Change the format, not the person: a fictional profile in two formats", page: "/understand-your-mind/dyslexia/" },
  { key: "profile-dyslexia-radar", id: "fig-profile-dyslexia", slug: "dyslexia-fictional-profile-radar-view", title: "Radar view of the fictional dyslexia format example", page: "/understand-your-mind/dyslexia/" },
  { key: "profile-gifted", id: "fig-profile-gifted", slug: "giftedness-fictional-profile-complex-routine-demands", title: "Advanced ability is not uniform ease: a fictional profile in two situations", page: "/understand-your-mind/giftedness/" },
  { key: "profile-gifted-radar", id: "fig-profile-gifted", slug: "giftedness-fictional-profile-radar-view", title: "Radar view of the fictional giftedness example", page: "/understand-your-mind/giftedness/" },
  { key: "overlap", id: "fig-overlapping-perspectives", slug: "overlapping-perspectives", title: "Overlapping perspectives", page: "/understand-your-mind/" },
  { key: "relmap", id: "fig-how-the-names-relate", slug: "neurodisruptors-nlos-my-spiky-profile", title: "How the names relate", page: "/about/" },
  { key: "template-blank", id: "fig-template-blank-worksheet", slug: "spiky-profile-template-blank-worksheet", title: "Free printable Spiky Profile template", page: "/spiky-profile-template/", portrait: true },
  { key: "template-example", id: "fig-template-fictional-example", slug: "spiky-profile-template-fictional-example", title: "Reflection worksheet, fictional example", page: "/spiky-profile-template/" },
];
// Stage 9: the six signature graphics are published as crawlable images (gallery) with a portrait copy for social distribution.
export const GALLERY = ["radar", "same-average", "adhd", "autism", "effort", "template-blank"];
// Stage 16B: the Visual Library on /what-is-a-spiky-profile/ shows the six gallery resources plus two existing figures (hidden effort, energy matrix). The first two are featured.
export const LIBRARY = ["radar", "hidden", "matrix", "same-average", "effort", "adhd", "autism", "template-blank"];
export const ALT = {
  hidden: "Illustration of two people with the same visible result, where the effort behind the result is shown as mostly hidden for the second person.",
  matrix: "Two by two matrix of invented examples: demanding or easy on one axis, draining or energising on the other, with one everyday activity in each quadrant.",
  "radar-chart": "Radar chart illustrating a Spiky Profile, showing differences in perceived cognitive ease across several cognitive activities.",
  "radar-comparison": "Radar chart illustrating a Spiky Profile with a fictional, relatively even profile as a grey dashed outline, showing differences in perceived cognitive ease across several cognitive activities.",
  radar: "Circular radar chart of an invented Spiky Profile across eight everyday activities, with some spokes reaching far out and others close to the centre, and a grey dashed outline for a more even profile",
  "same-average": "Line graph of two fictional sets of eight ratings with the same average of 4.0: one even pattern close to the middle and one spiky pattern that swings between 1 and 7",
  adhd: "Line graph of invented perceived ease across ideas, planning, starting, attention, switching and finishing for one fictional person, comparing an engaging project with a routine task",
  autism: "Line graph of invented perceived ease for one fictional person writing the same report in a quiet, predictable environment and in a busy, changing one",
  "profile-adhd": "Line graph of invented perceived ease across six activities for Alex, a fictional person, comparing an engaging project with a routine task",
  "profile-adhd-radar": "Radar chart of the same invented ratings for Alex across six activities, comparing an engaging project with a routine task",
  "profile-autism": "Line graph of invented perceived ease across six activities for Sam, a fictional person, comparing a quiet, predictable environment with a busy, changing one",
  "profile-autism-radar": "Radar chart of the same invented ratings for Sam across six activities, comparing a quiet, predictable environment with a busy, changing one",
  "profile-dyslexia": "Line graph of invented perceived ease across six activities for Jordan, a fictional person, comparing written information with an accessible format",
  "profile-dyslexia-radar": "Radar chart of the same invented ratings for Jordan across six activities, comparing written information with an accessible format",
  "profile-gifted": "Line graph of invented perceived ease across six activities for Taylor, a fictional person, comparing a complex challenge with routine demands",
  "profile-gifted-radar": "Radar chart of the same invented ratings for Taylor across six activities, comparing a complex challenge with routine demands",
  effort: "Two fictional people complete the same task with equal results but report different levels of effort, shown as equal outcome bars and unequal effort bars",
  "template-blank": "Blank printable Spiky Profile reflection worksheet with eight activities, a seven-point scale and a mark for energy",
};
// Stage 26: Knowledge Hub figures. Defined once in tools/figure-specs.mjs (data, wording, alt text), registered here so the downloads, ImageObject and image sitemap machinery picks them up.
for (const [key, h] of Object.entries(SPECS)) { FIGURES.push({ key, id: h.id, slug: h.slug, title: h.title, page: h.source, pages: h.pages, hub: true, csv: hasCsv(key), cite: citeText(key) }); ALT[key] = h.alt; }
// Stage 34: GUIDE-03 and GUIDE-04 figures. Data, captions and alt text live in tools/guide-figures.mjs.
for (const key of ALL_KEYS) { const g = gspec(key); FIGURES.push({ key, id: g.id, slug: g.slug, title: g.title, page: g.page, csv: true, guideFig: true }); ALT[key] = altFor(key); }
export const bySlug = Object.fromEntries(FIGURES.map((f) => [f.key, f]));
