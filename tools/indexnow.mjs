// Manual IndexNow tool. Not used by Netlify (the build plugin in plugins/indexnow does the automatic work).
//   node tools/indexnow.mjs                         list the URLs that would be submitted (run the build first)
//   node tools/indexnow.mjs --submit-all            submit every canonical URL now, after checking that the key file is live
//   node tools/indexnow.mjs --submit-all --dry-run  show what would be sent, send nothing
// Use --submit-all when the automatic submission was skipped, for example because the domain was not connected yet.
import path from "node:path"; import { fileURLToPath } from "node:url"; import { createRequire } from "node:module";
const lib = createRequire(import.meta.url)("../plugins/indexnow/lib.js");
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), PUBLISH = ROOT + "/public";
const args = new Set(process.argv.slice(2));
const unknown = [...args].filter((a) => !["--submit-all", "--dry-run"].includes(a));
if (unknown.length) { console.error("Unknown option: " + unknown.join(" ")); process.exit(2); }

const cfg = lib.loadConfig(ROOT);
let built;
try { built = lib.readBuilt(PUBLISH, cfg); } catch (e) { console.error("Cannot read public/sitemap.xml. Run: node tools/build.mjs"); process.exit(2); }
console.log(`${built.pages.length} canonical indexable URLs:`); built.pages.forEach((p) => console.log("  " + p.url));
built.excluded.forEach((x) => console.log(`Excluded ${x.url}: ${x.reason}`));
if (!args.has("--submit-all")) process.exit(0);

const plan = { mode: "forced", candidates: built.pages.map((p) => ({ url: p.url, kind: "all", builtHash: p.hash, baselineHash: null })), deleted: [] };
const c = await lib.confirmLive(cfg, plan, { maxPolls: 1 });
c.dropped.forEach((d) => console.warn(`Not submitted: ${d.url} (${d.reason})`));
if (!c.keyOk) { console.error(`The key file is not live at ${cfg.keyLocation}. Deploy first, then run this again.`); process.exit(1); }
if (!c.submit.length) { console.error("None of the URLs is live yet."); process.exit(1); }
const results = await lib.submit(cfg, c.submit, { dryRun: args.has("--dry-run") });
process.exit(results.every((r) => r.ok) ? 0 : 1);
