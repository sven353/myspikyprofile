// Generates docs/knowledge-hub/EDITORIAL-INVENTORY.md and ROUTE-MAP.md from src/content/hub/*.json. Run: node tools/hub-docs.mjs
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), D = ROOT + "/docs/knowledge-hub";
const inv = JSON.parse(fs.readFileSync(ROOT + "/src/content/hub/guides.json", "utf8")), res = JSON.parse(fs.readFileSync(ROOT + "/src/content/hub/resources.json", "utf8"));
const R = res.resources || res; fs.mkdirSync(D, { recursive: true });
const cell = (s) => String(s ?? "").replace(/\|/g, "/").replace(/\n/g, " ");
let r = "# Route and keyword map\n\nGenerated from src/content/hub/guides.json. Do not edit by hand.\n\n| ID | Planned route | Category | Primary intent | Secondary intents | Existing overlap | Status |\n|---|---|---|---|---|---|---|\n";
for (const g of inv.guides) r += `| ${g.id} | ${g.route} | ${g.category} | ${cell(g.primaryIntent)} | ${cell((g.secondaryIntents || []).join("; "))} | ${cell((g.existingOverlap || []).map((o) => `${o.route} (${o.degree})`).join("; ") || "none")} | ${g.status} |\n`;
r += "\n## Overlap recommendations\n\n"; for (const g of inv.guides) r += `${g.id} ${g.title}: ${g.overlapRecommendation}\n\n`;
fs.writeFileSync(D + "/ROUTE-MAP.md", r);
let e = "# Editorial inventory\n\nGenerated from src/content/hub/guides.json and resources.json. Do not edit by hand.\n\n";
for (const g of inv.guides) {
  e += `## ${g.id} ${g.title}\n\nRoute ${g.route}. Category ${g.category}. Status ${g.status}.\n\nPrimary intent: ${g.primaryIntent}\n\nOutline:\n${(g.outline || []).map((x) => "- " + x).join("\n")}\n\nResearch requirements:\n${[].concat(g.researchRequirements || []).map((x) => "- " + x).join("\n")}\n\nProposed visuals:\n${[].concat(g.proposedVisuals || []).map((x) => "- " + x).join("\n")}\n\nRelated guides: ${(g.relatedGuides || []).join(", ") || "none"}. Resources: ${(g.resources || []).join(", ") || "none"}.\n\nAuthor input needed:\n${[].concat(g.authorInput || []).map((x) => "- " + x).join("\n")}\n\n`;
}
e += "## Resource library\n\n| ID | Title | Format | Status | File |\n|---|---|---|---|---|\n"; for (const x of R) e += `| ${x.id} | ${cell(x.title)} | ${cell(x.format || "PDF")} | ${x.status} | ${x.file || "none"} |\n`;
fs.writeFileSync(D + "/EDITORIAL-INVENTORY.md", e);

// Stage 23.1: the persistent source register, written from the JSON master. Only "verified" entries may be cited in a guide.
const SR = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "../src/content/hub/source-register.json"), "utf8"));
let sm = "# Source register\n\nGenerated from src/content/hub/source-register.json by node tools/hub-docs.mjs. Do not edit by hand. Only entries under Verified may be cited in a guide.\n\n## Verified\n\n";
for (const x of SR.sources) sm += `### ${x.key}\n\n${x.fullCitation}\n\nAuthors: ${x.authors}. Year: ${x.year}. Venue: ${x.venue}.\n\nLink: ${x.doiOrUrl}\n\nFindings: ${x.findings}\n\nClaims supported: ${x.claimsSupported}\n\nVerified: ${x.verified}. Status: ${x.status}.\n\n`;
sm += "## Not verified, not to be cited\n\n";
for (const x of SR.unverified) sm += `- ${x.key}: ${x.status}.${x.fullCitation ? " " + x.fullCitation + "." : ""}${x.note ? " " + x.note : ""}\n`;
fs.writeFileSync(D + "/SOURCE-REGISTER.md", sm);
console.log("wrote docs/knowledge-hub");
