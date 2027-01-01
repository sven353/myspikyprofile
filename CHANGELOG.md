## 1 Jan 2027: Amazon store choice

- /book/: the Buy on Amazon buttons go to Amazon.com. A line under the first button and the FAQ answer offer the stores for the United States, Germany, Spain and France. The About page link goes to Amazon.com.
- Book JSON-LD sameAs and llms.txt list the four product pages. Tests updated.

## 1 Jan 2027: Book available on Amazon

- The Amazon address of My Spiky Profile replaces the address of the previous edition in site.config.json (links.book).
- /book/: "Amazon link coming soon" removed. Buy on Amazon button under the subtitle beside the cover and in the closing section. The FAQ answer "Where can I buy the book?" links to the product page.
- /about/: the book block shows the current book and cover instead of The Non-Linear Operating System, and links to /book/ and Amazon.
- Book JSON-LD gains sameAs with the product page; llms.txt says where the book is available. Still no ISBN, price, offer or publication date.
- All purchase links open in a new tab. tools/test-book.mjs checks the whole site for the right address and for outdated purchase text.

## 27 Dec 2026: Book share card redesigned

- The /book/ social card is redrawn: large upright cover, title "My Spiky Profile" and the subtitle at a size that stays readable in small link previews. The tiny qualifier line and the rotated small cover are gone.
- The file is now src/assets/img/social/book-cover.png (the old book.png is removed), so LinkedIn, Facebook and other platforms fetch the new image instead of their cached one.

# Changelog

## 26 Dec 2026: Book page at /book/ (owner request)

- New page /book/ for the book My Spiky Profile: Understanding Neurodivergence Beyond Labels, built from the supplied design and README. Hero, why this book, four parts, two direct PDF downloads for readers (no email gate), author section and five FAQ items.
- Book link added to the main navigation and the footer Learn list. One line link from the home page and one from the Knowledge Hub. No other page was redesigned.
- Page styles are in src/assets/css/book.css, scoped under .bk and loaded only on this page through the new generic meta "css" hook in tools/build.mjs.
- Book and WebPage JSON-LD. No ISBN, price, offer, publication date or review markup, because none were supplied. No FAQPage markup.
- Purchase state: "Amazon link coming soon" shown as plain text. When the Amazon URL arrives, add the hero and closing buy buttons, update the FAQ and add Offer data only once verified.
- New social card src/assets/img/social/book-cover.png (tools/social.mjs). Sitemap, IndexNow list (36 to 37 URLs) and llms.txt updated.
- Author wording follows the About page (Dr.-Ing., Technical University of Munich, background in molecular genetics).
- New tools/test-book.mjs (36 checks), part of npm test.

## 26 Dec 2026: Assessment views (owner request, SEO, GEO and downloads)

- Four fictional example images in the layout the app uses (areas as cards, everyday experiences as rows, a 1 to 7 ease scale across, a frequency scale for the last area): General, ADHD, Autism and Dyslexia. The files are the app's own assets (assets/msp2), so the site and the assessment show the same blueprint.
- Placement: each condition page shows its own view above the scenario figure; How it works shows the General view in the contrasts section; Discover shows it compactly under the start button; the Visual Library has a new "Assessment views" category.
- Each view has a crawlable table of its five areas and 21 or 22 everyday experiences, so the image text is also page text. Area and item names were checked against the app catalogue (en-GB 0.30.0).
- Descriptive file names; PNG and PDF downloads with visible buttons; 600 and 1200 px WebP for the page; alt text, caption, ImageObject schema and image sitemap entries under the landing page; Pinterest copy in the registry.
- New macro `{{imgapp:ID}}` (and `{{imgapp:ID:compact}}`), new tests in tools/test-images.mjs (80 more checks).
- Not published: the Giftedness example. Five of its item names (for example "Grasping new concepts") are not in the app catalogue, so the image has to be reconciled with the app first. The Autism and Giftedness explainer infographics are also held: both carry garbled words inside the image.
- Autism is 1012 px wide, as in the app; the others are 1600 px.

## 26 Dec 2026: Footer rearranged (owner request, UX, SEO and GEO)

- Four columns of similar length (Discover, Learn, Community, About) instead of five with an orphaned Information group. All 34 footer links are kept; none added or removed.
- FAQ moves into Discover. Privacy, Terms and Accessibility move to a legal row. The four condition examples sit on one line under Examples by condition.
- One full-width block for the disclaimer, copyright and legal links (the divider no longer stops at the third column). Copyright text is larger.
- A "Discover my profile" button in the brand block, same destination as the header button.
- Columns are native details elements: open in the HTML, so crawlers and visitors without JavaScript see every link; site.js collapses them on phones and keeps them open and unfocusable as buttons on larger screens.
- Footer headings are no longer h2 elements, which removes four empty-looking headings from every page outline.
- New test tools/test-footer.mjs (26 checks), added to npm test.

## 26 Dec 2026: Align the site with the assessment (V2-57 and V2-58 names, owner decisions of 26 Dec 2026)

- Document names follow the application: My Spiky Profile, My combined discovery report, My Energy Plan, My Environment Guide, How to work with me. My Operating Profile is shown as "Not yet available", as in the application, instead of "In a later release".
- The homepage gains "Beyond your profile" (My energy, My environment, My learning, My reports), using the application's own wording. How it works and Discover describe the five explorations, the optional tools and the documents available now.
- How it works defines a contrast (a pair of answers three or more points apart) and explains the broken line for varies, not applicable and missing answers.
- Privacy wording no longer says "no usage statistics". It says that optional usage statistics, only if the visitor allows them in the application, count steps and document types and never answers, results or notes. Checked against the application privacy notice version 2.7 (23 Dec 2026); the discovery "checked" date is 2026-12-26. The new wording is on How it works, Discover and the FAQ.
- The tests-compared guide and its hub entry follow the same names. llms.txt lists How it works.
- Visual Library title shortened to 56 characters (the contract title was 71). Recorded deviation from the build contract.
- Report previews are unchanged and are captioned as the early December design. Previews of the redesigned documents are a separate step.
- No application, assessment, scoring, report, consent, analytics, robots, canonical or redirect change.

## Image SEO and visual discovery (22 Dec 2026, assessment untouched)
- Seven existing reviewed figures now have a visible standard image next to their interactive version (compact preview, width and height, lazy loading, webp srcset at 600 and 1200 where generated, descriptive alt, caption, View full-size image and Download image links): homepage, definition page, examples guide and the ADHD, autism, dyslexia and giftedness pages. Three more concepts (blank worksheet, completed worksheet, ease versus effort) were already shown as images and are reused. Data: src/content/image-assets.json.
- New /visual-library/ (title, H1 and introduction from the contract; six categories, only those with published assets are shown; one footer link). Social card added. The existing Visual Library section on /what-is-a-spiky-profile/ is unchanged.
- Sitemap: image entries are now also generated from the images the rendered main content actually shows (adds the two profile images on the gender and adaptation guide), plus the homepage entry. Visual-library previews are not listed. ImageObject added for the new previews on their primary landing page. No licence is stated.
- docs/seo/image-registry.json and .csv (112 PNGs: size, checksum, URL, figure, pages, sitemap status, rights wording), docs/seo/IMAGE-BACKLOG.md (fifteen deferred concepts with draft wording and approval gates). tools/test-images.mjs (231 checks). IndexNow test now expects 36 URLs.
- Not changed: assessment, scoring, reports, robots policy, canonical URLs, redirects, CI, analytics, consent. No Pinterest script, tracking or third-party embed.

