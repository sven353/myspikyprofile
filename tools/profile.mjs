// Stage 15: one reusable educational profile component, four fictional individuals.
// Data contract (add a profile by adding one entry; nothing else in the renderers is page specific):
//   key        string          registry prefix, used for figure keys "profile-<key>" and "profile-<key>-radar"
//   person     string          invented first name used in captions
//   heading    string          visible heading; kicker is the small line above it
//   scenarios  [{label}, {label}]   A is drawn orange, B grey when compared; a single scenario is always drawn in orange
//   activities string[6..8]    labels in a fixed order, identical in the linear and radar views
//   a, b       number[]        invented values from 1 (feels more demanding) to 7 (feels easier), one per activity
//   insight    string          one-sentence key insight shown with the Compare state
// All values are fictional design examples. They are not derived from research findings and nothing is calculated from them.
import { C, exportSimple } from "./graphics.mjs";
import { radarSvg } from "./radar.mjs";

export const QUAL = "Fictional example with invented values. Not measured ability, a diagnostic profile or a prediction of individual experience.";
export const ORDER = "The two charts show the same values; the radar shape depends partly on dimension order.";
export const SCALE_NOTE = "1 = feels more demanding; 7 = feels easier.";

export const PROFILES = {
  adhd: { key: "adhd", person: "Alex", kicker: "One fictional person. Different experiences.", heading: "Knowing what to do is not the same as getting started.",
    scenarios: [{ label: "Engaging project" }, { label: "Routine task" }],
    activities: ["Connecting ideas", "Getting started", "Sustaining attention", "Tracking time", "Solving problems", "Finishing tasks"],
    a: [6, 5, 7, 3, 6, 5], b: [5, 2, 3, 2, 5, 1],
    insight: "Interest and task context can change how demanding an activity feels." },
  autism: { key: "autism", person: "Sam", kicker: "One fictional person. Different experiences.", heading: "Same task. Different environment.",
    scenarios: [{ label: "Quiet and predictable" }, { label: "Busy and changing" }],
    activities: ["Understanding instructions", "Managing noise", "Detailed focus", "Handling interruptions", "Recognising patterns", "Switching tasks"],
    a: [6, 5, 7, 4, 6, 4], b: [5, 1, 5, 2, 6, 2],
    insight: "Environmental demands can change perceived ease without changing underlying ability." },
  dyslexia: { key: "dyslexia", person: "Jordan", kicker: "One fictional person. Different experiences.", heading: "Change the format, not the person.",
    scenarios: [{ label: "Written information" }, { label: "Accessible format" }],
    activities: ["Understanding ideas", "Reading instructions", "Explaining concepts", "Organising information", "Checking written details", "Solving problems"],
    a: [6, 2, 6, 3, 2, 5], b: [6, 5, 6, 5, 4, 5],
    insight: "The format in which information is presented may influence the effort it takes to process." },
  gifted: { key: "gifted", person: "Taylor", kicker: "One fictional person. Different experiences.", heading: "Advanced ability is not uniform ease.",
    scenarios: [{ label: "Complex challenge" }, { label: "Routine demands" }],
    activities: ["Abstract reasoning", "Starting tasks", "Learning new concepts", "Organising paperwork", "Making connections", "Sustaining routine work"],
    a: [7, 5, 7, 3, 6, 4], b: [6, 2, 5, 2, 6, 2],
    insight: "Advanced ability in one area does not imply equal ease across everyday activities." },
};

const THEMES = {
  dark: { ink: "#FFFFFF", muted: C.onInk, rule: "rgba(255,255,255,.22)", profile: C.bright, comparison: C.greyLight, comparisonSoft: "rgba(255,255,255,.4)", bg: C.ink },
  light: { ink: C.ink, muted: C.muted, rule: C.rule, profile: C.orange, comparison: C.grey, comparisonSoft: C.greyLight, bg: C.paper },
};
export const desc = (p) => `Perceived ease across ${p.activities.length} activities for ${p.person}, a fictional person, from 1, feels more demanding, to 7, feels easier. ${p.scenarios[0].label}: ${p.activities.map((l, i) => `${l} ${p.a[i]}`).join(", ")}. ${p.scenarios[1].label}: ${p.activities.map((l, i) => `${l} ${p.b[i]}`).join(", ")}. ${QUAL}`;

// state: "a" | "b" | "compare". The selected scenario is the orange profile; in Compare, B is the grey dashed outline.
export function profileRadar(p, state = "compare", { theme = "dark", compact = false } = {}) {
  const prof = state === "b" ? p.b : p.a, lbl = state === "b" ? p.scenarios[1].label : p.scenarios[0].label, cmp = state === "compare";
  return radarSvg({
    dimensions: p.activities, scale: { min: 1, max: 7, rings: [1, 4, 7], low: "feels more demanding", high: "feels easier" },
    series: [{ key: "a", label: lbl, values: prof, kind: "profile" }, { key: "b", label: p.scenarios[1].label, values: p.b, kind: "comparison" }],
    compare: cmp, compact, theme: THEMES[theme], className: "gfx-graph",
    text: { title: `${p.person}: radar view of perceived ease (${cmp ? "both scenarios" : lbl})`, desc: desc(p),
      profileLegend: lbl, comparisonLegend: p.scenarios[1].label, note: ["Invented values from 1 (feels more demanding)", "to 7 (feels easier). Not a measurement."] },
  });
}
export const exportRadar = (p) => exportSimple(() => profileRadar(p, "compare", { theme: "light" }), p.heading, `${p.person} is a fictional person. Orange: ${p.scenarios[0].label}. Grey dashed: ${p.scenarios[1].label}. ${SCALE_NOTE}`, `${QUAL} ${ORDER}`, 860);
