# Release audit, Stage 28 (SEO, GEO and AI discoverability)

Date: 2026-12-06. Repository state audited: commit 071b30a (Stage 27) on top of Stage 26 and 25. Built output audited with `node tools/seo-audit.mjs`. Production was inspected from the owner's Chrome with same-origin requests. Status words: pass, fail, not verified.

## 1. Executive summary
- No indexing was changed. The hub and all three guides stay noindex, follow. Nothing is ready to switch on without your approval and the open items below.
- Production currently serves Stage 26. The Stage 27 ZIP is not uploaded: the live GUIDE-02 still has the old title "Spiky Profile Tests and Assessments: The 2026 Guide" and /downloads/spiky-profile-six-assessment-methods.png returns 404. Upload Stage 27 before anything else.
- The 17 public indexable pages are consistent: self-canonical, indexable, in the sitemap, structured data parses, no broken internal links, no missing alt text.
- Editorial gate: GUIDE-01 editions and GUIDE-02 have no recorded editorial approval (the pages show "Editorial review in progress"). GUIDE-02 has unresolved provider facts. I recommend none of the three is switched to index yet. The hub should only follow once at least one guide is approved.
- Crawler access: robots.txt allows everything for every user agent, including training crawlers. Search and retrieval crawlers can reach all approved pages. Training permissions were not changed.

## 2. URL inventory (built site, 22 HTML files, 22 routes)
Columns: route, HTTP status, title (length), description length, H1, canonical, meta robots, sitemap, structured data types, distinct internal links, images, approval status, broken internal links. X-Robots-Tag: none set on any page in production (checked on /guides/ and one figure image) and none in netlify.toml for pages. Stage 27 adds X-Robots-Tag noindex only for the two GUIDE-02 figure files.