## Community final iteration (22 Dec 2026, DRAFT unchanged)
- Contact form fix: netlify.toml CSP had form-action 'none', so browsers blocked every submission and no thank-you appeared. It is now form-action 'self'. The form also shows an inline thank-you ("Thank you for getting in touch. We will review your message and reply if appropriate.") through community.js, and an error with a LinkedIn fallback if sending fails. Without JavaScript the native post goes to /impact/thanks/. Name, contribution type and organisation are optional; email, message and the privacy-read checkbox are required; honeypot and 1,500-character limit kept. Release gate: community.contactForm in site.config.json. Set it to false and the form, the thanks page and every form mention in the privacy notice and FAQ are removed at build time and replaced by the LinkedIn line. Privacy notice v1.2 (legitimate interest, no consent box); needs owner and legal review.
- Events: rich cards with abstract cover art (WebP 480, 800 and 1200), three event-detail social cards, exact per-event titles and descriptions, outcome bullets, no language shown, local status refresh from ISO timestamps (no network) that moves ended sessions to Past sessions and removes the register button. Past detail pages say Past session and drop offers.
- Landing: status strip, exact short answer, four-step journey (Discover, Learn, Connect, Contribute) with status badges, 101 panel wording, founder section with portrait and non-clinical disclaimer.
- Founding: new lead, notice, CTAs, equal-card label and note, new first FAQ, duplicate notices removed. Roadmap: neutral planned stages with sub-labels, Available separately strip, Where are we today, neutral social card. Impact: Purpose beyond profit copy, no logo, not certified or endorsed by B Lab.
- Tests: test-events.mjs now 24 checks. Not changed: assessment, scoring, Stripe, Supabase, APIs, prices, tax logic, robots.txt, giftedness package.

## Community Round 2: free live sessions, SEO and GEO (21 Dec 2026, DRAFT unchanged)
- Three public Maven sessions (13, 21 and 25 January 2027, free, online via Zoom, 60 minutes) are published independently of the founding campaign and of community.backend. Data lives in src/content/community-events.json and is validated at build time (the build fails on a missing field, an invalid time or a non-https link). Each session has a card, a compact preview on /community/ and its own crawlable page at /community/events/<slug>/ with Event structured data (VirtualLocation, offsets, host, free offer, registration URL). The list page carries ItemList. Cancelled, rescheduled and past states are explicit. LinkedIn IDs stay pending and are never shown or mapped by order.
- /community/events/ now leads with the sessions (new H1, intro, CTA, six visible answers and Knowledge Hub links) and keeps the Spiky Circle example as a separate, planned experience. The empty state is gone.
- /community/: new hero copy and CTAs, event preview strip, 101 panel wording, a founder bridge sentence. /community/founding-members/: one short proposed offer above the prices, visible tier labels changed to Founding membership, Additional support and Greater support (slugs and product IDs unchanged), capacity shown once, the total only in the budget table, a link to the free sessions while the campaign is closed. /community/roadmap/: What we test and What must be true before we move on for each phase, public sessions shown as a separate activity, Last updated. /impact/: Planned label on each commitment, closing report line, B Corp wording.
- Exact titles, descriptions and Open Graph text for the five routes. Distinct 1200 x 630 social cards for the landing page, events, roadmap and commitments (the founding card is unchanged).
- New: optional contact form for people who want to contribute to the cause (Netlify Forms, honeypot, consent box, no function and no script) on /impact/, thank-you page /impact/thanks/ (noindex), LinkedIn link. The privacy notice (v1.1) and the FAQ answers about forms are updated.
- Tests: tools/test-events.mjs (17 checks: DRAFT, empty, upcoming, cancelled, rescheduled, past, end-instant boundary, validation, JSON-LD, sitemap). IndexNow test counts 35 URLs. Not changed: assessment, scoring, Stripe, Supabase, APIs, migrations, prices, tax logic, robots.txt, the giftedness package.

## Community redesign: five pages (21 Dec 2026, DRAFT unchanged)
- Editorial rewrite of /community/, /community/founding-members/, /community/events/, /community/roadmap/ and /impact/ from the Community Redesign brief, with the supplied wording. New hero "Different minds. Shared discoveries.", fictional concept photograph (alt text and caption as supplied, local responsive WebP), a spiky polyline motif (six varied patterns), an inline 24px line icon set, three reassurance chips, a planned-experiences card grid, a 101-dot capacity illustration (neutral, not a progress claim), a roadmap journey strip and commitment cards with planned evidence.
- Founding members: equal membership experience. The Patron-only and Champion-only conversations are removed, tier copy replaced, key terms placed before the tiers, six FAQ answers replaced. DRAFT shows the draft notice and the roadmap link. The proposed terms summary stays in a template shown only when the server reports TEST or LIVE. In LIVE the heading and CTA read "Choose your founding membership" and the dots fill from the verified confirmed count. PAUSED, CLOSED and unavailable states use the supplied wording.
- No dead registration links: the interest section on the founding page and the events page, and the roadmap suggestion link, render only when community.backend is true. In DRAFT with backend false there is no form, no counter, no checkout control and no network call.
- Events: a data file (src/content/community-events.json) renders an event card only when every field is confirmed. No event is invented. Three LinkedIn event links supplied by the owner are held in "pending" until their details are confirmed.
- Roadmap phase labels come from site.config.json community.phases (all "planned").
- Not changed: APIs, migrations, Stripe, Supabase, prices, caps, tax logic, assessment privacy, charter, contribute, purpose and checkout pages, other routes. Tests: hub test expectations for the contribute link, IndexNow and community tests pass.

## Community pillar and 101 Different Minds founding campaign (21 Dec 2026, inactive by default)
- New pages: /community/, /community/founding-members/, /purpose/, /impact/, /community/charter/, /community/roadmap/, /community/contribute/, /community/events/ (indexable) and /community/checkout/success/ and /community/checkout/cancelled/ (noindex, reached only by the payment provider redirect). Copy from the approved implementation brief, verbatim in English. Navigation item "Community" with five links, footer column "Community", homepage section "Different minds. Shared discoveries." before the final discovery invitation. Two illustrative photographs (hero and peer circle) with the caption "Illustrative image.", responsive WebP, and two social cards.
- Server code, inactive: five zero-dependency Netlify Functions (community-status, -interest, -checkout, -order, -webhook) over shared logic in netlify/community-lib, a SQL migration (supabase/migrations, NOT applied) and tests. The campaign mode lives in the server environment variable COMMUNITY_MODE and defaults to DRAFT. In DRAFT no payment control, no counter and no form is shown, nothing is charged and nothing is stored. site.config.json community.backend is false.
- Not changed: assessment, scores, scientific texts, Knowledge Hub content, discovery flow and its Neurodisruptors destination, share controls, privacy notices, robots.txt, redirects. The only changes on existing pages are the new navigation item, the footer column and the homepage section.
- Header: the main navigation gets slightly smaller type and tighter spacing from 52 rem so five items fit on one line without overlapping the button.
- Tests: IndexNow URL count 24 to 32, hub test expectations updated for the new navigation, new tools/test-community.mjs (22 tests, in npm test) and tools/test-community-sql.mjs (17 tests against a local Postgres, run by hand, not in npm test). No live checkout, no Stripe test mode and no Supabase project were used.

## Gender guide graph corrections (English only, 14 Dec 2026)
- The six charts of /guides/gender-masking-and-adaptation/ (ADHD age at recognition, autism odds ratios, conditions, four energy patterns, daily energy, profile before and after adaptations) are rebuilt with numeric SVG geometry. Each bar, whisker, dot and line point is placed from its value on a fixed axis, so a stylesheet width rule or a print engine can no longer stretch bars to equal length or collapse axis labels.
- ADHD age: shared zero baseline, 0 to 25 years axis, labelled "Mean age (years)". Autism: dot and whisker plot with a reference line at 1 and a 0 to 6 axis. Conditions: 0 to 7 axis. Four patterns: one 0 to 7 scale for all bars, every bar labelled with its value, panels stack on mobile. Line charts: ticks 1 to 7, category labels beneath their points, visible markers, y-axis labels, legend on the profile chart; on narrow screens they scroll sideways instead of overlapping labels, and print at full width.
- Hidden data tables, captions, references and chart positions are unchanged.
- Two illustrative Spiky Profile figures added from the existing ADHD (Alex) and dyslexia (Jordan) profile assets, with descriptive alt text, a values table, downloads and the requested captions: "An illustrative ADHD Spiky Profile" in the ADHD section and "An illustrative dyslexia Spiky Profile" in the dyslexia section.
- Not changed: article prose, references, exercises, navigation, canonical URL, redirects, robots.txt, other guides. CSS added to src/assets/css/editorial.css.

