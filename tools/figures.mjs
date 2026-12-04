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
  { key: "overlap", id: "fig-overlapping-perspectives", slug: "overlapping-perspectives", title: "Overlapping perspectives", page: "/understand-your-mind/" },
  { key: "relmap", id: "fig-how-the-names-relate", slug: "neurodisruptors-nlos-my-spiky-profile", title: "How the names relate", page: "/about/" },
  { key: "template-blank", id: "fig-template-blank-worksheet", slug: "spiky-profile-template-blank-worksheet", title: "Free printable Spiky Profile template", page: "/spiky-profile-template/", portrait: true },
  { key: "template-example", id: "fig-template-fictional-example", slug: "spiky-profile-template-fictional-example", title: "Reflection worksheet, fictional example", page: "/spiky-profile-template/" },
];
// Stage 9: the six signature graphics are published as crawlable images (gallery) with a portrait copy for social distribution.
export const GALLERY = ["radar", "same-average", "adhd", "autism", "effort", "template-blank"];
export const ALT = {
  "radar-chart": "Radar chart illustrating a Spiky Profile, showing differences in perceived cognitive ease across several cognitive activities.",
  "radar-comparison": "Radar chart illustrating a Spiky Profile with a fictional, relatively even profile as a grey dashed outline, showing differences in perceived cognitive ease across several cognitive activities.",
  radar: "Circular radar chart of an invented Spiky Profile across eight everyday activities, with some spokes reaching far out and others close to the centre, and a grey dashed outline for a more even profile",
  "same-average": "Line graph of two fictional sets of eight ratings with the same average of 4.0: one even pattern close to the middle and one spiky pattern that swings between 1 and 7",
  adhd: "Line graph of invented perceived ease across ideas, planning, starting, attention, switching and finishing for one fictional person, comparing an engaging project with a routine task",
  autism: "Line graph of invented perceived ease for one fictional person writing the same report in a quiet, predictable environment and in a busy, changing one",
  effort: "Two fictional people complete the same task with equal results but report different levels of effort, shown as equal outcome bars and unequal effort bars",
  "template-blank": "Blank printable Spiky Profile reflection worksheet with eight activities, a seven-point scale and a mark for energy",
};
export const bySlug = Object.fromEntries(FIGURES.map((f) => [f.key, f]));
