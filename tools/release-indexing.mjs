// Stage 35: prepares the single consolidated indexing release. It changes nothing unless run with --apply.
//   node tools/release-indexing.mjs --pages hub,essential,scientific,comparison,examples,create          (dry run, prints the plan)
//   node tools/release-indexing.mjs --pages ... --apply                                                      (writes the approvals)
// Pages: hub (site.config.json guides), essential, scientific (GUIDE-01 editions), comparison (GUIDE-02), examples (GUIDE-03), create (GUIDE-04).
// It sets approval.owner to true and indexing to "index" for the named pages only. It never touches robots.txt, llms.txt or crawler rules.
// Run it only after the owner has approved those pages in writing. The build then enforces the guard (see the Stage 32 guard in build.mjs and hub.mjs).
import fs from "node:fs";
const args = process.argv.slice(2), apply = args.includes("--apply"), i = args.indexOf("--pages");
const want = i >= 0 ? args[i + 1].split(",").map((s) => s.trim()).filter(Boolean) : [];
const MAP = { essential: ["GUIDE-01", "essential"], scientific: ["GUIDE-01", "scientific"], comparison: ["GUIDE-02"], examples: ["GUIDE-03"], create: ["GUIDE-04"] };
const bad = want.filter((w) => w !== "hub" && !MAP[w]);
if (!want.length || bad.length) { console.error("usage: release-indexing.mjs --pages hub,essential,scientific,comparison,examples,create [--apply]" + (bad.length ? `\nunknown: ${bad.join(", ")}` : "")); process.exit(1); }
const gp = "src/content/hub/guides.json", cp = "site.config.json";
const g = JSON.parse(fs.readFileSync(gp, "utf8")), cfg = JSON.parse(fs.readFileSync(cp, "utf8"));
const plan = [];
for (const w of want) {
  if (w === "hub") { cfg.guides.approval = { ...(cfg.guides.approval || {}), owner: true }; cfg.guides.indexing = "index"; plan.push("hub: site.config.json guides.approval.owner true, guides.indexing index"); continue; }
  const [id, ed] = MAP[w], guide = g.guides.find((x) => x.id === id), tgt = ed ? guide.editions.find((e) => e.key === ed) : guide;
  if (!tgt || tgt.status !== "published") { console.error(`${w}: not a published page, refusing`); process.exit(1); }
  tgt.approval = { ...(tgt.approval || {}), owner: true }; tgt.indexing = "index"; plan.push(`${w}: ${tgt.route} approval.owner true, indexing index`);
}
console.log((apply ? "Applying" : "Dry run, nothing written") + ":\n  " + plan.join("\n  "));
if (apply) { fs.writeFileSync(gp, JSON.stringify(g, null, 2) + "\n"); fs.writeFileSync(cp, JSON.stringify(cfg, null, 2) + "\n"); console.log("Written. Run node tools/build.mjs and npm test, then verify canonicals, robots meta, JSON-LD and sitemap before packaging."); }