## Neurodivergence in women and men (expanded leadership guide, English only, 14 Dec 2026)
- /guides/gender-masking-and-adaptation/ now carries the complete expanded leadership guide (My_Spiky_Profile_Expanded_Leadership_Guide.pdf, 21 pages) verbatim and in its order: introduction and four dimensions, personal perspective, sections 01 to 11, the two evidence pages, practice pages (energy inventory, rhythm, non-negotiables, worksheet, spiky profile), relationships, the two leadership pages and the 22 references with DOI links.
- Six charts recreated as responsive HTML and SVG in the site palette (ADHD age at recognition, autism odds ratios, conditions, four energy patterns, illustrative day, profile before and after adaptations). Values and captions as in the PDF; each reads as text and the line charts carry a hidden data table.
- Worksheets and reflection prompts: tables, fill-in lines, the three non-negotiables and the adaptation map print cleanly.
- English only: the de, es and fr versions are no longer built and redirect (301) to the English guide (netlify.toml). No hreflang cluster, sitemap lists the English URL only. Their download files and social cards stay in the repo, unlinked.
- Metadata: new title, description, breadcrumb, 25 min reading time, Article citations for the 22 references, English social card re-rendered. Every anchor of the previous English versions still resolves.
- Not changed: other guides, assessment, privacy, counting, feedback, robots. Tests: 34 hub and 22 IndexNow tests pass (IndexNow URL count 27 to 24).

## Gender, adaptation and invisible effort (editorial release, 14 Dec 2026)
- The guide at /guides/gender-masking-and-adaptation/ (and /de/, /es/, /fr/) is replaced in place by "Neurodivergence in women and men: recognition, adaptation and invisible effort" and its three translations. Same URLs, self-canonicals, hreflang cluster, published date (13 Dec) and author; modified 14 Dec. Copy from MSP_Gender_Editorial_Claude_Contract.pdf and the handoff files, verbatim (`research` in src/content/gender-adaptation.json). Description: the first paragraph, cut at a complete sentence within the build limits.
- Scientific gate: all 22 DOIs and the article's claims checked against accessible primary sources (claim-level check while building, not an independent scientific review). One sentence per language is withheld (`research.withheld`): reference [14] covers sensory and emotional overexcitability only, not uneven cognitive profiles. Reference [14] stays in the bibliography as supplied.
- Figures: the four supplied figures per language, unaltered (SVG with PNG fallback), after the ADHD, autism identification, invisible cost and research representation sections, with the contract source captions, the adjacent paragraph as accessible description and label and value pairs from the figure itself as alt text. Each downloadable as PNG, SVG and PDF (PDF with caption and site address, `tools/export-gender-figures.cjs`). ImageObject per figure and image sitemap entries in every language.
- Article: linked contents (in the page language, labelled by the title), reading time from the article copy (220 words a minute; English through `meta.readMinutes`), numbered citations including [n,m] and [n–m] with backlinks, 22 references with DOI links, CTA to https://neurodisruptors.com/my-spiky-profile/ in every language (replaces the localized /de/, /es/, /fr/ addresses, which do not exist on neurodisruptors.com), links to the four Understand your mind pages on the English guide. Text column 760 px on desktop.
- Removed with the old copy: the visible FAQ and its FAQPage, the comparison and case-composition figures in the article (their download files stay). Every anchor of the 13 Dec article still resolves (old ids placed at the matching sections).
- Knowledge Hub: unchanged position (navigation entry below Scientific evidence, Scientific research category after Foundations); GUIDE-16 title updated in the inventory; social cards re-rendered with the new title.
- Not changed: assessment, discovery, privacy, counting, feedback, sharing, robots, msp-v2 and neurodisruptors. Tests: 34 hub and 22 IndexNow tests pass.

## Gender & neurodivergence (final research article, 13 Dec 2026)
- The guide at /guides/gender-masking-and-adaptation/ (and /de/, /es/, /fr/) is replaced in place by the final article "Neurodivergence in women and men: what science knows and what remains unknown". Same URLs, canonicals, hreflang cluster and published date; all earlier anchors kept (old section anchors now point to the matching section). Copy from MSP_Gender_Research_Final_Claude.pdf, verbatim, in `src/content/gender-adaptation.json` (`research`).
- Knowledge Hub: new category "Scientific research" (GUIDE-16 moved out of Everyday life), navigation entry "Gender & neurodivergence" directly below Scientific evidence, hub feature updated, feature on the Scientific evidence review (section 6), footer link renamed.
- Article: linked bracket citations with backlinks from the bibliography (seven DOI references), visible FAQ (nine questions) with FAQPage in all four languages, Article with `citation`, breadcrumb Home > Guides > Scientific research. Byline shows Published and Updated; no review is claimed.
- Illustrations: the supplied localized PNGs (autism prevalence case composition, visible performance concept) with alt text from their labels, visible captions and download links; the earlier comparison diagram is kept, the three-layer diagram is no longer shown (its files and anchor remain). The English guide now has the EN DE ES FR language links.
- Social cards: new title and navigation description per language. Tests: navigation labels updated. 22 IndexNow and 34 hub tests pass.
- Not changed: homepage section, /faq/, perspective-page links, discovery, privacy, counting, feedback, robots. No V2-35 content.

## Gender, masking and adaptation (editorial release, 13 Dec 2026)
- New canonical guide GUIDE-16 in four languages: /guides/gender-masking-and-adaptation/ (en-GB, x-default) and /de/, /es/, /fr/ versions. Exact owner-approved copy from `src/content/gender-adaptation.json`. Self-canonical per language, reciprocal hreflang, Article and BreadcrumbList, FAQPage on DE, ES and FR only (questions visible there).
- Homepage section after "Two things can be true", Knowledge Hub feature, link on the four perspective pages, footer link, four new /faq/ questions and two merged ones (45 to 49, all anchors kept).
- Two local SVG diagrams (comparison and three layers) with localized labels and accessible text, downloadable as SVG and PNG in four languages.
- Build: optional page language, og:locale, hreflang alternates, FAQPage node and localized "opens in a new tab" note; description limit 200 for the localized guide pages; hub shell can omit References.
- Social cards: one 1200 x 630 card per language (`tools/social.mjs`), built only from the approved title, caption and alt text; rendered with `tools/export-adaptation.cjs`.
- Tests: IndexNow URL count 23 to 27, guide inventory 15 to 16, the DE, ES and FR guide pages checked for their localized header instead of the English navigation; the DE, ES and FR pages follow the GUIDE-16 indexing gate and stay out of the preview sitemap. 22 IndexNow and 34 hub tests pass.
- No change to the discovery, privacy, feedback, counting, robots or AI crawler permissions. No V2-35 content.

## Reopening (My Spiky Profile 0.17.1 public beta)
- `site.config.json`: `discovery.paused` set to false. Every discovery entry point on all 25 pages (homepage, navigation, footer, guides, /discover/, preview dialog) again reads its normal label and links to https://neurodisruptors.com/my-spiky-profile/, the new public beta. The pause note on /discover/ is gone. `pausedLabel` and `pausedNote` stay in the config, unused, for a future pause.
- No change to titles, descriptions, canonicals, robots, hreflang, structured data, sitemap or the file set (built and compared page by page). The "Coming soon" entries in the guides inventory are about unpublished guides, not the discovery, and are unchanged.
- Tests: 22 IndexNow and 34 hub tests pass. Browser check (Chromium, local build): no pause wording, preview dialog button reads "Discover my profile", no script errors.
- Uploaded only after the new assessment is live and verified on neurodisruptors.com.
- Website corrections (owner-approved section C, 11 December 2026, plus the privacy-consistency items MSP-8 to MSP-11): My Operating Profile and How to work with me are shown as following in a later release (discover, how it works, report previews, homepage cards, FAQ, test comparison guide); the descriptions of what happens to answers now match My Spiky Profile 2 (local record, no usage statistics, optional feedback with Netlify data, 90 days); privacy links go to the current notice at https://neurodisruptors.com/my-spiky-profile/#privacy (`discovery.privacyUrl`). Titles, descriptions, canonicals and robots unchanged on all 25 pages.

## Launch pause (8 Dec 2026)
- New explorations on neurodisruptors.com are paused while the next generation of My Spiky Profile is built; that page carries the only launch notification form. This site adds no form or list.
- `site.config.json`: `discovery.paused`, `pausedLabel` and `pausedNote`. While paused, every primary button to the discovery keeps its address and reads "My Spiky Profile: coming soon"; the footer link and the preview modal button (`src/assets/js/site.js`) read the same; `/discover/` shows the pause note above its button.
- Tests: the two "no Coming soon text" checks of the guides hub and Guide 04 except the pause label. 22 IndexNow tests and 34 hub tests pass.
- At launch: set `discovery.paused` to false and restore "Start your discovery" in `src/assets/js/site.js`.

