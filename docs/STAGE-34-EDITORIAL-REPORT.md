# Stage 34: GUIDE-03 and GUIDE-04 editorial report

Status: built, published for online editorial review, noindex, follow, self-canonical, no JSON-LD, excluded from the sitemap. Not approved by the owner. The Stage 33 brief in the editorial master PDF was implemented as Stage 34 because Stage 33 part 1 was already in use.

## 1. Publication-readiness assessment

Ready for editorial review online. Not ready for indexing. Blockers:

1. Owner approval (approval.owner stays false in guides.json for both guides).
2. Author confirmation of the Kirby 2025 and 2026 paraphrases (K2, K3). The pages behind them were not opened, so the register marks them "not independently verified".
3. Author confirmation that the six activities and the number of activities in the online tool match the tool. The guide gives no activity count for the tool.
4. Visual check of the two worksheet PDFs in real PDF readers (Acrobat, Preview, Chrome, Edge). Only structure checks (pypdf) and poppler rendering were run.
5. Taylor and Alex-hypothetical values were read from the figures in the master PDF (the master does not tabulate them). Confirm them.

## 2. What was built

- GUIDE-03 /guides/spiky-profile-examples/ (title "Spiky Profile Examples: Six Different Profiles"). Six fictional people, Figures 1 to 10, values table, qualitative comparison (Figure 9), Taylor setting comparison (Figure 10), limits, FAQ, editorial method with ownership disclosure.
- GUIDE-04 /guides/how-to-create-your-own-spiky-profile/ (title "How to Create Your Own Spiky Profile"). Starter bank of 12 activities, rating table, five lenses, Alex worked example, linear and radar views, two hypothetical contexts, small change, limits with NICE links, FAQ, plain-text worksheet prompts.
- Worksheets: spiky-profile-reflection-worksheet-printable.pdf (4 pages A4) and spiky-profile-reflection-worksheet-fillable.pdf (46 fields, text fields with tooltips, radio groups plot_1 to plot_6, tab order by row, language en-GB, document title shown). Accessible alternative: the plain-text prompts on the GUIDE-04 page.
- 13 new figures with SVG, PNG and CSV, each with an on-page data table and caption. Desktop and compact (mobile) versions switch at 699 px.
- Hub, landing page and navigation: examples entry reads "Six fictional profiles to compare"; the hub questions list adds "How do I create my own?".

## 3. Final SEO metadata

| Page | Title | Meta description |
|---|---|---|
| GUIDE-03 | Spiky Profile Examples: Six Different Profiles | Explore six fictional Spiky Profile examples and see how perceived ease, effort and environment can shape everyday experiences. |
| GUIDE-04 | How to Create Your Own Spiky Profile | Create your own Spiky Profile with a step-by-step guide, worked example and free printable reflection worksheet. |

Robots: noindex, follow. Canonical: self. Sitemap: excluded. JSON-LD: none while unapproved. When approved the build adds Person, Organization, Article, ImageObject and BreadcrumbList (verified in an approved test copy: 9 and 4 ImageObjects, image sitemap entries added). Figure files used only by these pages carry X-Robots-Tag noindex in the generated _headers until approval.

## 4. Source verification summary

| Key | Source | Status |
|---|---|---|
| SHIFFMAN-2008 | Shiffman et al., Ecological momentary assessment | Verified at abstract level |
| ZELL-KRIZAN-2014 | Zell and Krizan, Do people have insight into their abilities? | Verified at abstract level |
| KIRBY-2021 | Amanda Kirby, expert commentary | Partly verified, labelled commentary |
| KIRBY-2025, KIRBY-2026 | Amanda Kirby articles | Not independently verified (metadata and summary as supplied) |
| KIRBY-2008, KIRBY-JUDGE-2018 | DOIs did not match | Not verified, not cited |
| P. Kirby in Carroll et al. 2025 | Different person | Noted in the register |
| DANG-2020, DOYLE-2020, MCGILL-2018, NICE-CG142, NICE-NG87, SHENHAV-2017, SCHRETLEN-2003, NAGC-2E, DELPHI-2025, WILSON-2024 | Existing register entries | Unchanged |

Kirby is cited only as expert commentary and personal accounts, never as research evidence and never as an endorsement. Both guides say so.

## 5. Claim-by-claim evidence matrix

