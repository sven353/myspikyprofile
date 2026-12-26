// Footer structure (26 Dec 2026): four columns as details open in the HTML, full-width legal block, no link lost.
import fs from "node:fs"; import assert from "node:assert/strict";
const P = new URL("../public/", import.meta.url).pathname; let pass = 0, fail = 0;
const T = (n, ok) => { if (ok) pass++; else { fail++; console.log("FAIL", n); } };
const home = fs.readFileSync(P + "index.html", "utf8"), foot = home.match(/<footer[\s\S]*<\/footer>/)[0];
const heads = [...foot.matchAll(/<summary class="f-h">([^<]*)<\/summary>/g)].map((m) => m[1]);
T("four footer columns", JSON.stringify(heads) === JSON.stringify(["Discover", "Learn", "Community", "About"]));
T("every column is open in the HTML", (foot.match(/<details class="f-col" open>/g) || []).length === 4);
T("no heading elements in the footer", !/<h[1-6]/.test(foot));
T("legal navigation has privacy, terms and accessibility", /aria-label="Legal"[\s\S]*href="\/privacy\/"[\s\S]*href="\/terms\/"[\s\S]*href="\/accessibility\/"/.test(foot));
T("disclaimer and copyright sit in one full-width block", /<div class="f-base"><p class="f-disclaimer">[\s\S]*<div class="f-row"><p class="f-legal">/.test(foot));
for (const h of ["/what-is-a-spiky-profile/", "/how-it-works/", "/faq/", "/spiky-profile-template/", "/visual-library/", "/understand-your-mind/", "/community/", "/community/roadmap/", "/about/", "/research/", "/for-coaches/", "/privacy/", "/terms/", "/accessibility/", "/guides/"]) T("footer keeps " + h, foot.includes(`href="${h}"`));
for (const u of ["neurodisruptors.com", "mulfinger.com", "kuma.partners"]) T("footer keeps " + u, foot.includes(u));
for (const f of ["faq/index.html", "privacy/index.html", "visual-library/index.html"]) T("same footer on " + f, /<footer[\s\S]*<\/footer>/.exec(fs.readFileSync(P + f, "utf8"))[0] === foot);
console.log(`footer tests: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
