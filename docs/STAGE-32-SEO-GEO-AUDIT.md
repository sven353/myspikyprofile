# Stage 32: SEO, GEO and publication readiness

Audit date: 2026-12-07. Scope: MySpikyProfile.com. Nothing here was deployed, and nothing was changed in the Neurodisruptors application. Indexing of the four priority pages is still off.

## 1. Stage 31 production verification

Stage 31 (navigation by visitor intention, Knowledge Hub refinement) was checked on production after upload. No discrepancy was found between the repository build and the live pages for the navigation, the footer, the hub landing page and the three published articles. Rendered checks were done in Chromium only.

## 2. Summary of what changed in this release

Indexing now rests on three separate states per page.

1. Accessibility: `status` is `published`, so the page is public.
2. Editorial approval: a new `approval` object (editorial, scientific, owner, blockers) in `src/content/hub/guides.json`, and `guides.approval` in `site.config.json` for the hub landing page.
3. Indexation: `indexing` is `index` or `noindex`.

`indexing: "index"` has no effect unless `approval.owner` is true. If someone sets `index` without approval, the build stops with a "Stage 32 guard" error. All four priority pages ship with owner approval false, so all four stay `noindex, follow`.

Other changes:

- Page titles changed to the Stage 29 wording, without the brand suffix.
- Structured data for approved pages: Organization node defined wherever it is referenced, Article `image`, ImageObject `width` and `height` read from the PNG header, hub typed as CollectionPage with an ItemList of published guides only.
- Figure noindex headers are now generated into `public/_headers` from the approval state. A figure is blocked only when every page that uses it is unapproved. The four hard-coded blocks in `netlify.toml` were removed. The earlier block list covered four files. The generated list covers every figure used only by unapproved pages (the three articles together), so it is longer.
- Reference records: NICE NG87, NICE CG142, NAGC 2019 and NAGC 2E re-checked on 2026-12-07. The NAGC 2E position statement is now dated August 2026 and the citation says so.
- `robots.txt`, `llms.txt` and all AI crawler and training permissions are unchanged.

## 3. Before and after metadata

| Page | Before | After | Characters |
|---|---|---|---|
| /guides/ | Spiky Profile Guides, Understand the Shape of Your Mind, My Spiky Profile | Spiky Profile Guides: Tests, Research & Examples | 75 to 48 |
| /guides/complete-guide-to-spiky-profiles/ | What Is a Spiky Profile? The Essential Guide, My Spiky Profile | What Is a Spiky Profile? The Essential Guide | 63 to 44 |
| /guides/spiky-profile-scientific-evidence/ | Spiky Profile Scientific Evidence and Assessment Limits, My Spiky Profile | Spiky Profiles: Scientific Evidence & Research | 74 to 46 |
| /guides/spiky-profile-tests-compared/ | 2026 Spiky Profile Tests: Free & Paid Assessments Compared, My Spiky Profile | 2026 Spiky Profile Tests & Assessments Compared | 81 to 47 |

Descriptions (159 to 168 characters) were not changed. Canonical, Open Graph and Twitter metadata were present on all four pages and are unchanged. The brand name is still carried by the site name and the Open Graph site name. If you prefer the suffix, it fits only on the hub and the essential guide.

## 4. Indexation status of every page (current build)

Indexed and in the sitemap (17): home, what-is-a-spiky-profile, research, understand-your-mind and its four condition pages, discover, how-it-works, faq, about, for-coaches, spiky-profile-template, accessibility, privacy, terms.

Public but `noindex, follow`, self-canonical, no JSON-LD, not in the sitemap (4): /guides/, the essential guide, the scientific review, the tests comparison.

Not built in production (13 guides in review or drafting): not reachable, not in the sitemap, not linked.

## 5. Scientific and editorial issues needing your approval

None of these is a reason to rewrite the articles. They decide whether you approve indexing.

P1, before indexing the scientific review:
- Several references in the guide library (APA DSM-5-TR, IDA 2025, Cleveland Clinic, Harvard Health) have not been verified. The three published articles do not cite them, but the verification record is incomplete for the library. I did not mark them verified.
- Wilson 2024 supports "spiky" for autism only and is not diagnostic. Carroll et al. is expert consensus. Taylor and Vestergaard is a hypothesis paper. The review already words these carefully. Please confirm you are content with the strength of each sentence that cites them. I have not rewritten any.

