# Stage 36: editorial approval, indexation and submission readiness (2026-12-07)

Status: prepared. Indexing has NOT been applied. It needs Sven's explicit final approval and then `node tools/release-indexing.mjs --pages hub,essential,scientific,comparison,examples,create --apply`.

## Production check
Stage 34 and Stage 35 are live (origin/main 63c97ae, commit d8d83c0). All six pages return 200, the 13 illustrations and both worksheets load, and the worksheet button is on the how-to page.

## Acceptance table
| Page | Editorial | Scientific | Condition | Result |
|---|---|---|---|---|
| Knowledge Hub | approved | approved | none | ready |
| Essential guide | approved | approved | none | ready |
| Scientific review | approved | approved | M1 applied (narrative review statement, accurate verification statement) | ready |
| Comparison | approved | approved | provider and pricing qualifications done, Do-IT corrected to the provider's £99 per licence with VAT not stated | ready |
| Examples | approved | approved | Kirby K2 and K3 checked against author-supplied printouts | ready |
| How-to | approved | approved | Kirby K2 checked; worksheet checks below | ready, owner visual PDF check recommended |

## Kirby verification
The three articles were read in full as LinkedIn browser printouts supplied by the author on 2026-12-07. Only the paraphrases below are used, all attributed as expert commentary.
- Kirby 2021: neurodiversity is about people not labels; spikier profiles bring strengths and challenges; her medical-school account (retention of facts, lectures hard, patient contact easier), labelled a personal account.
- Kirby 2025: handwriting versus speech-to-text storyteller example; a barrier to showing a capability is not a lack of it.
- Kirby 2026: same job title, different ways of succeeding. The examples sentence ("contrasting profiles to question the assumption that everyone should fit the same job requirements") is a loose paraphrase; the author may wish to confirm it reads fairly.
No quotation was invented. LinkedIn was not operated by Claude.

## Provider check (2026-12-07, provider pages)
Do-IT £99 per licence, VAT not stated. My Genius Finder £42 for 12 months (£35 plus VAT) confirmed. Spiky Minds described as free; the page does not say whether registration is needed or that it is not a diagnosis, and the guide does not claim either. Cognassist, Genius Within professional assessments and Lexxic remain "contact provider" or institutional pricing, stated as such. Two serial commas removed.

## Worksheets on production (2026-12-07)
Method: byte inspection of the served files in Chrome plus pdftotext and pypdf locally. Both return 200 as application/pdf. Printable 9,518 bytes, fillable 57,286 bytes, 4 pages each, "Page n of 4" footers, 40 text fields and 48 radio buttons in the fillable file. The fillable PDF does not connect plotted points, and the guide and worksheet say so. NOT tested: Acrobat, Preview, browser PDF viewers, screen readers.

## Not done or not claimed
Gemini reviews are unavailable: no reconciliation is claimed. External links not individually checked. Chromium only for rendered checks.

## After approval (not yet done)
Apply release, verify index/follow, self canonicals, XML and image sitemap, removal of figure noindex headers, JSON-LD (Article, Person, Organization, BreadcrumbList, hub CollectionPage and ItemList), links, Open Graph and status codes. Then submission: Search Console sitemap and URL Inspection, Bing Webmaster, IndexNow, Rich Results Test, Schema.org validator, PageSpeed. Submission, discovery and indexing are separate. robots.txt and AI permissions are not changed.

## Closure note (Stage 38)
Approval label used from Stage 38: "editorially accepted; references checked". It does not mean peer-reviewed or scientifically approved.