| Route | Status | Title (chars) | Desc | H1 | Canonical | Robots | Sitemap | Structured data | Links | Images | Approval | Broken |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| /404.html | 200 (build) | Page Not Found | MySpikyProfile (31) | 67 | Even our website has a spiky profile. | none | noindex, follow | no | none | 18 | 1 img, 0 no alt | Error page, noindex | none found |
| /about/ | 200 (build) | About My Spiky Profile | Dr. Sven Mulfinger and the Framewor... (61) | 128 | Understanding your mind changes how you work with it. | self | index, follow | yes | Person+WebPage+ImageObject+Article+BreadcrumbList | 20 | 3 img, 0 no alt | Public, indexable | none found |
| /accessibility/ | 200 (build) | Accessibility Statement | My Spiky Profile (42) | 114 | Accessibility statement | self | index, follow | yes | WebPage+BreadcrumbList | 18 | 0 img, 0 no alt | Public, indexable | none found |
| /discover/ | 200 (build) | Take the Free Spiky Profile Test Online | My Spiky Profile (58) | 168 | Your discovery starts here. | self | index, follow | yes | WebPage+BreadcrumbList | 18 | 0 img, 0 no alt | Public, indexable | none found |
| /faq/ | 200 (build) | Spiky Profile FAQ: Test, Meaning, ADHD &amp; More (49) | 136 | Spiky Profile: Frequently Asked Questions | self | index, follow | yes | FAQPage+BreadcrumbList | 35 | 0 img, 0 no alt | Public, indexable | none found |
| /for-coaches/ | 200 (build) | For Coaches and Professionals | Using My Spiky Profile in Co... (70) | 128 | A better starting point for meaningful conversations. | self | index, follow | yes | Person+WebPage+ImageObject+BreadcrumbList | 38 | 8 img, 0 no alt | Public, indexable | none found |
| /guides/complete-guide-to-spiky-profiles/ | 200 (build) | What Is a Spiky Profile? The Essential Guide | My Spiky Prof... (63) | 159 | What Is a Spiky Profile? | self | noindex, follow | no | none | 50 | 5 img, 0 no alt | Hub/guide, noindex, not approved | none found |
| /guides/ | 200 (build) | Spiky Profile Guides | Understand the Shape of Your Mind | M... (75) | 160 | Understand the shape of your mind. | self | noindex, follow | no | none | 21 | 0 img, 0 no alt | Hub/guide, noindex, not approved | none found |
| /guides/spiky-profile-scientific-evidence/ | 200 (build) | Spiky Profile Scientific Evidence and Assessment Limits | My... (74) | 168 | The Spiky Profile: Scientific Evidence, Cognitive Variabilit | self | noindex, follow | no | none | 51 | 7 img, 0 no alt | Hub/guide, noindex, not approved | none found |
| /guides/spiky-profile-tests-compared/ | 200 (build) | 2026 Spiky Profile Tests: Free &amp; Paid Assessments Compar... (81) | 159 | 2026 Spiky Profile Tests and Assessments: Free and Paid Tool | self | noindex, follow | no | none | 28 | 2 img, 0 no alt | Hub/guide, noindex, not approved | none found |
| /how-it-works/ | 200 (build) | How the Free Spiky Profile Test Works | My Spiky Profile (56) | 138 | Your experiences. Your patterns. Your profile. | self | index, follow | yes | WebPage+BreadcrumbList | 21 | 5 img, 0 no alt | Public, indexable | none found |
| / | 200 (build) | Free Spiky Profile Test | Discover How Your Mind Works (54) | 161 | Why can the difficult feel easy, and the easy feel impossibl | self | index, follow | yes | Person+WebSite+Organization+WebPage | 37 | 3 img, 0 no alt | Public, indexable | none found |
| /privacy/ | 200 (build) | Privacy Notice | My Spiky Profile (33) | 147 | Privacy notice | self | index, follow | yes | WebPage+BreadcrumbList | 18 | 0 img, 0 no alt | Public, indexable | none found |
| /research/ | 200 (build) | Spiky Profile Research &amp; Evidence | My Spiky Profile (56) | 157 | The science behind Spiky Profiles | self | index, follow | yes | Person+Article+BreadcrumbList | 18 | 1 img, 0 no alt | Public, indexable | none found |
| /spiky-profile-template/ | 200 (build) | Free Spiky Profile Template | Printable PDF &amp; Example (57) | 142 | Free Spiky Profile template | self | index, follow | yes | Person+WebPage+ImageObject+BreadcrumbList | 24 | 2 img, 0 no alt | Public, indexable | none found |
| /terms/ | 200 (build) | Terms of Use and Legal Notice | My Spiky Profile (48) | 147 | Terms of use and legal notice | self | index, follow | yes | WebPage+BreadcrumbList | 18 | 0 img, 0 no alt | Public, indexable | none found |
| /understand-your-mind/adhd/ | 200 (build) | Spiky Profile and ADHD: Attention, Activation and Effort (56) | 161 | ADHD: Understanding attention, activation and regulation | self | index, follow | yes | Person+WebPage+ImageObject+BreadcrumbList | 25 | 0 img, 0 no alt | Public, indexable | none found |
| /understand-your-mind/autism/ | 200 (build) | Spiky Profile and Autism: Sensory Experience and Environment (60) | 163 | Autism: Understanding sensory experience, communication and  | self | index, follow | yes | Person+WebPage+ImageObject+BreadcrumbList | 25 | 0 img, 0 no alt | Public, indexable | none found |
| /understand-your-mind/dyslexia/ | 200 (build) | Spiky Profile and Dyslexia: Reading, Writing and Formats (56) | 145 | Dyslexia: Understanding language, literacy and information f | self | index, follow | yes | Person+WebPage+ImageObject+BreadcrumbList | 24 | 0 img, 0 no alt | Public, indexable | none found |
| /understand-your-mind/giftedness/ | 200 (build) | Spiky Profile and Giftedness: Advanced Ability, Uneven Ease (59) | 152 | Giftedness: Understanding advanced ability and uneven experi | self | index, follow | yes | Person+WebPage+ImageObject+BreadcrumbList | 24 | 0 img, 0 no alt | Public, indexable | none found |
| /understand-your-mind/ | 200 (build) | Spiky Profile and Neurodivergence: Four Perspectives (52) | 157 | Explore cognitive experiences without reducing yourself to a | self | index, follow | yes | Person+WebPage+ImageObject+BreadcrumbList | 20 | 0 img, 0 no alt | Public, indexable | none found |
| /what-is-a-spiky-profile/ | 200 (build) | What Is a Spiky Profile? Examples &amp; Interactive Graphs (58) | 162 | What is a Spiky Profile? | self | index, follow | yes | Person+WebPage+ImageObject+Article+BreadcrumbList | 64 | 9 img, 0 no alt | Public, indexable | none found |