| Claim | Basis | Where |
|---|---|---|
| All people, names, values, quotes and settings are invented | Author, per master | G3 method, every caption |
| Same six activities and one 1 to 7 scale in every example | Master specification | G3, G4 |
| 4 is a midpoint, not a population average | Master wording | G3, G4 |
| Alex 7,2,6,3,6,4; Sam 6,6,7,2,6,6; Maya 6,5,5,4,7,2; Robin 5,7,6,5,5,2; Jordan 5,4,5,4,5,5; Morgan 4,1,3,1,4,2 | Master text tables | Figures 1 to 8, CSV |
| Taylor quieter 6,3,7,5,5,3; interrupted 6,2,6,1,5,3 | Read from master figure image, confirm | Figure 10, CSV |
| Alex hypothetical 7,3,6,5,6,4 against original 7,2,6,3,6,4 | Read from master figure image, confirm | G4 Figure 4, CSV |
| Variation across cognitive abilities occurs in people with no known difficulties | Schretlen et al. 2003 | G3 |
| Self-report and behavioural measures correlate weakly | Dang et al. 2020 | G3, G4 |
| Mental effort is subjective and context dependent | Shenhav et al. 2017 | G3, G4 |
| People misjudge their own abilities with limited insight | Zell and Krizan 2014 | G4 |
| Momentary reports differ from retrospective summaries | Shiffman et al. 2008 | G4 |
| The five lenses are a practical synthesis by the author, not a validated model | Author, stated on page | G3, G4 |
| Worksheets are reflection tools, not assessments | Author | G4 |
| Seek professional help for formal assessment or distress | NICE NG87 and CG142 | G4 limits |
| Neurodiversity is about people rather than labels; spikier profiles combine strengths and challenges where support helps | Kirby 2021 commentary | Complete guide, scientific evidence review |
| The author has a direct interest in My Spiky Profile and Neurodisruptors | Author | G3 and G4 method |

Claims withheld: the medical-school detail in the master text (not confirmed by the sources opened); any claim that Amanda Kirby validated or endorses the method; any activity count for the online tool.

## 6. Gemini recommendations

The Gemini texts referred to in the brief were not available in this session. Decisions follow the master PDF. Nothing is reported as implemented, rejected or modified from Gemini specifically. If you paste the Gemini notes I will map each recommendation.

Decisions taken against common editorial risks: no ipsative or composite score, no "low elevation" language, no diagnostic mapping, no ranking of people, no email gate on the worksheets, no medical claims, no endorsement language.

## 7. Changes to existing articles

- complete-guide-to-spiky-profiles: one paragraph citing Kirby (2021) as expert commentary; KIRBY-2021 added to its references.
- spiky-profile-scientific-evidence: one paragraph with the same treatment; KIRBY-2021 added.
- guides/index.html: the examples lead now links to both new guides.
- Comparison guide: unchanged.
- references.json, source-register.json, guides.json, build, hub and test tooling: see CHANGELOG.

## 8. Tests and checks

- npm test: 30 hub tests plus test-indexnow pass, including new Stage 34 tests (figure data against master values, marker counts, radar gap not closed, noindex, canonical, no JSON-LD, no em dash, sitemap exclusion, download files, header blocks, editorial guardrails, worksheet page and field counts, hub links, approval gate).
- Browser checks (Chromium only, via Playwright and Chrome): widths 320, 390, 768 and 1280, no horizontal overflow, correct desktop or compact figure visible. No Firefox or Safari test.
- Not tested: fillable PDF in real readers, screen-reader behaviour of the PDFs, external links individually.
- Known cosmetic point: on the radar, the axis label "1" sits close to the ring label "7".

## 9. Unresolved author questions

1. Do the six activities and any count of activities match the online tool?
2. Are the Taylor and Alex-hypothetical values correct as read from the figures?
3. Do the Kirby 2025 and 2026 paraphrases match the articles? Please open them and confirm.
4. Should the medical-school detail about Kirby be added once confirmed?
5. Approve or withhold indexing for GUIDE-03 and GUIDE-04, and the four earlier pages.
6. Is the "Editorial review in progress" label acceptable on a public page for the review period?

## 10. Review URLs

After you upload and I verify production:
- https://myspikyprofile.com/guides/spiky-profile-examples/
- https://myspikyprofile.com/guides/how-to-create-your-own-spiky-profile/
- https://myspikyprofile.com/downloads/spiky-profile-reflection-worksheet-printable.pdf
- https://myspikyprofile.com/downloads/spiky-profile-reflection-worksheet-fillable.pdf

Markdown versions of both articles and the figure CSVs are in docs/stage-34/.