## Stage 41 (social sharing)
- Audit of every built page: metadata complete and absolute; live homepage image verified byte-identical to the repository (1200 x 630 PNG, image/png). Probable cause of the weak preview: small logo and thin graph at LinkedIn display size plus platform recompression and caching. Not proven on LinkedIn itself.
- Cards: logo 64 px, subtitles 30 to 34 px, larger homepage radar and headline. New cards for Guide 04, examples guide, Guide 09, guides hub, About and FAQ. Guide 02 headline updated.
- Metadata: og:image and twitter:image versioned with ?v=41, og:image:secure_url added, Article pages use og:type article with article times and author. Guide 09 card sent with X-Robots-Tag noindex. Homepage now has its own social title and description (new ogDescription field); the SEO title and description are unchanged. Other SEO titles, descriptions, canonicals, structured data, sitemap, robots and indexing approvals untouched.
- Tests: new Stage 41 metadata test (all pages, image dimensions, versioning, generic card limited to utility pages).
- Outstanding: manual platform checks (LinkedIn, Facebook, Pinterest, X, WhatsApp, Telegram, iMessage, Slack, Teams, Threads).

## Stage 40 (Guide 04 release)
- Guide 04: new optional section in chapter 1 before "Choose activities from your real life": intro, "Where do I start?" answer, how to use the examples, four expandable recognition cards (ADHD-related, autistic, dyslexic, giftedness with uneven ease), a nine-row vocabulary table, the transition text, a skip link and a contents entry (the guide template now lists h3 headings marked data-toc). About 720 visible words without the figures.
- Graphs reuse the existing fictional profile datasets from tools/profile.mjs (Alex, Sam, Jordan, Taylor) through four new guide figures with the existing ease scale, alt text, accessible tables and Download, Cite and Share controls. Figures renumbered 1 to 8 in page order. The gifted example is not labelled twice-exceptional.
- Sources: Hull 2017 verified and added; Hupfeld 2019, Buckle 2021, Carroll 2025 and Foley Nicpon 2011 reused for the specific statements made. Brief terms not supported at abstract level (phonological processing, cognitive stimulation, working memory as ADHD evidence) were simplified or omitted. Kirby 2025 unchanged as expert commentary.
- Indexing: tools/release-indexing.mjs --pages create applied under the owner's authorisation in the Stage 40 brief. Guide 04 is approved and indexable with Article and BreadcrumbList JSON-LD, sitemap and image sitemap entries. New meta description. robots.txt untouched (all crawlers allowed, no training rules). Guide 09 stays noindex.
- Tests: the Stage 32 guard test now uses Guide 09 as its unapproved subject; the IndexNow tests count 23 URLs; new Stage 40 test.

## Stage 39 (Guide 09 V2)
- Guide 09 revised from the consolidated brief: new H1, SEO title "Why Do Simple Tasks Feel So Hard? | MySpikyProfile" and the supplied meta description; short answer and a new Figure 1 (complexity is not experienced difficulty) before the first section; Figure 2 now a single iceberg of five hidden demands; Figure 3 a four-quadrant start and sustain map; Figure 4 separates capability from the four experience lenses; Taylor chart is Figure 5 (same data and two series, export checked inside the viewBox).
- New section 4, what neurodivergence research tells us (ADHD, autism, dyslexia, giftedness and twice-exceptionality, plus sleep and other contributors), each claim worded to what the source supports. Friction point section now ends in a light cream grid of four suggestions. Kirby handwriting example added as expert commentary.
- Eight sources added to references and the source register with full citation, findings, limits, access status and verification date: Willcutt 2005, Faraone 2021, Hupfeld 2019, Buckle 2021, Carroll 2025, Lonergan 2019, Foley-Nicpon 2011, Lim and Dinges 2010. Brief claims not supported at the access level reached were softened or omitted (see docs/STAGE-39-GUIDE-09-V2.md).
- Indexing unchanged: Guide 09 stays noindex, outside the sitemap, no JSON-LD, until the owner approves the final text. No crawler or training permission touched.
- Tests: Guide 09 test extended. About navigation and the for-coaches professional development section were already on main.