P1, before indexing the tests comparison:
- Two providers (Squirrel Coach, Spiky Minds) could not be located by search. Several others were read from search extracts only. The methodology section says so. Decide whether to keep them listed.
- My Spiky Profile is one of twelve entries and ownership is disclosed at the top and in the methodology. The "Why we developed My Spiky Profile" section is the most promotional part. It makes no superiority claim. Confirm you want it kept as written.

P2:
- The essential guide and the review both state that the framework and the tools have not been independently psychometrically validated. Keep this sentence in every future edit.
- The review calls itself a critical narrative review and the comparison says it is not a systematic review. No change needed.

No clinical validation claim, invented affiliation or endorsement was found in the three articles.

## 6. Approval checklist for indexing (to be completed by you, page by page)

For each page: tick all, then set `approval.owner` to true and `indexing` to `index` in `guides.json` (hub: `guides.approval.owner` and `guides.indexing` in `site.config.json`). One page at a time is supported.

1. Ownership disclosure and non-diagnostic wording read and accepted.
2. Section 5 items for that page decided.
3. Author line and credentials correct (Dr.-Ing., TUM, not a medical doctor).
4. Publication and modified dates correct.
5. Figures labelled fictional where they use invented data.
6. After upload: sitemap lists the page and its images, robots meta reads `index, follow`, JSON-LD validates, figure headers released.
7. Request indexing in Search Console and Bing Webmaster Tools (needs your access). IndexNow handles submission on the next build.

Recommended order: essential guide, then the scientific review, then the comparison, then the hub (the hub should follow at least two approved articles).

## 7. Search-intention map

| Page | Primary intent | Role | Overlap risk |
|---|---|---|---|
| / | Brand and product: free Spiky Profile | Entry and conversion | Low |
| /what-is-a-spiky-profile/ | Define the term, quickly | Canonical definition page | Medium with the essential guide |
| /guides/ | Browse topics | Hub, routes to guides | Low |
| /guides/complete-guide-to-spiky-profiles/ | Long form: what is it, what can it show | Essential guide, plain language | Medium with the definition page |
| /guides/spiky-profile-scientific-evidence/ | Research and limits | Scientific review | Low |
| /guides/spiky-profile-tests-compared/ | Which test fits my question | Comparison | Low |
| /discover/ | What to expect before starting | Pre-conversion | Low |
| /spiky-profile-template/ | Worksheet to fill in | Resource | Low |
| neurodisruptors.com/spiky-profile/ | Not fetched, outside this site | Separate property | Cannot be assessed here |

The definition page and the essential guide serve the same question at two depths. Keep both for now. No URL change, redirect or deletion is proposed. Decide later, from Search Console data, whether the essential guide should replace the definition page as the target.

## 8. GEO and AI search review

Google's own guidance (Optimizing your website for generative AI features on Google Search, and AI features and your website) says special markup, llms.txt files and rewriting content for AI are not required, that AI features use the same index and ranking systems as Search, and that robots.txt directives for Googlebot are the control for crawling for Search. So for Google the work is ordinary SEO: crawlable, indexable, useful pages.

OpenAI documents separate agents with separate jobs: OAI-SearchBot for ChatGPT search, GPTBot for training, and ChatGPT-User for fetches triggered by a user (OpenAI says robots.txt rules may not apply to that last one). Each can be set independently, and OAI-SearchBot must be allowed for a site to be eligible to appear in ChatGPT search.

Current state: `robots.txt` has `User-agent: *` with `Allow: /` and the sitemap line. No agent is named, so search, retrieval and training crawlers are all allowed by default. I did not change this. If you ever want to opt out of training while staying visible in ChatGPT search, that is a robots.txt decision for you (GPTBot disallowed, OAI-SearchBot allowed). Equivalent separations exist for other providers and I have not re-verified each one in this stage.

`llms.txt` exists and lists the key pages. Google says it does not need it. It is harmless and may help some tools. I made no claim that it helps citations. It does not mention the guides, which is correct while they are noindex.