Not routes: /discover/ links out to the Neurodisruptors application. Private assessment results and application states live on neurodisruptors.com, not on this site. No preview routes are built in production (the preview build is local only and noindex). The IndexNow key file is served and noindex.

Live production checks (same-origin, 2026-12-06): robots.txt matches the build; /sitemap.xml 200; /llms.txt 200; /, /guides/ and the three guides 200; a missing path returns a genuine 404; /about without slash returns a redirect. Redirect target and chain length were not read because the browser tool blocked reading response headers (status 0, opaque redirect). Not verified: http to https, www to apex, and the utm_source behaviour. By design the canonical is a fixed absolute URL in the HTML, so a tracking parameter cannot create a different canonical.

## 3. SEO readiness
| Check | Result |
|---|---|
| Canonical on every indexable page, self-referencing, absolute, trailing slash | pass (build) |
| Noindex pages keep self canonical and follow | pass |
| Sitemap valid XML, no duplicate locs, 17 URLs, none are noindex | pass |
| Image sitemap: 41 image entries, every file exists | pass |
| lastmod values | not verified: 12 of 17 pages carry 2026-12-06 because they were edited that day; genuineness per page was not compared with content changes |
| robots.txt | pass |
| Genuine 404 | pass (production) |
| Title length | review: GUIDE-02 77, hub 75, GUIDE-01 63 and 74 characters; Google may truncate above about 60 |
| Meta descriptions 114 to 168 characters | pass |
| Mobile usability and overflow, six widths | pass in Chromium for the guide pages (Stage 27 run) |
| Core Web Vitals | not verified: no field or lab Lighthouse run was possible here |
| HTTPS, hostname, redirects | partly: HSTS header set in netlify.toml; live redirects not read |
| Broken links | pass for internal links; external links not crawled |
| Google Search Console and Bing verification tokens | not verified: no google-site-verification or msvalidate meta in the built pages; verification may be by DNS. Only the Pinterest p:domain_verify tag is present. Do not remove any existing token. |

### External-link policy (added to this audit)
Pass: all 269 external anchors in the built site have target="_blank", rel containing noopener and an accessible new-tab note; no internal link opens a new tab; downloads, #anchors and mailto unchanged; links are plain crawlable anchors with JavaScript disabled (Chromium test); a click on a provider link opened a new tab and an internal link stayed in the same tab. No nofollow added. SEO note: Neurodisruptors, Mulfinger and Kuma Partners links are ordinary followed external links.

## 4. GEO readiness
- Server-generated semantic HTML: pass. All guides are static HTML with complete tables and figure text; the GUIDE-02 table is complete with JavaScript off (tested).
- Definitions and distinctions (self-reflection, screening, assessment, diagnosis; ease, effort, energy, conditions): present in GUIDE-01 and GUIDE-02 and on /what-is-a-spiky-profile/. Not re-read line by line in this stage.
- Authorship and sources: author byline and reference lists present. Reviewed dates absent, see section 9.
- llms.txt exists, lists only the public non-guide pages and the Neurodisruptors relationship. Useful as supplementary navigation only. It is not a Google indexing requirement and does not guarantee AI citations. When guides are approved, add them here.
- No hidden keyword blocks, doorway pages or generated FAQ found. FAQPage schema exists on /faq/: it does not promise rich results.

## 5. AI crawler permissions matrix
robots.txt is `User-agent: *` and `Allow: /`. There are no per-bot rules, so every crawler below is allowed. Sources: Anthropic and OpenAI documentation found by search on 2026-12-06. Google, Microsoft and Perplexity documentation was not re-read in this stage; their rows rest on prior knowledge and a trade-press report for Perplexity and should be rechecked.

