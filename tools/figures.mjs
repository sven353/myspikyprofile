// Figure registry (Stage 2 foundation for the Stage 4 image sitemap, ImageObject metadata and citation block).
// key: internal name used by {{figure:key}} and the download files my-spiky-profile-<key>.svg/png (kept for existing links).
// slug: descriptive filename, published as a second copy at /downloads/<slug>.svg|png and used by the page links.
// id: stable anchor on the host page. page: canonical host page. Alt text and caption live with the figure markup.
export const FIGURES = [
  { key: "spiky", id: "fig-even-vs-spiky", slug: "spiky-profile-even-vs-uneven-cognitive-ease", title: "Every mind has its own shape", page: "/what-is-a-spiky-profile/", social: "what-is-a-spiky-profile" },
  { key: "same-average", id: "fig-same-average-different-patterns", slug: "spiky-profile-same-average-different-patterns", title: "Same average. Different patterns.", page: "/what-is-a-spiky-profile/", social: "research" },
  { key: "conditions", id: "fig-operating-conditions", slug: "spiky-profile-operating-conditions-natural-supported-overloaded", title: "Same mind, different conditions", page: "/what-is-a-spiky-profile/", social: "operating-conditions" },
  { key: "conditions-natural", id: "fig-operating-conditions-natural", slug: "spiky-profile-operating-conditions-natural", title: "Same mind, different conditions: Natural", page: "/what-is-a-spiky-profile/", state: "natural" },
  { key: "conditions-supported", id: "fig-operating-conditions-supported", slug: "spiky-profile-operating-conditions-supported", title: "Same mind, different conditions: Supported", page: "/what-is-a-spiky-profile/", state: "supported" },
  { key: "conditions-overloaded", id: "fig-operating-conditions-overloaded", slug: "spiky-profile-operating-conditions-overloaded", title: "Same mind, different conditions: Overloaded", page: "/what-is-a-spiky-profile/", state: "overloaded" },
  { key: "effort", id: "fig-same-result-different-cost", slug: "same-result-different-cognitive-effort", title: "Same result. Different cost.", page: "/what-is-a-spiky-profile/" },
  { key: "matrix", id: "fig-ease-energy-matrix", slug: "cognitive-ease-energy-matrix", title: "Ease and energy are different", page: "/what-is-a-spiky-profile/" },
  { key: "venn", id: "fig-both-can-be-true", slug: "overlapping-cognitive-experiences", title: "Both can be true", page: "/what-is-a-spiky-profile/" },
  { key: "dimensions", id: "fig-three-dimensions", slug: "spiky-profile-cognitive-dimensions", title: "One mind. Different dimensions", page: "/what-is-a-spiky-profile/" },
  { key: "relationships", id: "fig-self-awareness-relationships", slug: "cognitive-experiences-and-operating-conditions", title: "Understanding yourself changes the conversation", page: "/what-is-a-spiky-profile/" },
  { key: "journey", id: "fig-discovery-journey", slug: "personal-discovery-journey", title: "From recognition to application", page: "/for-coaches/" },
  { key: "hidden", id: "fig-hidden-effort", slug: "spiky-profile-hidden-cognitive-effort", title: "Effort is not always visible", page: "/what-is-a-spiky-profile/", social: "hidden-effort" },
  { key: "adhd", id: "fig-activation-engagement", slug: "adhd-task-context-perceived-ease", title: "Why can starting be harder than doing? A fictional ADHD task-context example", page: "/understand-your-mind/adhd/" },
  { key: "autism", id: "fig-same-task-two-environments", slug: "autism-environment-perceived-ease", title: "The task stays the same, the demands change: a fictional environment example", page: "/understand-your-mind/autism/" },
  { key: "dyslexia", id: "fig-same-information-three-formats", slug: "dyslexia-information-format-example", title: "The same instruction in three formats: a fictional dyslexia example", page: "/understand-your-mind/dyslexia/" },
  { key: "gifted", id: "fig-uneven-profile", slug: "giftedness-uneven-perceived-ease", title: "Advanced understanding does not make everything easy: a fictional uneven perceived-ease example", page: "/understand-your-mind/giftedness/" },
  { key: "overlap", id: "fig-overlapping-perspectives", slug: "overlapping-perspectives", title: "Overlapping perspectives", page: "/understand-your-mind/" },
  { key: "relmap", id: "fig-how-the-names-relate", slug: "neurodisruptors-nlos-my-spiky-profile", title: "How the names relate", page: "/about/" },
  { key: "template-blank", id: "fig-template-blank-worksheet", slug: "spiky-profile-template-blank-worksheet", title: "Spiky Profile reflection worksheet", page: "/spiky-profile-template/" },
  { key: "template-example", id: "fig-template-fictional-example", slug: "spiky-profile-template-fictional-example", title: "Reflection worksheet, fictional example", page: "/spiky-profile-template/" },
];
export const bySlug = Object.fromEntries(FIGURES.map((f) => [f.key, f]));