## Stage 38 (Stage 36 closure and Guide 09)
- Stage 36 closed: M1 confirmed applied; Kirby 2026 paraphrase reduced to the supported sentence (the brief's second sentence is not supported by the original and is omitted); approval wording is "editorially accepted; references checked", never peer-reviewed or scientifically approved.
- Indexing released with tools/release-indexing.mjs for the hub, essential, scientific evidence, comparison and examples guides (owner's conditional approval, checks passed). Guide 04 not released: its V2 text postdates that approval and has open author items.
- Guide 09 /guides/why-difficult-things-feel-easy/ added: hypothetical opening, short answer before the first figure, three conceptual diagrams (HTML and CSS), repaired Taylor chart reusing the examples data with both series, FAQs, editorial method. No link to or promise of Guide 11. Noindex, owner approval false.
- Sources: Diamond 2013, Ryan and Deci 2000, Steel 2007 and Sirois and Pychyl 2013 added to the references and source register with method, limitations, supported claim, access status and verification date; Shenhav, Doyle, NICE NG87 and Kirby 2025 checked against the stated claims.
- Four example figure PNGs re-rendered (Stage 37 legend fix).
- Navigation: About restored in the main navigation (desktop and mobile), after For professionals; existing About page and URL reused. About already links to mulfinger.com, kuma.partners and neurodisruptors.com (canonical destinations checked: non-www for mulfinger and neurodisruptors, www for kuma.partners).
- /for-coaches/: new dark PROFESSIONAL DEVELOPMENT section before the final call to action (training and future certification, no accreditation claimed, no landing page), with the verified LinkedIn profile link (new config link linkedinSven).
- Tests: indexing assertions updated for the released pages; Guide 09 test added.
- Outstanding: owner approval of Guide 09 text and Guide 04; external validators and submissions after deployment; see docs/STAGE-38-RELEASE.md.

## Stage 37 (Guide 04 V2)
- Guide 04 restructured as understand yourself, protect your energy, see other perspectives, adapt and consolidate (sections 1 to 7), keeping the same URL, metadata, noindex state and approval controls.
- Short answer and worksheet buttons now sit above the graph and contents. New HTML and CSS framework diagram (four dimensions, labelled as the author's own framework, not a validated assessment).
- Duplicate linear graph removed from the body (Figure 1 serves the linear view; its downloads remain). Figures renumbered 1 to 3. Context comparison legend collision fixed in the figure code, so exported SVG and PNG files change too.
- Six new A4 worksheets, each printable and fillable: good days and demanding days, energy reflection, my non-negotiables, Through Your Eyes, understanding how others operate, how to work with me. Built by tools/make-modules.py.
- Resource library: RES-02 now carries its existing worksheet files (fixes the contradictory In preparation label); RES-06 and RES-07 reused; RES-08 to RES-11 added. The public hub lists only resources that have a file.
- Tests: Stage 37 test added; resource count test updated.
- Outstanding: owner approval for indexing; visual check of PDFs in a desktop reader; confirm four-dimension wording against the book; source gaps in docs/STAGE-37-GUIDE-04-V2.md.

## Stage 36 (editorial approval and indexation readiness)
- Scientific review: correction M1 applied (narrative review statement; accurate verification statement; updated 2026-12-07).
- Kirby 2021, 2025 and 2026 checked against author-supplied printouts; examples guide adds a labelled personal account.
- Comparison: Do-IT price corrected (£99 per licence, VAT not stated); two serial commas removed; providers re-checked.
- Source register, references, guides.json blockers updated; docs/STAGE-36-ACCEPTANCE.md and docs/SEO-GEO-MONITORING.md added.
- Indexing NOT applied: awaiting owner final approval.

## Stage 35 (production verification, usability and acceptance)
- Status: ready for upload, not deployed. Baseline: main at 63ce6db. Production check found Stage 34 absent (GitHub main and the latest Netlify deploy are still 63ce6db and the new URLs return 404), so this ZIP carries Stage 34 and Stage 35 together and supersedes the Stage 34 ZIP. Report: docs/STAGE-35-ACCEPTANCE.md.
- Done: prominent worksheet download buttons near the top of Guide 04; radar ring numbers moved clear of the axis numbers; fillable worksheet entry, save and reopen tested; the digital plotting limit stated on the page and in the fillable PDF; figure Download, Cite and Share tested on both guides; acceptance table for the Hub and five articles; indexing release script prepared and not applied (tools/release-indexing.mjs); all-approved copy checked for canonicals, JSON-LD, sitemap and unchanged robots.txt and llms.txt.
- Indexation status: unchanged. All six guide pages noindex, follow. No crawler or training permission touched.
- Outstanding: Kirby 2025 and 2026 paraphrases not verifiable by me; Gemini reviews not available; owner visual check of the PDFs; owner approvals; Rich Results Test, Search Console and Bing.
- Next steps: upload, verify production, your approvals, then one consolidated indexing release. No new articles yet.

## Stage 34 (GUIDE-03 and GUIDE-04, worksheets and Kirby integration)
- Status: ready for upload, not deployed. Baseline: main at 63ce6db. Both guides are published for editorial review as noindex, follow, self-canonical, without JSON-LD and outside the sitemap. Indexing waits for owner approval. Report: docs/STAGE-34-EDITORIAL-REPORT.md.
- Done: GUIDE-03 Spiky Profile examples (six fictional profiles, ten figures, values table, qualitative comparison, Taylor settings comparison) and GUIDE-04 How to create your own Spiky Profile (starter bank, five lenses, Alex worked example, linear and radar views, two hypothetical contexts). Thirteen figures with SVG, PNG, CSV and on-page data tables, with compact versions for phones. Printable four-page A4 worksheet and a fillable PDF (46 fields) with a plain-text alternative on the page. Five new references (SHIFFMAN-2008, ZELL-KRIZAN-2014, KIRBY-2021, KIRBY-2025, KIRBY-2026). Kirby (2021) added as labelled expert commentary to the essential guide and the scientific evidence review. Hub, landing page and navigation updated.
- Source status: Kirby 2025 and 2026 not independently verified, Kirby 2008 and Kirby and Judge 2018 not verified and not cited.
- Tests: Stage 34 block added to tools/test-hub.mjs. 30 hub tests plus the IndexNow tests pass.
- Outstanding: author answers (activity count, Taylor and Alex-hypothetical values, Kirby paraphrases), PDF reader checks, owner approval, then one consolidated indexing release.

## Stage 33 (Editorial approval and search publication, part 1)
- Status: ready for upload, not deployed. Baseline: main at 2c8bc69. Stage 32 was verified live first. Indexing is NOT activated: it waits for your decision on docs/STAGE-33-EDITORIAL-APPROVAL.md and then goes out in one release.
- Done: provider verification (Squirrel Coach and Spiky Minds both exist and were kept, NeurodiversAtSea and Exceptional Individuals re-read, Exceptional Individuals no longer described as free, free tool count now four). Section 13 of the comparison rewritten as "About My Spiky Profile: ownership, purpose and limits", neutral and without the promotional ending. Navigation: condition entries now read ADHD example, Autism example, Dyslexia example and Giftedness example, the footer reads Examples by condition, and each entry switches to the dedicated guide by itself once GUIDE-05 to GUIDE-08 are published. Editorial approval document and the GUIDE-03 brief written (docs/knowledge-hub/GUIDE-03-BRIEF.md).
- Editorial approval status: all four pages reviewed, none approved. Recommendations: hub approve, essential guide approve, scientific review approve with change M1, comparison approve.
- Indexation status: unchanged from Stage 32. 17 pages indexed, the four guide pages noindex, follow.
- Tests: new test for the condition navigation (labels, and the switch to a published guide). One Stage 31 label assertion updated. 22 and 24 tests pass.
- Outstanding: your approval decisions, M1 correction (applied on approval), optional O1 and O5, unverified library references (APA, IDA, Cleveland, Harvard, Grant 2009, Doyle 2017, five key-only records), validators and Search Console and Bing steps that need your access.
- Next steps: you reply with approvals, then one consolidated release enables indexing, structured data, sitemap entries, image release and IndexNow, with verification of canonicals, headers and links. GUIDE-03 is not started.

## Stage 32 (SEO, GEO and publication readiness)
- Status: ready for upload, not deployed. Baseline: main at 4ffbd5b. Full audit: docs/STAGE-32-SEO-GEO-AUDIT.md.
- Done: indexing now rests on three states (public status, approval, indexing). `indexing: index` is ignored and the build fails unless `approval.owner` is true. All four priority pages ship unapproved, so all stay noindex, follow, self-canonical and out of the sitemap. Page titles changed to the Stage 29 wording without the brand suffix (44 to 48 characters). Structured data for approved pages: Organization defined where referenced, Article image, ImageObject dimensions, hub as CollectionPage with ItemList. Figure noindex headers are generated into public/_headers from the approval state and the four netlify.toml blocks were removed. NICE NG87, NICE CG142, NAGC 2019 and NAGC 2E re-checked on 2026-12-07 and the NAGC 2E citation now carries August 2026.
- Unchanged: robots.txt, llms.txt, AI crawler and training permissions, all other pages, URLs, redirects.
- Tests: one new hub test (guard, per-page approval, figure headers, hub schema), two old assertions updated (new comparison title, generated headers). 22 and 23 tests pass.
- Editorial approval status: none of the four pages is approved. Blockers are listed per page in guides.json and in section 5 of the audit.
- Indexation status: 17 pages indexed and in the sitemap, 4 guide pages noindex, 13 guides not built.
- Outstanding: your approval per page, structured data validation on a live approved page, Core Web Vitals and Search Console baselines, unverified library references (APA, IDA, Cleveland, Harvard), Bing, Gemini and Perplexity guidance not re-verified.
- Next steps: approve pages in the recommended order, one release per page. Do not start GUIDE-03.

## Stage 31 (Navigation and Knowledge Hub refinement)
- Status: ready for upload, not deployed. Baseline: main at 6204d1a. No URL, canonical, robots, sitemap, llms.txt or structured data change (all 22 pages compared against a baseline build). The three articles keep indexation as set in Stage 29.
- Done: header rebuilt as Spiky Profiles, Knowledge Hub, For professionals and the Discover my profile button, driven by publication state so no link can reach an unpublished page. Footer regrouped (Spiky Profiles, Knowledge Hub, Professionals, Information; Our perspective moved to Information). Hub page: no article numbers, no Published badge, no Coming soon entries, the pair presented as two complementary ways in with reciprocal links, the assessment comparison in its own band, a topics block for ADHD, autism, dyslexia and giftedness, and an Explore all guides list that grows as guides are published. The internal 15-guide inventory is unchanged. Related guides inside an article show published guides only.
- Fixed: on phones, tapping a second menu while one was open closed the whole menu (found in testing, present before). Added ArrowDown, ArrowUp, Home and End in menus.
- Docs and tests: docs/NAVIGATION-STAGE-31.md (previous and proposed navigation, route mapping, behaviour). Three new tests (navigation and orphans, articles and reciprocal links, keyboard). One old hub test replaced because it required Coming soon entries.
- Outstanding: How to read your profile and Everyday life and work have no published page, so neither is in the menu yet (they appear on publication of GUIDE-13 and the first everyday guide). Spiky Profile examples points to the examples section of the hub, which is a noindex page. The hub and the three articles stay noindex until you approve. Stage 29 items listed under Stage 30 are still open. Real-browser checks were Chromium only.
- Next steps: upload the packages, verify the deploy, then finish Stage 29. Do not start GUIDE-03 until asked.

## Stage 30 (Logo: vertical six-node identity)
- Status: ready for upload, not deployed. No indexing, robots.txt, sitemap or crawler change. Details: docs/BRAND.md.
- Done: new vector master (tools/make-logos.py), canonical files myspikyprofile-logo, -logo-white, -symbol, -favicon, social icon 1024, favicons 16/32/48/180/192/512. Header, footer, figures, download SVG and PNG exports, social cards and the worksheet PDF regenerate from the one master. Header height is unchanged.
- Stage 29 content included in the same ZIP: reference and DOI check of ten references (checked 2026-12-06), Schretlen DOI added, Do-IT price wording corrected, provider basis notes tightened.
- Bing investigation: home page shows Discovered but not crawled in Bing Webmaster Tools. 12 production checks run, no technical fault found, five checks (Bingbot-specific response, Netlify security rules, Bing verification and property, IndexNow responses, DNS) need owner action. Report: docs/seo/BING-INVESTIGATION-STAGE-29.md. No SEO configuration changed.
- Colour: production orange #D45B2C kept. The brief quoted #D45125.
- Release packaging rules (80 files per ZIP, upload order, paused publishing for multi-package releases) are now in README and tools/package-release.mjs.
- Upload: delivered as several ZIP files of at most 80 files each because GitHub's browser upload accepts 100 files. Baseline for the packages is main at cee4bcd (identical to 32b7b6f). Two files are deleted by hand: src/downloads/same-outcome-different-cost-two-colleagues.png and src/downloads/six-methods-for-exploring-cognitive-profiles.png.
- Outstanding: Stage 29 titles, shared-figure image controls, crawler documentation and per-article release decisions are not finished. Squirrel Coach and Spiky Minds remain unverified. Bing home page status Discovered but not crawled needs the owner checks listed in docs/seo/BING-INVESTIGATION-STAGE-29.md.
- Next steps: upload all packages, confirm the deploy, then finish Stage 29 (titles, shared-figure image controls, crawler notes, per-article release decisions). Indexing stays off until you approve each article. Do not start GUIDE-03.

## Stage 28 (Release audit: SEO, GEO and AI discoverability)
- Status: audit only, not deployed. No indexing, robots.txt, sitemap or crawler-permission change. Full report: docs/seo/RELEASE-AUDIT-STAGE-28.md. New read-only tool: tools/seo-audit.mjs.
- Indexing status: hub and the three guides stay noindex, follow, pending your explicit approval. Blockers: Stage 27 not deployed, no recorded editorial approval, GUIDE-02 providers partly unverified, hub figure images without X-Robots-Tag, Search Console and Bing verification not visible in the repository.
- Crawler policy: robots.txt allows all user agents including training crawlers. Unchanged. Decision needed from the owner.
- Global link policy (included in this stage): tools/external-links.mjs runs in the build on every generated page, so articles, tables, the finder table and future guides inherit it. Every external http(s) link (Neurodisruptors, Mulfinger and Kuma Partners count as external) gets target="_blank" and rel="noopener", an accessible "opens in a new tab" note and, in running text only, the existing icon. Header, footer, navigation and tables get the accessible note without an icon. Existing rel tokens (for example noreferrer on share links) are kept, nothing like nofollow is added. Internal links, chapter anchors, mailto and links with a download attribute are untouched. Plain anchors in static HTML, so no script is needed and the CSP is unaffected. Build check "link policy" fails the release on a violation. Test: 18 hub tests including 269 external links across all pages.
- Outstanding: 269 external anchors counted in this build; an anchor created by hand in a script is not covered, none exist today.  Downloads keep their download attribute (245 download anchors, none altered); the click-through of a download inside the closed Download menu was not exercised in the browser, only the attribute was checked.
- Next steps: upload Stage 27, resolve the blockers, then approve indexing per page. Do not start GUIDE-03.

## Stage 27 (GUIDE-02 improvements)
- Status: ready for upload, not deployed, no live URL. GUIDE-02 stays noindex, follow, outside the sitemap, same permanent URL. This ZIP is cumulative since origin/main e4416ce and supersedes the Stage 26 ZIP.
- Titles: H1 "2026 Spiky Profile Tests and Assessments: Free and Paid Tools Compared", SEO title, navigation title, social title and meta description as briefed. Breadcrumb, hub entry, Article headline and social card updated.
- First screen: shorter intro, short answer, overview counts generated from assessment-providers.json (entries, free online tools, approaches), ownership disclosure before the comparison.
- Table: stays inside its grid column (min-width 0, local horizontal scroll, sticky first column). The chapter sidebar only appears from 75rem and collapses to the "In this guide" disclosure below. Verified by bounding boxes at 320, 390, 768, 1024, 1280 and 1440 (before: overlap at 1280 and 1440; after: none). Charcoal header, alternating white and ivory rows, orange provider links, price labels, same treatment for every provider.
- Finder: question selector, free-only filter, quick filters (free tools, paid profilers, professional assessments), visible count, Reset, accessible empty state, keyboard and focus tested. No-JS table is complete.
- Provider facts re-checked against search extracts of provider pages (not opened in full, nothing purchased). Removed or qualified: Do-IT one hour and £99, Genius Finder £45 note, five-point scale and certifications, Cognassist 30 to 40 minutes, 26,000 learners and PATOSS, Exceptional Individuals clinical review. Three providers could not be found and are marked not verified. The claim "reviewed during preparation" and the 2026-12-06 review claim were rewritten to say exactly what was done.
- Provider sources are listed separately from the scientific literature with status, date and basis. Bibliography aligned to the article column, larger type, hanging indents.
- Figure 01 "Six methods. Six different questions." rebuilt as six equal icon tiles with no numerals and "Complementary approaches, not a ranking." Figure 02 "Same outcome. Different cost." rebuilt with grouped qualitative segments (observed performance in neutral grey, subjective experience separate). New file names spiky-profile-six-assessment-methods and spiky-profile-performance-effort-energy-comparison (SVG, PNG, CSV, JSON). All hub exports now carry "Source: myspikyprofile.com".
- Draft image protection: X-Robots-Tag noindex headers in netlify.toml for the two GUIDE-02 figure files. Remove on approval. No image sitemap entry before approval (tested). With indexing switched on in a temporary copy, Article, BreadcrumbList and two ImageObject nodes appear and no Product or rating markup.
- Social card guide-assessments redrawn with icons instead of numerals.
- Tests: 17 hub tests. Browser checks in Chromium only (Firefox and WebKit not available here).
- Known issue, unchanged: spiky-charts.js style attributes blocked by the production CSP.

## Stage 26 (Visual intelligence, graph accessibility, image SEO)
- Status: ready for upload, not deployed. No indexing change: the guides stay noindex, so no hub figure enters the image sitemap or JSON-LD yet. This is tested with indexing switched on in a temporary copy.
- Six figures corrected. Figure 1 uses the existing plot layout on desktop (labels apart from the plot, numbered 1 to 7 scale, gridlines) and a numeric-scale rows layout on mobile. Figure 2 gains a static side-by-side version with mean, range and population standard deviation. Figure 3 gets a vertical numeric scale and distinct markers. Figures 4 and 6 become qualitative three-segment indicators, because inline-style bar widths were blocked by the production CSP and every bar rendered at full width. Figure 5 is a diagram with operating conditions as the frame, labelled as an unvalidated author-developed framework.
- One source of truth: tools/figure-specs.mjs holds data, wording, statistics, alt text and citation. It feeds the on-page figure, the standalone SVG, PNG, CSV and JSON files and the registry (docs/figures/registry.json, generated by tools/figure-registry.mjs). Figure inventory: docs/figures/FIGURE-INVENTORY.md.
- Every hub figure has a takeaway, data table, standalone image (crawlable img with alt and size), expandable Method and limitations, and the Download, Cite and Share bar with CSV and JSON links. Citations cover the illustration only. Scientific sources stay in the guide's reference list.
- Tests: 16 hub tests (statistics recomputed, assets present, source keys verified in the register, no inline style or script in figures, image sitemap and ImageObject with indexing on, none with indexing off). Browser checks at 320, 390, 768, 1024 and 1440 px in Chromium: no overflow, no axe violations. Firefox and WebKit were not available.
- Known issue, not changed: spiky-charts.js writes style attributes for SVG font sizes, which the production CSP blocks. Review before indexing.
- Not built: /visuals/ pages (architecture is prepared in the registry only). Licence is a placeholder for the owner.

## Stage 25 (GUIDE-02)
- Status: ready for upload, not deployed. GUIDE-02 "Spiky Profile Tests and Assessments: The 2026 Guide" is published at /guides/spiky-profile-tests-compared/ (existing route kept), noindex, follow, with a canonical, no sitemap entry and no JSON-LD until its `indexing` is set to `index`.
- Comparison table built from one data file (src/content/hub/assessment-providers.json). The table is complete without JavaScript. An optional finder (question and free-only filter, live result count, empty state) is unhidden by editorial.js. Order is never changed and every provider stays reachable.
- New figures: six complementary methods (equal weight, numbers are identifiers) and same outcome, different cost. Meter widths use classes, because the CSP forbids inline styles. No inline script is used.
- Hub: 13 guides remain Coming soon. Social card guide-assessments added.
- Provider facts are as supplied in the master text and were not independently re-verified (see docs/knowledge-hub/RESEARCH-GAPS.md).
- Not built: the editorial hero image (owner artwork needed).

## Stage 24
- Status: ready for upload, not deployed. Knowledge Hub opens with GUIDE-01 in two editions: Essential guide (/guides/complete-guide-to-spiky-profiles/) and Scientific evidence review (/guides/spiky-profile-scientific-evidence/), plus the hub at /guides/. The Guides menu item is active.
- Both articles are live but noindex, follow, with a self-referencing canonical, no sitemap entry and no Article or BreadcrumbList JSON-LD until indexing is set to "index" per edition (see docs/knowledge-hub/WORKFLOW.md).
- The other 14 guides appear as a title plus Coming soon in plain text. No link, page, sitemap entry or structured data. Their URLs return 404.
- New reader choice at the top of both articles, collapsible contents on narrow screens, and six new conceptual figures (tools/hub-figures.mjs) next to the existing interactive graphs. All figure data is invented and labelled.
- Two new social cards. Master texts implemented without rewriting; corrections are logged in docs/knowledge-hub/RESEARCH-GAPS.md.
- Tests: 12 hub tests (tools/test-hub.mjs) cover the 14 inert entries, reader choice, figures, noindex and the publish and indexing switches.
- Not changed: the other guides, robots.txt, crawler permissions, assessment, scoring and research environments.

## Stage 23.1
- Status: ready for review, not published. GUIDE-01 is in review. Production output is unchanged until the owner publishes.
- Baseline: origin/main c2d2b7c, whose tree is identical to the Stage 22 commit cba9a14.
- Progressive publication: a production build now turns a link to an unpublished guide into plain text, leaves unpublished guides out of related guides, hides unpublished guides, empty categories, the resource shelf and the matching menu items on the public Guides page, and links the featured guide and question list to published pages. The preview keeps the full linking plan. Links appear on their own when a target is published. The earlier release check against broken links is unchanged. New test builds a throw-away copy with only GUIDE-01 published.
- Source register: src/content/hub/source-register.json (master) and docs/knowledge-hub/SOURCE-REGISTER.md. Two new verified references (SHENHAV-2017, DANG-2020). DELPHI-2025 volume and pages added. Twenty lost sources are recorded as unverified and are not cited.
- GUIDE-01 rewritten with a definition before the hero graph, a verified account of where the term comes from, measured versus self-reported information, the neurodivergent groups, the five-part conceptual perspective (labelled as not validated), limits, how to explore, when to seek assessment and an author disclosure. No professional observations are attributed to the author. Documents in docs/knowledge-hub/guide-01/.
- Radar dimness at 320 px: no rendering defect. The graph, legend and controls fade in on entry (about 0.3 s for the view switch, longer for the scroll reveal) and the screenshot was taken during that fade. Settled opacity is 1 at 320, 390, 768 and 1280 px, with reduced motion on or off, and axe reports no contrast violations after the reveal. Nothing was changed in the graph. The duplicate scale sentence in the example profile caption was removed.
- Preview protection: the effective build is the single [build] block, which produces the production site (no guides unless published) in any Netlify context. Netlify still reports no password or SSO protection, so a preview would be public if it carried draft content, and it does not. Owner actions: confirm repository visibility is private, and after uploading confirm that the draft guide URLs return 404.
- Not changed: the other fourteen guides, robots.txt, crawler and model-training permissions, assessment, scoring and research environments.

## Stage 22
- Status: ready for review, not published. The fifteen guides exist as first drafts in src/guides/. GUIDE-01, 02, 03, 04 and 11 are in review and the other ten are drafting. None is approved. Production output is unchanged: none of them is built into public/.
- No visual redesign. Existing header, landing page, article template, graph components and publishing architecture are reused. One shared figure rule added in editorial.css so the effort scale does not overflow by 1 px at 320 px inside guides.
- Radar view in the example profiles no longer repeats the scale. The scale appears once in the direction line and the caption keeps the disclaimer.
- Preview protection: Netlify reports no password and no SSO, so the deploy-preview and branch-deploy contexts were removed from netlify.toml. Drafts are viewable only in the local preview build. tools/test-hub.mjs now asserts that no preview context exists, that drafts are built only into public-preview/ and that production contains no unapproved guide and no guide URL in the sitemap.
- Guide meta now sets schemaType Article. When a guide is published it gets Article (author linked to the existing Person node) and BreadcrumbList markup, a canonical URL, index and follow, and a sitemap entry. Checked on a throw-away copy with one guide marked published.
- New docs/knowledge-hub/RESEARCH-GAPS.md. EDITORIAL-INVENTORY.md regenerated.
- No new references were added. A second set of sources is listed in RESEARCH-GAPS.md as still to be re-verified.
- Tested in Chromium only. axe: no violations on the landing page and eight guides at 320, 390, 768 and 1280 px, no horizontal overflow, keyboard path through the hero, question links and example tabs confirmed at 320 px.

## Stage 21
- Status: ready for review, not published. The Knowledge Hub exists only in the preview build. Production output is unchanged except for one homepage author link.
- Flagship landing page at /guides/ (hero with the signature Spiky Profile graph, question routes, featured complete guide, three fictional example profiles with Linear and Radar views, Capability/Effort/Energy/Environment section, three category sections, resource shelf, author and editorial principles, final call to action).
- Reusable guide template with a non-indexed demo article at /guides/preview-article/.
- Editorial inventory of 15 guides and a seven-resource library in src/content/hub/ (no PDFs, no download buttons). Docs in docs/knowledge-hub/: ROUTE-MAP.md, EDITORIAL-INVENTORY.md (both generated by tools/hub-docs.mjs) and WORKFLOW.md.
- Preview mechanism: GUIDES_PREVIEW=1 node tools/build.mjs writes public-preview/. All hub pages are noindex, have no canonical, are outside the sitemap and show a preview bar. Preview robots.txt disallows everything. netlify.toml sets the deploy-preview and branch-deploy contexts only. Production is unchanged and the production Guides menu stays off.
- Homepage: discreet Dr. Sven Mulfinger link to /about/ in the existing credibility paragraph.
- New tools/test-hub.mjs, wired into npm test.
- Tested in Chromium only (Firefox and WebKit could not be installed here). axe: no violations on landing and article at three widths.

## Stage 20
- Global header rebuilt: Understand menu with descriptions, For professionals link, one Discover my profile button, About moved to the footer and the author link on the Medium card, sticky 76 px header, accessible menus (click, tap, keyboard, Escape), calmer mobile menu. Guides menu built but hidden until `guides.status` is `public`.

## Stage 19
- Custom 404 page with the supplied copy and illustration (WebP, 3:2, plus a 768 px variant), two columns on desktop and a single column on mobile. Still noindex, outside the sitemap and served with a real 404 by Netlify. No analytics added.

## Stage 18
- Homepage signature graph rebuilt: new `plot` linear layout with a label column and a separate plotting area (no label-line collisions), numbered 1 to 7 scale with direction and a marked midpoint, dominant orange profile, thin grey dashed comparison, supplied wording, refined Linear / Radar control and "Show comparison", "Understanding this graph" disclosure, data table restored, lighter panel shadow, 42 / 58 hero columns.
- Motion: one-time draw-in of the orange line, comparison fade, 0.24 s view fade. Static with no JavaScript, reduced motion and print.
- Radar: same renderer and data, single shared legend, scale direction line.
- Medium article card on /about/, /what-is-a-spiky-profile/ and /research/ (with the non-peer-reviewed note), Article structured data linked to the existing Person. Cover image not reused, existing graphic used instead.
- Linear export legend names aligned. Social metadata and image unchanged and verified against the live site.
- Changed: `tools/build.mjs`, `tools/wave.mjs`, `tools/graphics.mjs`, `spiky-charts.js`, `editorial.css`, three pages and `index.html`.

## Stage 17
- /faq/ rebuilt as a searchable, six-topic educational reference with 45 questions (supplied Oxford English wording), expandable answers in the initial HTML, stable descriptive anchors, per-answer sharing and "Copy link to this answer", four embedded existing figures, a medical partnership callout, "An answer worth sharing" and the existing Discover CTA.
- All 27 earlier questions map into the 45; their `faq-all-N` anchors still resolve. Four answers keep useful earlier details as a second paragraph.
- FAQPage structured data identical to the visible content, enforced by a build check. New title and description. Specific FAQ links added on research, how it works, the explainer and the template page.
- Social sharing: investigated with live evidence, no defect found, no change made, `fb:app_id` not added. Live previews are untested.
- New: `src/content/faq-library.json`. Changed: `tools/build.mjs`, `tools/graphics.mjs` (`uidSwap`), `editorial.css`, `editorial.js`, `src/pages/faq.html`, four narrow link edits.

## Stage 16B
- /what-is-a-spiky-profile/ rebuilt as ten chapters: hero, Shapes, Effort, Energy, Conditions, Action, Visual library, Limits and FAQ, Sharing, Discovery. Visible prose fell from 1,785 to 1,161 words (-35 percent), with the detail moved into native disclosures. Title, canonical, H1, meta, structured data, sitemaps and social cards are unchanged.
- Hero: one interactive figure, Radar first (`data-default-view="radar"`). `?view=linear` selects Linear, `?view=radar` still works, the canonical stays clean. 40/60 split, one toolbar, the fictional even comparison is a switch (off by default). The old hero radar and the Shapes copy of the same dataset left the reading flow; their anchors (`#fig-circular-radar-chart`, `#same-average`) stay as zero-size targets and `#fig-even-vs-spiky` is now the hero figure.
- Shapes: same-average strip with both arithmetic means shown (4.0 each, from the existing source values), Even / Spiky / Compare and the shared-average switch unchanged, "Explore the research" disclosure with the Schretlen citation and its limits.
- Effort: figure and slider reworked (five qualitative steps, "The result stays the same."), share moment ("Does this remind you of someone?"), "Why effort can be hidden" disclosure holding the existing explanation, `#ease` and the hidden-effort figure.
- Energy: the four quadrants are native radio buttons (no JavaScript needed), selected example beside (desktop) or below (mobile) the matrix, border and tick as the selected indicator. Duplicate vertical selector removed. The Venn diagram sits in "Both can be true"; deep links open it.
- Conditions: page-specific copy (the homepage keeps its 16A wording), 400 ms morph (shared chart code, so the homepage conditions chart also moved from 420 to 400 ms).
- Action: connected Yourself / Others framework, expandable cards, "Explore the Non-Linear Operating System" disclosure linking to the verified framework page.
- Visual library: gallery of the six existing resources plus the existing hidden-effort and energy-matrix figures; radar and hidden effort featured; Explore, Download (SVG, PNG, Portrait) and Share per card. Two new 1200 px WebP thumbnails. No new indexed images, no URL changes.
- Limits and FAQ: six native disclosures with the brief's wording, no new FAQ schema; the full assessment answer stays at `#assessment-profile`.
- Sharing strip (WhatsApp, LinkedIn, Email, Copy invitation; "Share this page" uses the device share sheet, or copies the invitation) and a single-CTA final strip.
- Shared code: `tools/build.mjs` (hero, matrix, action, library, sharing macros), `spiky-views.js` (default view), `spiky-charts.js` (400 ms), `editorial.js`, `site.js` (copy invitation), `editorial.css`.

## Stage 16A
- Homepage restructured as a discovery journey: hero, recognition, understanding, conditions, reports, trust, final invitation. Desktop width up to 1280 px on the homepage only. Linear stays the default graph view, Radar stays available. Datasets, scale, activity order and figure ids are unchanged.
- Hero: new lead and microcopy, 45:55 layout, four-line headline at wide desktop. The full health guidance sits in an expandable note.
- Recognition: new copy, selected state "This resonates with me", a one-time message and the "Explore my Spiky Profile" button after the first selection, and a visible share block ("Does this remind you of someone?"). Nothing is scored, stored or shared about the selection.
- Understanding: the two sparklines became two equal, aligned graphs (relatively even, dashed grey; spiky, solid orange) from the existing comparison data, with a table and descriptions. New module `tools/compare.mjs`. Narrow screens stack the two graphs with their own label columns.
- Conditions chart: label placement now also avoids the Natural reference line (wrap width, side, sideways shift and a short leader line are searched deterministically). State transition shortened to 420 ms, line draw to 800 ms.
- Reports: homepage variant of the shared report component (`{{reports:home}}`), a layered composition with the first report dominant and the descriptions on the right; stacked on mobile. How it works keeps its own layout.
- Trust section moved below the reports, two editorial columns on cognitive blue, no white cards. Final invitation with a decorative radar and line (aria-hidden) and a secondary "Discover it together" share.
- FAQ: three questions added or merged (diagnosis, feeling unwell, where to seek a professional assessment). The assessment answer names Dr Andreina Mendez and links to andreinamendez.com. No medical reviewer, no new structured data.
- Not changed: titles, descriptions, canonicals, social cards, sitemap, image sitemap, downloads, CTA destinations, other pages.

## Stage 15
- Four interactive educational Spiky Profiles (ADHD Alex, autism Sam, dyslexia Jordan, giftedness Taylor) from one reusable component: Linear (default) and Radar views of the same six activities, Scenario A, Scenario B and Compare, a visible 1 to 7 scale direction, an expandable table, scenario-aware radar, and Download, Cite and Share. Fictional values from the Stage 15 brief, labelled as such on every graph.
- The earlier qualitative figures (fig-activation-engagement and the other three) stay on the pages, unchanged, as secondary "simpler view" illustrations. Their ids and image URLs are preserved.
- Perspective pages: existing sections became native expandable chapters (full text stays in the server HTML); links to a chapter id open it.
- Homepage: larger dark gradient hero panel, "Two things can be true." recognition cards with restrained depth, and a full-width "Same mind. Different conditions." chapter. Datasets unchanged.
- How it works: connected journey "From curiosity to understanding." replaces the duplicate step selector; steps 3 and 4 are marked optional. One shared report component ("Three ways to understand yourself better.") with layered previews on the homepage and How it works.
- For professionals: split hero with the existing report and card previews, compact use cases, larger resource previews. About: new H1, larger portrait, one ecosystem section "One idea. Different applications." Understand your mind: 2 x 2 perspective entry points with decorative miniatures, clinical and inclusive perspectives below.
- Chart renderer: opt-in comparison-aware label placement (cmpAware). Eight new image assets (linear and radar per profile) with registry, alt text and image sitemap entries.
- Not changed: /what-is-a-spiky-profile/ layout, legal pages, datasets, CTA destinations, canonicals, titles and descriptions, social cards.

## Stage 14
- Homepage meta description updated; the homepage hero now says the personal discovery experience continues on Neurodisruptors.com, and the homepage links the free template. Title and CTA destinations unchanged.
- Explainer opening definition rewritten (uneven pattern, not exclusive to neurodivergent people). New Q&A "Is this the same as a cognitive assessment profile?" on the explainer (anchor #assessment-profile), in the FAQ and summarised on the research page.
- Research page: Wilson (2024) meta-analysis (PMID 37779387) added as reference 6 with finding and limitation. ADHD and autism pages gained a short group-level note with the same citation, no diagnostic implication.
- Structured data: one Person node with the stable id https://mulfinger.com/#sven-mulfinger (sameAs: LinkedIn, mulfinger.com), referenced as Organization founder, Article author, ImageObject creator and About page subject. No AI-specific markup.
- About page: visible ecosystem sentence linking Neurodisruptors.com.
- Share block "An insight worth sharing." on the ADHD, autism, dyslexia and giftedness pages (neutral per-page wording) and "Understanding starts with a conversation." on the template page. No new storage, no personal data in share URLs.
- Social cards, image URLs, sitemap, figures and downloads untouched.

## Stage 12
- Editorial design system rolled out to all public pages through one shared CSS and JS layer (templates: acquisition, educational, professional and resource, calm legal).
- Sticky chapter navigation on research and for-coaches.
- Fixed the four matrix quadrant label-content-name-mismatch findings and a 1px overflow at 768px.
- Reveal motion extended to section intros, steps and cards; off for reduced motion, no JavaScript and legal pages.

## Stage 11
- Added the Linear view / Radar view control to the homepage and What is a Spiky Profile figures (one dataset, two views).
- Added reusable radar module `tools/radar.mjs` and `src/assets/js/spiky-views.js`.
- Added radar SVG and PNG downloads, image sitemap and ImageObject entries.
- Redesigned the home, what-is-a-spiky-profile and hidden-effort social cards.

## Stage 10
- Editorial redesign of What is a Spiky Profile.