| Crawler | Kind | Current robots.txt | Note |
|---|---|---|---|
| Googlebot | search | allowed | pages are noindex, so not indexed today |
| Googlebot-Image | image search | allowed | images of noindex pages: see blocker B4 |
| Bingbot | search | allowed | |
| OAI-SearchBot | AI search (ChatGPT search) | allowed | OpenAI says blocking it removes the site from ChatGPT search answers |
| ChatGPT-User | user-requested retrieval | allowed | OpenAI states robots.txt rules may not apply |
| Claude-SearchBot | AI search index | allowed | Anthropic says blocking may reduce visibility |
| Claude-User | user-requested retrieval | allowed | Anthropic says it honours robots.txt |
| PerplexityBot | AI search index | allowed | Perplexity-User is the retrieval agent (not re-verified) |
| GPTBot | model training | allowed | permitting means content may be used for training |
| ClaudeBot | model training | allowed | blocking signals exclusion of future content from training |
| Google-Extended | AI training and grounding control token | allowed | does not affect Google Search indexing (not re-verified) |
| CCBot and other training crawlers | training | allowed | |

Decision for you: the current policy permits training crawlers by default. I did not change it. If you want search and retrieval but not training, the change would be explicit Disallow groups for GPTBot, ClaudeBot, Google-Extended and similar. That needs your approval.
Hosting: Netlify does not show bot-protection rules in netlify.toml. Whether a CDN or account-level bot rule blocks crawlers is not verified; test with the crawlers' published user agents after deployment and compare responses. Allowing a bot in robots.txt does not guarantee crawling, indexing or citation.

## 6. Current robots.txt (production and build, identical)
```
User-agent: *
Allow: /

Sitemap: https://myspikyprofile.com/sitemap.xml
```

## 7. Sitemap URLs
- https://myspikyprofile.com/sitemap.xml (17 pages, 41 image entries, image namespace inside the same file). There is no separate image sitemap file.
- The sitemap lists no hub or guide URL and no hub figure image.

