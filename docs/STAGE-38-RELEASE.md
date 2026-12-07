# Stage 38: Stage 36 closure and Guide 09 (2026-12-07)

## Acceptance
| Item | Result |
|---|---|
| Six pages, worksheets and illustrations live on production | Checked in Chrome on production before this release; Stage 37 files are not yet on main |
| M1 | Applied |
| Kirby 2026 | Original supplied; first sentence supported; second sentence omitted |
| Approval label | editorially accepted; references checked |
| Indexing released | hub, essential, scientific, comparison, examples |
| Indexing held | Guide 04 (open author items), Guide 09 (awaits final text approval) |
| Crawler and AI training permissions | Unchanged |
| Guide 09 | Complete, noindex, self canonical, no JSON-LD while noindex, outside sitemap |
| Tests | npm test passes |

## Evidence gate for Guide 09
Each entry in src/content/hub/source-register.json records full citation, findings, claims supported, limitations, access status and verified date (2026-12-07). Checks were at abstract or publisher page level. Diamond 2013, Ryan and Deci 2000 (American Psychologist 55(1), general claim only), Steel 2007, Sirois and Pychyl 2013, Shenhav 2017, Doyle 2020 and NICE NG87 are cited only for wording they support. Kirby 2025 is used for one commentary claim, from the supplied printout. Alternative-explanation claims (stress, sleep, task design) are qualified.

## Limits
- External provider and reference links: nine loaded, the rest unreachable from the build environment and unchecked.
- Fillable PDFs tested with pypdf and poppler only, not Acrobat, Preview or a screen reader.
- Browser testing in Chromium only. Gemini reports and the book were not available.
- Rich Results Test, Schema.org validator, PageSpeed, Search Console, Bing and IndexNow not run: they need the deployed site and owner access.

## Decisions for the owner
1. Approve Guide 09 final text, then run tools/release-indexing.mjs for it.
2. Approve Guide 04 separately (open items in guides.json blockers).
3. Visual check of the worksheet PDFs.