Not verified in this stage: Microsoft Bing and Copilot, Gemini, Perplexity documentation. Nothing in the build depends on them. No measure in this release guarantees citation by any AI system.

Without JavaScript: the guide text, tables, definitions, references and figure captions are in the static HTML. The interactive graphs on the hub and the what-is page need scripts, and each has a static figure or text description beside it.

## 9. Structured data validation

Output was inspected on a throwaway build with indexing switched on, and a test now covers the approved path. Findings:

- Article: author is the Person node (mulfinger.com/#sven-mulfinger, honorific "Dr."), publisher references the Organization node, dates present, `image` now added, `mainEntityOfPage` set.
- Organization is now defined in each page graph that references it.
- ImageObject: contentUrl, caption, creator, encodingFormat, width and height now present.
- Hub: CollectionPage with ItemList, published guides only.
- BreadcrumbList on all four pages.
- No qualification beyond the doctorate you confirmed, no review rating, no endorsement and no "clinically validated" claim appears in any node.

Limit: Google's Rich Results Test and the Schema.org validator need a live URL and were not run. The JSON parses, the `@id` references resolve inside each graph and the tests pass. Please run both validators once a page is approved and live.

## 10. Technical test results

- Build checks: 22 pages, all release checks passed. Unit and hub tests: 22 and 23 passed (including the new Stage 32 test for the guard, per-page approval, figure headers and the hub schema).
- Titles: all four priority pages are now 44 to 48 characters. Descriptions are within 70 to 170.
- Canonical: self-referencing on every built page, including the noindex ones.
- Images: every `img` in the built pages has alt text. Two on how-it-works use empty alt on purpose (decorative, aria-hidden).
- Sitemap: 17 URLs, none of the four noindex pages, no image entries for guide figures while unapproved.
- Not run: live status codes and redirect chains on production, external link checking, Lighthouse and Core Web Vitals (lab or field), Search Console and Bing data, mobile device testing beyond Chromium emulation. These need either a network path this environment lacks or your accounts.

## 11. Original image audit

The guide figures keep their descriptive filenames, PNG and SVG pairs, alt text and captions in the markup. They are fictional illustrations and are labelled so. Open Graph images are 1200 by 630 (checked by the build). ImageObject now carries dimensions. The image sitemap entries appear automatically when a page is approved. Graph designs were not touched.

## 12. Internal linking

The "Related guides" box stays hidden because the only published relevant articles are the three already linked to each other (reciprocal essential and scientific links, comparison linked from both). It returns automatically when another guide is published. Links to neurodisruptors.com, mulfinger.com and kuma.partners are preserved. No link to an unpublished article exists.

## 13. Search monitoring framework

Needs your access: Search Console, Bing Webmaster Tools, Pinterest analytics, Neurodisruptors referral data. I have no numbers for any of them and have invented none.

Weekly, 15 minutes or less:
1. Search Console, Pages report: count of indexed pages and any new "Excluded" reasons (2 min).
2. Performance, last 7 days against the previous 7: clicks, impressions, CTR, top 10 queries, top landing pages (4 min).
3. Bing Webmaster Tools: index count and crawl errors (2 min).
4. After any approval: inspect the new URL in both tools and confirm the canonical they chose (2 min).
5. Referrals to neurodisruptors.com from this site and discovery engagement (3 min).
6. Pinterest saves and outbound clicks, if used (1 min).
7. Note anything odd in one line. Do not chase changes of less than two weeks (1 min).

## 14. Prioritised outstanding issues

P0: none.
P1: your editorial approval of each page (section 5 and 6). Indexing stays off until then.
P1: run the Rich Results Test and Schema.org validator on the first approved page.
P2: unverified library references (APA, IDA, Cleveland, Harvard) before any article that cites them is published.
P2: Core Web Vitals baseline once the guides are live (needs a live measurement).
P2: Bing and Copilot, Gemini and Perplexity crawler guidance not re-verified.
P3: decide whether the essential guide should eventually replace the definition page as the primary target.
P3: orange colour decision (#D45125 against #D45B2C) is still open.

## 15. Recommended next stage

Stage 33: you approve pages in the recommended order, I switch indexing on one page per release, validate structured data on the live page and set up the monitoring baseline with your Search Console and Bing access. No new article is needed before that.