## 8. Structured data
Parsed from the build: Person (@id https://mulfinger.com/#sven-mulfinger, sameAs LinkedIn and mulfinger.com), WebSite, Organization (founder is the Person, parent Neurodisruptors), WebPage, Article, BreadcrumbList, ImageObject, FAQPage on /faq/. All JSON-LD parses. No Product, review or rating markup. Guides emit no JSON-LD while noindex. In a temporary copy with indexing on, GUIDE-02 produced Person, Article (headline equals the H1), two ImageObject nodes and BreadcrumbList, and entered the sitemap with its two images. Google Rich Results and Schema.org validators were not run (no access): not verified. Author credentials: only the "Dr.-Ing., not a medical doctor" wording appears; no credential schema is invented.

## 9. Scientific and editorial verification
| Item | Status |
|---|---|
| Editorial approval recorded for GUIDE-01 (both) and GUIDE-02 | fail: no approval or reviewed date exists; pages display "Editorial review in progress" |
| Reference list for GUIDE-01 and GUIDE-02 (Dang 2020, Doyle 2020, McGill 2018, Wilson 2024, NICE NG87, NICE CG142) | not verified: citation details and DOIs look correct but I did not resolve each DOI in this stage |
| GUIDE-02 provider facts | fail for sign-off: NeurodiversAtSea, Squirrel Coach and Spiky Minds not verified; Exceptional Individuals, My Genius Finder, Do-IT, Cognassist, Genius Within and Lexxic only partly verified from search extracts on 2026-12-06; Do-IT price from third-party pages |
| Verification dates genuine | pass: only dates of real search-extract reads are recorded |
| Ownership disclosure visible | pass (before the comparison) |
| Fictional examples identified | pass in the figure registry and figure labels |
| Frameworks not presented as validated instruments | pass in GUIDE-02; GUIDE-01 not re-read |
| Figure readability and download | pass for GUIDE-02 figures (Stage 27 tests); GUIDE-01 figures tested in Stage 26 |

## 10. Downloadable figure inventory
Nine hub figures are in docs/figures/registry.json and FIGURE-INVENTORY.md. Each has SVG, PNG, JSON and where applicable CSV, a crawlable img with alt text and size, caption, method and limitations, citation text and "Source: myspikyprofile.com" in the export. GUIDE-02 figures: spiky-profile-six-assessment-methods and spiky-profile-performance-effort-energy-comparison. None is in the image sitemap or JSON-LD while the guides are noindex.

## 11. Social sharing
Every built page has og:image, og:image:alt and twitter:card summary_large_image; og:url equals the canonical (build check). The guide-assessments card was redrawn in Stage 27. Not verified: rendered previews in LinkedIn, WhatsApp and X (no access). Pinterest p:domain_verify is present on the pages checked. Sharing buttons are unchanged.

## 12. Critical blockers
- B1 Stage 27 is not deployed, so production does not match the repository.
- B2 No editorial approval is recorded for any guide.
- B3 GUIDE-02 has unverified providers (three not verified, six partly).
- B4 Hub figure images of GUIDE-01 and the other hub figures have no X-Robots-Tag. While their pages are noindex, an image URL can still be crawled. Only the two GUIDE-02 figures get a noindex header in Stage 27.
- B5 Google and Bing ownership state is not visible in the repository.

## 13. Recommended corrections (none applied except the audit tool and documents)
1. Upload Stage 27, then run the post-deployment checklist.
2. Open the three unverified provider pages in a browser and complete the facts, or remove those entries.
3. Resolve each DOI and reference by hand and record a reviewed date per guide.
4. Add noindex headers for all hub figure files now, remove them with approval (same netlify.toml pattern as Stage 27).
5. Shorten the longest titles to about 60 characters before indexing.
6. Footer links: 24 pages link to kuma.partners and 24 to mulfinger.com in the same footer pattern, and 81 links point to the Neurodisruptors application. Review whether the repetition looks artificial; the roles stay distinct.
7. Decide the training-crawler policy.

## 14. Pages ready for indexing
Already indexable and unchanged: /, /what-is-a-spiky-profile/, /research/, /understand-your-mind/ and its four children, /spiky-profile-template/, /discover/, /how-it-works/, /faq/, /for-coaches/, /about/, /accessibility/, /privacy/, /terms/.
Not ready: /guides/, both GUIDE-01 editions and GUIDE-02, for the reasons in section 12. No page is "ready" for the switch until you approve.

## 15. Pages that must remain noindex
/guides/, /guides/complete-guide-to-spiky-profiles/, /guides/spiky-profile-scientific-evidence/, /guides/spiky-profile-tests-compared/, /404.html, the IndexNow key file, and any local preview route. The 13 unfinished guides have no pages and stay as non-clickable "Coming soon" entries (13 found in the hub).

## 16. Google Search Console
1. Confirm the property https://myspikyprofile.com (or the domain property) is verified; do not remove existing tokens.
2. Sitemaps: submit https://myspikyprofile.com/sitemap.xml and read the status.
3. After approval and deployment: URL Inspection on each approved guide, check "Indexing allowed", then Request indexing. This is a request, not a guarantee.
4. Page indexing report: confirm the guides move out of "Excluded by noindex". Performance, search type Image, after four weeks.

## 17. Bing Webmaster Tools
1. Confirm the site is added (import from Search Console is possible) and the sitemap is submitted.
2. URL Submission for the approved guides. IndexNow is configured in the repository (plugin ./plugins/indexnow, key file in the site root, 22 tests pass); it submits new, changed and deleted URLs after a production deploy. It never guarantees indexing. Check the plugin log after deploy.

Update 6 December 2026: Bing reports the home page as discovered but not crawled (discovered 3 December). The follow-up investigation is in docs/seo/BING-INVESTIGATION-STAGE-29.md. No technical fault found; five checks need owner action in Bing Webmaster Tools and Netlify.

## 18. Post-deployment checklist
- /robots.txt, /sitemap.xml, /llms.txt return 200 and match the build.
- Each approved URL: 200, one canonical, meta robots index, no X-Robots-Tag noindex, in the sitemap.
- Each approved figure PNG and SVG: 200 with no noindex header, image in the sitemap, ImageObject contentUrl resolves.
- Guides hub shows the three guides and 13 Coming soon entries.
- Missing path returns 404; http to https and www to apex redirect once; ?utm_source=x keeps the same canonical.
- Fetch two pages with Googlebot, Bingbot, OAI-SearchBot and Claude-SearchBot user agents and compare status and body size.
- Rich Results Test and Schema validator on one guide.
- Lighthouse mobile on the hub and one guide.

## Limitations of this audit
Chromium only. No access to Search Console, Bing, Lighthouse or social preview tools. Response headers could not be read in the browser tool, so X-Robots-Tag was read on two URLs only. Crawler documentation for Google, Microsoft and Perplexity was not re-read.
