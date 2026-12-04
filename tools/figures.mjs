// Figure registry (Stage 2 foundation for the Stage 4 image sitemap, ImageObject metadata and citation block).
// key: internal name used by {{figure:key}} and the download files my-spiky-profile-<key>.svg/png (kept for existing links).
// slug: descriptive filename, published as a second copy at /downloads/<slug>.svg|png and used by the page links.
// id: stable anchor on the host page. page: canonical host page. Alt text and caption live with the figure markup.
export const FIGURES = [
  { key: "spiky", id: "fig-even-vs-spiky", slug: "spiky-profile-even-vs-uneven-cognitive-ease", title: "Every mind has its own shape", page: "/" },
  { key: "conditions", id: "fig-operating-conditions", slug: "spiky-profile-operating-conditions-natural-supported-overloaded", title: "Same mind, different conditions", page: "/" },
  { key: "conditions-natural", id: "fig-operating-conditions-natural", slug: "spiky-profile-operating-conditions-natural", title: "Same mind, different conditions: Natural", page: "/", state: "natural" },
  { key: "conditions-supported", id: "fig-operating-conditions-supported", slug: "spiky-profile-operating-conditions-supported", title: "Same mind, different conditions: Supported", page: "/", state: "supported" },
  { key: "conditions-overloaded", id: "fig-operating-conditions-overloaded", slug: "spiky-profile-operating-conditions-overloaded", title: "Same mind, different conditions: Overloaded", page: "/", state: "overloaded" },
  { key: "effort", id: "fig-same-result-different-cost", slug: "same-result-different-cognitive-effort", title: "Same result. Different cost.", page: "/", alsoOn: ["/what-is-a-spiky-profile/"] },
  { key: "matrix", id: "fig-ease-energy-matrix", slug: "cognitive-ease-energy-matrix", title: "Ease and energy are different", page: "/what-is-a-spiky-profile/" },
  { key: "venn", id: "fig-both-can-be-true", slug: "overlapping-cognitive-experiences", title: "Both can be true", page: "/what-is-a-spiky-profile/" },
  { key: "dimensions", id: "fig-three-dimensions", slug: "spiky-profile-cognitive-dimensions", title: "One mind. Different dimensions", page: "/what-is-a-spiky-profile/" },
  { key: "relationships", id: "fig-self-awareness-relationships", slug: "cognitive-experiences-and-operating-conditions", title: "Understanding yourself changes the conversation", page: "/" },
  { key: "journey", id: "fig-discovery-journey", slug: "personal-discovery-journey", title: "From recognition to application", page: "/for-coaches/" },
  { key: "hidden", id: "fig-hidden-effort", slug: "hidden-effort-what-others-see", title: "Effort is not always visible", page: "/what-is-a-spiky-profile/", noDownload: true },
  { key: "adhd", id: "fig-activation-engagement", slug: "activation-and-engagement", title: "Getting started and staying engaged", page: "/understand-your-mind/adhd/", noDownload: true },
  { key: "autism", id: "fig-same-task-two-environments", slug: "same-task-two-environments", title: "The same task in two environments", page: "/understand-your-mind/autism/", noDownload: true },
  { key: "dyslexia", id: "fig-same-information-three-formats", slug: "same-information-three-formats", title: "Same information. Different formats", page: "/understand-your-mind/dyslexia/", noDownload: true },
  { key: "gifted", id: "fig-uneven-profile", slug: "advanced-ability-uneven-profile", title: "Advanced ability beside ordinary experiences", page: "/understand-your-mind/giftedness/", noDownload: true },
  { key: "overlap", id: "fig-overlapping-perspectives", slug: "overlapping-perspectives", title: "Overlapping perspectives", page: "/understand-your-mind/", noDownload: true },
  { key: "relmap", id: "fig-how-the-names-relate", slug: "neurodisruptors-nlos-my-spiky-profile", title: "How the names relate", page: "/about/", noDownload: true },
];
export const bySlug = Object.fromEntries(FIGURES.map((f) => [f.key, f]));
