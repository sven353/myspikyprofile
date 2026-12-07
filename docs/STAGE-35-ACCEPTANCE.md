# Stage 35: production verification and editorial acceptance

Prepared 2026-12-07 for Dr. Sven Mulfinger. No indexing permission was changed. robots.txt, llms.txt and every AI crawler or training permission are untouched.

## 1. Production verification

Result: Stage 34 is not on production yet.

- GitHub: main is still at 63ce6db (Stage 33 part 1), read with git ls-remote. No Stage 34 commit is visible.
- Netlify: the latest production deploy is 6b168dfaefe5 (published 2026-12-07 10:44 UTC, commit 63ce6db, state ready, no errors).
- Production in Chrome: the two guide URLs and both worksheet PDFs return the site's 404 page.

The likely cause is that the ZIP has not been committed yet, or the commit went to another branch. This release therefore contains Stage 34 and Stage 35 together, against the same baseline 63ce6db. Upload it once. Live URLs, checked after the upload:

- Guide 03: https://myspikyprofile.com/guides/spiky-profile-examples/
- Guide 04: https://myspikyprofile.com/guides/how-to-create-your-own-spiky-profile/
- Printable worksheet: https://myspikyprofile.com/downloads/spiky-profile-reflection-worksheet-printable.pdf
- Fillable worksheet: https://myspikyprofile.com/downloads/spiky-profile-reflection-worksheet-fillable.pdf
- Knowledge Hub: https://myspikyprofile.com/guides/

These links will return 404 until the upload is live. The 13 illustrations, downloads and internal links were verified on the local production build instead: 1,660 internal references across all 24 pages, none broken; every image has alt text and dimensions; every figure download (SVG, PNG, CSV) returns a file.

## 2. Author decisions applied

- Activities need not match the online tool. The guide already says the paper exercise is flexible and the results are not interchangeable. The open question is closed.
- Taylor and Alex values accepted. Consistency checked between the CSV, the on-page table, the figure and the narrative by the Stage 34 tests.
- Kirby 2025 and 2026: could not be verified. Search does not index either article and I do not operate LinkedIn. The paraphrases stay, attributed as expert commentary, and are listed as an outstanding item. Pasting the relevant paragraphs here would close it.
- Kirby 2021 is partly verified: a university blog quotes the sentence that the essential guide and the scientific review rely on.
- The medical-school anecdote is not used.

## 3. Usability changes in this release

- A prominent "Download the free worksheet (PDF)" button and a "Fillable version" button now sit directly under the short answer at the top of Guide 04.
- Radar: ring numbers 1, 4 and 7 now sit between axes 1 and 2 with a paper-coloured halo, clear of the axis numbers and markers. The PNG was re-rendered.
- Fillable worksheet: entering, saving and reopening was tested. 12 text fields were filled, saved and reopened with all 12 values intact; two plotting radio buttons were set and rendered as selected; qpdf reports no structural errors. Tested with pypdf, qpdf and poppler only, not in Acrobat or Preview.
- Digital graph limitation, now stated in the guide and printed on the fillable page: you select one point per activity, but the line is not drawn for you. Print page 2 to join the points by hand, or read the shape from the numbers.
- Figure tools: Download, Cite (Copy citation) and Share (LinkedIn, Copy link) tested in Chromium on both guides at 390 px. All worked and the clipboard held the expected text. No page errors.
- Mobile readability: the compact charts show labels above the tracks at 390 px and were checked again at the top of Guide 04.

## 4. Acceptance table

| Page and URL | Editorial status | Scientific verification | Outstanding issues | Indexation | Recommendation |
|---|---|---|---|---|---|
| Knowledge Hub, /guides/ | Ready | Not applicable (navigation page) | None material. Four hub pages and the two new guides are listed. | noindex, follow | Approve |
| Essential guide, /guides/complete-guide-to-spiky-profiles/ | Ready | 14 sources verified at abstract or official-page level; Kirby 2021 partly verified | O1 optional: relabel the reference list or cite the unnamed sources in the text | noindex, follow | Approve |
| Scientific evidence review, /guides/spiky-profile-scientific-evidence/ | Ready after M1 | As above | M1: replace the promise in "Version and review information" with facts (applied on your approval); same Kirby note | noindex, follow | Approve with change M1 |
| Tests and assessments comparison, /guides/spiky-profile-tests-compared/ | Ready | Free tools verified on provider pages; five paid entries rest on search extracts and advertised prices, labelled as such | O4 price drift; O5 optional right of reply to providers | noindex, follow | Approve |
| Examples, /guides/spiky-profile-examples/ | Ready for review | Schretlen 2003, Dang 2020, Shenhav 2017 verified at abstract level; Kirby 2025 and 2026 not verified | Kirby paraphrases K2 and K3; visual check by you | noindex, follow | Approve once K2 and K3 are confirmed, or with those two sentences removed |
| How to create, /guides/how-to-create-your-own-spiky-profile/ | Ready for review | Shiffman 2008 and Zell and Krizan 2014 verified at abstract level; NICE links checked; Kirby 2025 not verified | Kirby paraphrase K2; your visual check of both worksheet PDFs in a desktop reader | noindex, follow | Approve once K2 and the PDF check are done |

The earlier Stage 33 recommendations stand for the first four rows.

## 5. Gemini reconciliation

The two Gemini reviews and the Gemini dossier are not in this session. The master PDF and the brief only describe them. No recommendation can therefore be reported as implemented, rejected or modified. Missing verification: Gemini review of the essential guide, Gemini review of the scientific review, and the Gemini dossier. Pasting or uploading them lets me produce a recommendation-by-recommendation table. Per the briefing, the Gemini dossier is a research blueprint and not a verified literature review, which is how the source register treats it.

## 6. SEO and GEO readiness

Checked on the production build (all pages currently noindex) and on a copy with all six pages approved:

- Canonicals: self-referencing and correct on all six pages.
- Robots meta: noindex, follow now; index, follow in the approved copy.
- Structured data in the approved copy: Article, Person, Organization, ImageObject and BreadcrumbList on each guide; CollectionPage with ItemList on the hub. All JSON-LD parses.
- Sitemap: none of the six pages is in the sitemap now; all six are in the approved copy, with 68 image entries.
- Figure files: X-Robots-Tag noindex is generated for figure files used only by unapproved pages and disappears when the pages are approved.
- Internal links and image metadata: see section 1.
- Crawlers: robots.txt and llms.txt are byte-identical between the current build and the approved copy.
- Not checked here: Rich Results Test, Schema.org validator, Search Console, Bing, Core Web Vitals. They need your access or a live URL.

Indexing configuration, prepared and not applied: `node tools/release-indexing.mjs --pages hub,essential,scientific,comparison,examples,create` prints the plan. Adding `--apply` writes approval.owner true and indexing index for the named pages only. Run it only after your written approval. Note that it rewrites guides.json with standard JSON formatting, so that file will show a large whitespace diff.

## 7. Items for you

1. Upload the ZIP (it supersedes the Stage 34 ZIP) and tell me.
2. Paste the relevant Kirby 2025 and 2026 passages, or confirm the two paraphrases yourself.
3. Open both worksheet PDFs in a desktop reader and try typing, saving and reopening.
4. Approve, change or withhold each page in section 4. Say which items to release together.
5. Upload the Gemini reviews if you want the reconciliation.
