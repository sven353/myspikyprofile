# myspikyprofile.com

The public website for My Spiky Profile, part of the Neurodisruptors initiative by Dr. Sven Mulfinger.
A static website with no database, no accounts, an optional contact form (Netlify Forms, switchable with community.contactForm), no analytics and no tracking cookies.
The discovery experience itself runs on neurodisruptors.com; this site links to it from `/discover/`.
Launch pause (8 Dec 2026) ended with the reopening for the My Spiky Profile 0.17.1 public beta: `discovery.paused` is false and every discovery button links to https://neurodisruptors.com/my-spiky-profile/ again (see CHANGELOG). Setting it to true restores the pause labels.
Current stage: 41 (social sharing audit: larger logo and type on all cards, six new page-specific cards, versioned image URLs, secure_url and article metadata). Guide 04 is live and indexed; Guide 09 stays noindex. See CHANGELOG.md and docs/STAGE-41-SOCIAL-AUDIT.md.

## Release packaging (mandatory for every production update)

GitHub's browser upload accepts about 100 files, so releases are delivered as numbered ZIP packages.

- At most 80 files per ZIP, numbered `name-upload-1-of-N.zip`. `node tools/package-release.mjs <baseline-ref> <output-dir> <name>` builds them.
- Full repository-relative paths, no wrapper folder. Extract and upload the contents at the repository root. No Terminal, GitHub Desktop or folder merging.
- No `.DS_Store`, build output (`public/`), `node_modules` or manifests inside a ZIP.
- Each release states the file count per package, the target repository and branch, the baseline commit and the upload order.
- Deletions are listed separately and removed by hand in GitHub.
- Before delivery, the baseline tree plus all packages minus the deletions is compared with the release commit and must match exactly.
- For a release of more than one package, pause automatic publishing in Netlify before the first upload and resume it after the last package is uploaded and checked. Otherwise the site can deploy a half-applied release.

## Permanent ecosystem architecture

Decision of 4 December 2026. It applies to every future stage.

- myspikyprofile.com (this repository) is an organic acquisition website. Its job is SEO, GEO, SEM readiness, education and traffic. It explains the Spiky Profile, shows examples and perspectives, offers the free template and sends visitors on.
- neurodisruptors.com is the permanent home of the original Spiky Profile application, the discovery experience, the personal reports and the Non-Linear Operating System framework. The application is never migrated, duplicated, rebuilt or relocated to this site. Questions, scoring, reports and the discovery flow are never changed from here.
- Every primary call to action on this site goes straight to `https://neurodisruptors.com/my-spiky-profile/`. The address comes from `discovery.url` in `site.config.json`. The build rewrites buttons that point at `/discover/` and fails if one is left over while discovery is public.
- `/discover/` stays as an SEO landing page that sets expectations (cost, privacy, what it is not). It is linked from the footer and from text links, not placed in front of the application.
- Both sites may rank for Spiky Profile terms where their content serves different purposes. Each page keeps its own canonical URL. Never cross-canonicalise.
- Sharing destinations: invitations from this site point to `https://myspikyprofile.com/` (general educational invitation). The Neurodisruptors site is not modified from this project (owner decision of 4 Dec 2026): it stays a standalone site, so there is no invitation block after completion there and none should be added unless the owner asks. Only fixed text and public URLs are shared, never answers, scores, reports or identifiers.

## How it works

Netlify runs `node tools/build.mjs`. The build reads `src/` and `site.config.json`, writes the finished site to
`public/` and then runs release checks. If a check fails, the deploy stops and the live site stays as it is.
There are no dependencies to install. Node 20 or later is enough.

The checks stop the build when they find a broken internal link, a missing anchor, a page without exactly one
`h1`, a duplicate title or description, an em dash, any research, invitation or admin address, or a missing or
wrong IndexNow key file.

## Folders

| Path | What it holds |
| --- | --- |
| `site.config.json` | Central configuration: the discovery destination, every verified external link, the operator details |
| `src/pages/` | One file per page. A `<!--meta ...-->` block at the top holds the address, title, description and breadcrumb |
| `src/content/faq.json` | Homepage FAQ source. `"home": true` shows a question on the homepage. Superseded on /faq/ by `faq-library.json`, kept so every earlier question stays on file |
| `src/content/faq-library.json` | The 49 questions of /faq/ in six topics (45 until the gender and adaptation release of 13 Dec 2026). Each entry has a stable `id` (its anchor), the supplied answer `a`, optional depth `more` (HTML), optional `refs`, optional `fig` and `old` (the earlier `faq-all-N` anchors it keeps alive) |
| `src/content/references.json` | Sources cited on the educational pages, with the date each link was checked |
| `src/assets/css/site.css` | All styles. Design tokens (colours, type, spacing) are at the top |
| `src/assets/js/site.js` | Site script: mobile menu, submenu, FAQ accordion, copy citation, effort slider, matrix selection |
| `src/assets/js/spiky-charts.js` | Shared graph renderer and interaction (even vs spiky switch, Natural/Supported/Overloaded selector, Compare with Natural). Loaded only on pages that contain a wave graph |
| `src/assets/fonts/` | Inter, self-hosted, SIL Open Font License (licence file included) |
| `src/assets/img/` | Founder photograph, book cover, example report pages, logo and social image |
| `src/assets/img/brand/` | Logo master outputs, symbol, favicon, social icon (see docs/BRAND.md) |
| `src/downloads/` | High-resolution PNG versions of the downloadable graphics |
| `src/root/` | Files served at the site root: favicons, the web manifest and the IndexNow key file |
| `tools/build.mjs` | The build and release checks |
| `src/content/gender-adaptation.json` | (Since 14 Dec 2026 the guide is English only; see the expanded leadership guide section.) Owner-approved four-language copy (EN-GB, DE du, ES tú, FR vous) of the gender, masking and adaptation release. Use the strings exactly as stored. `research` is the article of 14 Dec 2026 (Gender, adaptation and invisible effort); `research.withheld` lists sentences kept off the page by the scientific gate |
| `tools/export-gender-figures.cjs` | Developer tool: PDF downloads of the article figures and the four guide social cards. The supplied SVG and PNG figures are never modified |
| `tools/adaptation.mjs` | Gender and adaptation: homepage section, guide body in four languages, the two diagrams (inline and downloadable SVG), Knowledge Hub feature, perspective-page link and the light localized header and footer of the DE, ES and FR guide pages |
| `tools/export-adaptation.cjs` | Dev tool: renders the eight diagram PNGs in `src/downloads/` from the built SVGs (Playwright). Run after a diagram change: `NODE_PATH=<playwright modules> node tools/export-adaptation.cjs` |
| `plugins/indexnow/` | Netlify build plugin that submits URLs to IndexNow after a production deploy |
| `tools/indexnow.mjs`, `tools/test-indexnow.mjs` | Manual submission tool and the tests for the IndexNow integration. Not used by Netlify |
| `tools/graphics.mjs` | Illustrative values and the non-wave illustrations (effort, hidden effort, matrix, Venn, dimensions, relationships) drawn as SVG |
| `tools/social.mjs` | Definitions of the 1200 x 630 social cards (SVG). `tools/export-png.cjs` renders them to `src/assets/img/social/` |
| `src/assets/img/social/` | The rendered social cards, one PNG per page plus two figure cards |
| `tools/wave.mjs` | Build-time wave graphs and their SVG exports. Loads `spiky-charts.js` so the pre-rendered SVG and the browser redraw are identical |
| `tools/export-png.cjs`, `tools/make-logos.py` | Developer tools that render PNGs and logo outlines. Not used by Netlify |

## Common changes

Change where "Discover my profile" leads: edit `discovery` in `site.config.json`. Every call to action points to
`/discover/`, and only that page links onwards. Set `"status": "closed"` to show the honest temporary page instead.
Never enter a research, invitation-only or admin address there.

Change a page: edit its file in `src/pages/`. Placeholders such as `{{figure:spiky}}`, `{{faq:home}}` and
`{{ext:ndFramework|Explore the framework}}` are filled in by the build.

Add a page: add a file in `src/pages/` with its own meta block (unique title and description). The sitemap updates
itself. Add it to the navigation or footer in `tools/build.mjs` if it should appear there.

Change a graphic: edit the values or drawing in `tools/graphics.mjs`. The page versions and downloadable SVGs update
on the next build. To refresh the downloadable PNGs as well, run on a computer with Node and Playwright:
`node tools/build.mjs && node tools/export-png.cjs && node tools/build.mjs`.

Preview locally: `node tools/build.mjs`, then serve `public/` with any static server.

## Copy rules

British spelling, no serial comma, no em dashes, sentence case for headings and buttons. My Spiky Profile is never
described as diagnostic, validated or psychometric. Illustrative graphs are always labelled as illustrative.
Educational claims cite their source in `src/content/references.json`.

## Deployment

1. GitHub: upload the contents of the release ZIP to the root of `sven353/myspikyprofile`, branch `main`.
2. Netlify: Add new project, Import an existing project, GitHub, `sven353/myspikyprofile`. The build settings come
   from `netlify.toml` (build command `node tools/build.mjs`, publish directory `public`). Deploy.
3. Domain: in the Netlify project, Domain management, add `myspikyprofile.com` and set it as the primary domain.
   Netlify adds `www.myspikyprofile.com` and redirects it to the primary domain. Netlify shows the DNS records to
   create at IONOS. HTTPS is issued automatically once DNS resolves.

Deploy previews and branch deploys are not indexed. Every page carries a canonical address on myspikyprofile.com.

## Book page (26 Dec 2026)

/book/ is src/pages/book.html with page styles in src/assets/css/book.css (everything scoped under .bk, loaded through meta "css"). Images are in src/assets/book/, the two reader PDFs in src/downloads/. The Amazon addresses are links.book (Amazon.com, used by the Buy on Amazon buttons and the About page), bookDe, bookEs and bookFr in site.config.json. The store line, the FAQ answer and sameAs in the Book JSON-LD read all four from there (src/root/llms.txt repeats it by hand). ISBN, price, Offer data and publication date are deliberately absent until supplied and verified. Tests: node tools/test-book.mjs.

## Community and 101 Different Minds (21 Dec 2026)

Status: built, inactive. Everything below ships in DRAFT. Nothing is live until the owner approves each gate in "Owner approval gates".

Routes: /community/, /community/founding-members/, /purpose/, /impact/, /community/charter/, /community/roadmap/, /community/contribute/, /community/events/ and the two noindex return pages /community/checkout/success/ and /community/checkout/cancelled/ (not linked, reached only from Stripe). Page sources are src/pages/community*.html, purpose.html and impact.html; dynamic blocks are macros in tools/community.mjs (`{{community:interest|ctx}}`, `progress`, `tiers`, `checkout`, `terms`, `home`). The script src/assets/js/community.js is progressive enhancement and does nothing unless `community.backend` is true.

Community redesign (21 Dec 2026): the five pages /community/, /community/founding-members/, /community/events/, /community/roadmap/ and /impact/ follow the Community Redesign brief. Extra macros in tools/community.mjs: `{{community:icon|name}}`, `spike|0..5`, `dots` (`dots|live` fills from the verified count), `phases`, `events`, `register|ctx`, `suggest`. Styles are the `cm-*` block at the end of editorial.css and use existing tokens. Events come from src/content/community-events.json (an event shows only when title, start, timeZone, format, language, host and url are all filled; entries under "pending" are never shown). `community.phases` in site.config.json sets the roadmap status labels. Registration and suggestion links appear only when `community.backend` is true.

Community Round 2 (21 Dec 2026): public free sessions are data, not code. Add or change a session in src/content/community-events.json (fields are listed in its `_help`); the build validates them, renders the cards on /community/events/ and the preview on /community/, creates /community/events/<slug>/ with Event JSON-LD and adds the page to the sitemap. Sessions move to "Past sessions" at their end time at the next build (the site is static: trigger a rebuild after the last session of a day if you want the list to update that day). Set `status` to cancelled or rescheduled (with `note`) rather than deleting. Add `language` only once verified, `linkedinUrl` only once the match is confirmed, `replayUrl` only if public. Tests: `node tools/test-events.mjs` (uses COMMUNITY_NOW to fake the clock). Social cards: community, community-events, community-roadmap, community-impact (tools/social.mjs; regenerate with the export script). The contribute-to-the-cause form is a static Netlify Form named `contribute-cause` on /impact/; enable form notifications in Netlify (Forms, Notifications) to receive submissions by email.

Flags (site.config.json `community`): `status` ("public" builds the pages, anything else removes them and the navigation), `indexing` ("index" or anything else for noindex), `backend` (false: no form, no status call), `ideaField` (false: the free-text idea field is not rendered). The campaign mode is deliberately not a site flag.

Server (netlify/functions/community-*.mjs, logic in netlify/community-lib/, schema in supabase/migrations/, NOT applied):
- COMMUNITY_MODE: DRAFT (default), TEST, LIVE, PAUSED, CLOSED. Unknown values mean DRAFT. Only TEST and LIVE allow checkout and public counters. TEST and LIVE data are separate pools, and a webhook event whose livemode does not match the mode is ignored.
- Environment variable names (values are never in the repo): COMMUNITY_MODE, SITE_URL, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, STRIPE_PRICE_MEMBER, STRIPE_PRICE_PATRON, STRIPE_PRICE_CHAMPION, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, COMMUNITY_IDEA_FIELD ("true" enables the idea text server side).
- Flow: the browser posts only a tier name and the terms confirmation. The server picks the fixed Price ID, reserves a place (paid plus unexpired holds against 71/20/10, serialised per tier in SQL), creates a Stripe-hosted Checkout Session and returns its URL. Payment truth comes only from the signed webhook (raw body, HMAC with 5 minute tolerance, event id stored once, amount, currency and session validated, mismatches quarantined, late payment on a full tier marked needs_refund, full refunds removed from counters). The return page polls an opaque reference and shows a state only.
- Data held (separate Supabase project, no assessment data): interest (email, context, topics, language, consent flags, notice version, optional idea), orders (opaque reference, tier, amounts, Stripe session and payment intent ids, email from Stripe, state, timestamps), Stripe event ids, an email outbox (no sender is wired, welcome and refund notices stay pending). RLS is enabled with no policies; only the service role calls the SQL functions. No assessment IDs, scores, reports or research links exist in any request, URL, log or analytics event.
- Limits to know: the per-client rate limiter is per function instance and best effort, so add an edge rate limit before LIVE. "netPaidCents" is paid minus refunds, before Stripe fees. Partial refunds are logged for manual handling, not counted as refunds.

Tests: `npm test` runs tools/test-community.mjs (22 tests, no network). `node tools/test-community-sql.mjs` starts a throwaway local Postgres and tests the migration (17 tests including 30 parallel buyers for the last two places). Neither exercises Stripe or Supabase themselves.

Owner approval gates (all open): seller identity and legal wording, tax and invoicing, review date and launch threshold, programme and support contact, brand tokens and translations (ES, FR and DE are not enabled), budget, Stripe live mode and deploy permission.

Rollback: set `community.status` to "closed" in site.config.json and redeploy to remove every Community page, the navigation item, the footer column and the homepage section; set COMMUNITY_MODE to PAUSED or DRAFT to stop checkout at once without a deploy. The migration only adds cm_* objects and can be dropped.

## IndexNow

Current stage: Stage 33 part 1 (editorial approval, baseline main 2c8bc69), ready for upload, not deployed. Indexing is still off and waits for the owner's decision on docs/STAGE-33-EDITORIAL-APPROVAL.md. Condition navigation entries are labelled as examples and switch to a guide when GUIDE-05 to GUIDE-08 are published. The comparison lists 12 entries with the verification state of each in src/content/hub/assessment-providers.json. GUIDE-03 brief: docs/knowledge-hub/GUIDE-03-BRIEF.md.
Current stage: Stage 32 (SEO, GEO and publication readiness, baseline main 4ffbd5b), ready for upload, not deployed. Indexing needs three things: status published, approval.owner true, indexing index (build fails otherwise; see docs/STAGE-32-SEO-GEO-AUDIT.md section 6 for the approval checklist). To approve a page: set approval.owner to true and indexing to index for its entry in src/content/hub/guides.json (hub landing page: guides.approval.owner and guides.indexing in site.config.json). Figure noindex headers are generated into public/_headers; do not add figure blocks to netlify.toml.
Current stage: Stage 31 (navigation and Knowledge Hub refinement, baseline main 6204d1a), ready for upload, not deployed. Stage 30 and the Stage 29 corrections are on main. Outstanding: the rest of Stage 29, the Bing owner checks, and no live page yet for How to read your profile or Everyday life and work. Next: upload, verify the deploy, finish Stage 29, then wait for per-article indexing approval. Navigation rules, route mapping and accessibility notes: docs/NAVIGATION-STAGE-31.md.

Bing crawl status and the checks run on 6 December 2026 are in docs/seo/BING-INVESTIGATION-STAGE-29.md.

IndexNow tells participating search engines (Bing, Yandex, Naver, Seznam and others) when a page is new, changed or
deleted. Google does not use it. The site stays fully static and the plugin has no dependencies.

The key file is `src/root/9b23ad85af874c2b99bc6e8bdcaa729e.txt`. It contains only the key and is served at
`https://myspikyprofile.com/9b23ad85af874c2b99bc6e8bdcaa729e.txt`. The key is public by design. The same key is in
`site.config.json` under `indexNow`, and the build fails if the file is missing, differs from the key, is listed in the
sitemap or is blocked by `robots.txt`. To rotate the key, change the file name, its content and `site.config.json`
together, and update the `for =` path of the key file rule in `netlify.toml`.

After every successful production deploy, the plugin in `plugins/indexnow/` does the following:

1. Before the deploy is published it reads the built sitemap and keeps only canonical, indexable pages (currently 15).
   The 404 page, noindex pages, non-canonical addresses, addresses with a query string and any research, admin or
   invitation path are never submitted. It also records what the live site serves at that moment.
2. After the deploy is live it waits until the new version is actually served, then submits to
   `https://api.indexnow.org/indexnow`, which shares the notification with all participating engines.
3. The first deploy that introduces the key file is the initial launch and submits all canonical URLs. Every later
   deploy submits only new URLs (not live before), changed URLs (the page differs from the previous live page, ignoring
   the asset version number) and deleted URLs (in the previous live sitemap, now gone and answering 404 or 410).

Deploy previews and branch deploys are skipped. The plugin runs after the deploy is published, so it cannot stop or
fail a deploy. Network errors, 429 and 5xx answers are retried up to three times. Every outcome is written to the
deploy log with the prefix `[IndexNow]` and to the deploy summary. Temporary Netlify environment variables:

| Variable | Effect |
| --- | --- |
| `INDEXNOW_DISABLE=1` | Skip IndexNow entirely |
| `INDEXNOW_DRY_RUN=1` | Do everything except the final request, and log what would have been sent |
| `INDEXNOW_FORCE_ALL=1` | Submit all canonical URLs on the next production deploy. Remove it afterwards |

If the automatic submission was skipped or failed (for example because the domain was not connected yet), run
`node tools/build.mjs && node tools/indexnow.mjs --submit-all` on a computer. It checks that the key file is live and
then submits every canonical URL. Without arguments, `node tools/indexnow.mjs` only lists what would be submitted.
Run `npm test` to run the IndexNow tests, which use local mock servers and never contact the real services.

## Neurodivergence in women and men (expanded leadership guide, 14 Dec 2026)

Since 14 Dec 2026 (graph corrections) the six guide charts are static HTML with inline SVG on numeric coordinates (`.lg-rows`, `.lg-plot2`, `.lg-lsvg` in `src/assets/css/editorial.css`), and the guide embeds the existing ADHD and dyslexia profile PNG and SVG downloads (`profile-adhd-illustration`, `profile-dyslexia-illustration`). Values are on the figures themselves; change them by editing the markup.

Supersedes the two releases below for the guide body. The English guide is static HTML in `src/guides/gender-masking-and-adaptation.html` (verbatim from the owner's final PDF; charts, worksheets and references inline, styles under `.lg-*` in `editorial.css`). It is English only: `tools/build.mjs` no longer builds the de, es and fr article pages and `netlify.toml` redirects them to the English URL. `research` in `src/content/gender-adaptation.json` still feeds the hub, the Scientific evidence feature, the social card and the citation metadata (en-GB); the de, es and fr copy is kept but marked retired.

## Gender & neurodivergence (final research article, 13 Dec 2026)

Supersedes the guide copy of the editorial release below, at the same URLs. The article copy is `research` in `src/content/gender-adaptation.json` (verbatim from the owner's final package); `tools/adaptation.mjs` renders it in four languages with linked citations, bibliography backlinks, the supplied illustrations (`src/downloads/autism-prevalence-review-case-composition-*.png`, `visible-performance-hidden-effort-concept-*.png`) and the visible FAQ. The guide sits in the Knowledge Hub category "Scientific research" (`tools/hub.mjs`), with a navigation entry below Scientific evidence and a feature on the Scientific evidence review (`{{adapt:evidence}}`). Sources were checked against titles and abstracts on 13 Dec 2026; this is not an independent scientific review and the page does not claim one.

## Gender, masking and adaptation (editorial release, 13 Dec 2026)

Separate editorial release from the build contract "MSP Gender SEO GEO Final Four Language Build Contract". Public editorial pages only: no assessment, privacy, feedback or counting change, no V2-35 content.

- Canonical guide, owned by this site (GUIDE-16, Everyday life): `/guides/gender-masking-and-adaptation/` (en-GB, x-default) with `/de/`, `/es/` and `/fr/` versions at the same path under the language prefix. Each language is self-canonical, the four carry a reciprocal hreflang cluster (en-GB, de, es, fr, x-default), Article plus BreadcrumbList structured data, and FAQPage only on the DE, ES and FR pages where the six questions are visible on the page. The EN guide links to the six answers on /faq/ instead (FAQPage stays on /faq/ only, no duplicate).
- This site has no locale system, so the DE, ES and FR guides are the only localized pages. They use a light localized header and footer (language switcher, discovery button, privacy and terms links that point to the English pages and are marked `lang="en-GB"`). The localized meta descriptions run to about 190 characters (exact approved copy), so the description limit is 200 for those pages only.
- Homepage section `#adaptation` right after "Two things can be true" (English only: there is no localized homepage). Knowledge Hub feature `#gender-and-adaptation` on /guides/, a guide link on the four perspective pages (/understand-your-mind/...), the footer Knowledge Hub link "Gender & adaptation".
- /faq/: four new questions and two merged into existing ones (the earlier answers stay in "more", every anchor is kept). 49 questions.
- Diagrams: local SVG drawn by `tools/adaptation.mjs` in the site palette (paper #F7F5F0, ink #222625, orange #B04A21, muted #59615D). Equal visible-performance bars, different illustrative effort, energy and adaptation bars, no numbers, no gender-coded colours. Downloads in `/downloads/` (SVG built, PNG in `src/downloads/`).
- Social cards: one per language (`src/assets/img/social/gender-masking-and-adaptation[-de|-es|-fr].png`), drawn from the approved strings only.
- Sitemap and IndexNow: the four guide URLs are in the sitemap; the existing IndexNow plugin submits them after the production deploy. Robots and AI crawler permissions unchanged.

## Stage 6: shared interactive graphs and explainer redesign

Stage 6, December 2026. Baseline: origin/main f98f719 (Stage 5, uploaded by the owner). Suggested commit message: "Stage 6: shared interactive wave graphs and explainer visual redesign".

### Completed
- The explainer (`/what-is-a-spiky-profile/`) is rebuilt as seven bands: charcoal (shapes), peach (effort), sage (energy), charcoal (conditions), blue (conversation), paper (limits and sources) and a rust closing call to action. Container about 1120px, two-column section heads, no sidebar.
- Even vs spiky graph: one wide plot with direct activity labels at peaks and valleys, a dashed midpoint and a labelled switch for the relatively even comparison line.
- Natural, Supported and Overloaded selector with an animated redraw (700ms, instant under reduced motion), a Compare with Natural toggle in the latter two states, and a legend, explanation and accessible table that follow the selected state. Arrow keys, Home and End move between the buttons.
- Narrow screens (under 700px) use a stable row layout with a label column. The homepage hero uses the same component in its compact row form. The homepage is not otherwise extended.
- Effort: hidden-effort diagram beside the slider on desktop, stacked on mobile, five qualitative levels, both outcome bars constant, no numeric effort.
- Energy matrix: the four quadrants are selectable, with a visible outline and fill and the example shown beside the matrix.
- Awareness: a 2x2 grid (Yourself and Others by Awareness and Regulation) with definitions and examples, replacing the circle diagram. NLOS detail sits in an optional disclosure with the three-dimensions figure.
- Figures for even vs spiky and operating conditions now have `page` set to the explainer, so ImageObject JSON-LD, the image sitemap and citation URLs resolve to `/what-is-a-spiky-profile/#fig-...` instead of the homepage. Ids, slugs and filenames are unchanged.
- All SVG and PNG downloads were regenerated from the same renderer, including the legacy my-spiky-profile-* aliases.

### Reused components and origins
- `src/assets/js/spiky-charts.js` is ported from the Neurodisruptors repository, `assets/js/spiky-charts.js` at main 784ce88 (wave and row layouts, label placement, line avoidance, polylines, tween, state selector). The header of the file records this.
- The graph design follows the Neurodisruptors redesign graphs G01 and G02 (`redesign/graphs.mjs`) and the interaction in `nd-graphs.js` and `nd-redesign.css`.
- Ported code and CSS only. No iframe, no screenshots, no scripts loaded from another domain. Neurodisruptors brand, fonts and data were not imported.

### Graph data decisions
- MySpikyProfile illustrative values are kept: Spiky [7,1,6,2,7,2,6,1], relatively even [4.2,3.8,4.5,4.0,4.3,3.7,4.2,3.9], Natural [6,2,6,2,7,2,6,1], Supported [7,4,7,3,7,4,7,3], Overloaded [4,1,3,1,5,1,4,1]. The same eight activities are used throughout.
- The grey line is a fictional comparison, not a population average or a neurotypical baseline. Neither shape is presented as better.

### File locations
- `src/pages/what-is-a-spiky-profile.html`: page structure.
- `tools/build.mjs`: figure builders `spikyFig`, `conditionsFig`, `relationshipsFig`; the `{{figure:spiky}}` (compact, homepage), `{{figure:spiky-wide}}` (explainer) and `{{figure:conditions}}` keys. The conditions figure is also embedded on the UYM pages and uses the shared component there.
- `tools/wave.mjs`, `tools/graphics.mjs`, `tools/figures.mjs`: graph generation and the figure registry.
- `src/assets/css/site.css`: Stage 6 blocks (`.fig-wave`, `.wv-*`, `.page-wis`, `.aw-*`) at the end of the file.
- `src/downloads/`: regenerated PNGs.

### Build and validation (performed on 4 December 2026)
- `node tools/build.mjs`: 17 pages, 129 files, all release checks passed.
- `npm test`: 22 passed, 0 failed.
- Rendered-browser checks in headless Chromium at 320, 390 and 1280px on the homepage and the explainer: no horizontal overflow, no axe violations (one contrast issue on the effort scale was found and fixed), no requests to other hosts, no localStorage, sessionStorage or cookies.
- Keyboard operation of the conditions buttons, reduced motion and no-JS content (all three condition panels and the tables visible, pre-rendered SVGs present) were checked.
- Exports were inspected visually after regeneration. The overview export was checked at full size; the other exports were generated by the same code.
- Regenerating PNGs: `BOOTSTRAP=1 node tools/build.mjs && node tools/export-png.cjs && node tools/build.mjs`, then restore the ADHD, autism and giftedness PNGs and the template PDF with `git checkout`, because they are not deterministic.

### Known limitations
- Not tested on real devices, with a screen reader or at true 200% browser zoom.
- In Supported and Overloaded the dashed Natural reference line can cross a label on the live graph. A 6px halo keeps the text legible.
- The legacy `spikyGraph` code in `graphics.mjs` remains only for the social image export.
- Citations in the Neurodisruptors ecosystem links and external references were not rechecked in this stage.

### Deployment
Extract the Stage 6 ZIP and upload its contents to the repository root of myspikyprofile on branch main. Netlify builds and runs the IndexNow plugin after the production deploy. No deletions are required.

### Next steps, in priority order
1. Review the live explainer on real phones and tablets, with a screen reader pass on the conditions selector.
2. Review the homepage hero and the UYM pages that embed the conditions figure, and decide whether they need Stage 6 treatment.
3. Add a visible reference-line label to the Supported and Overloaded graphs if the crossing labels bother readers.
4. Recheck external references and the date of last verification in `references.json`.
5. Remove the legacy `spikyGraph` code once the social image is redrawn from the shared renderer.

## Stage 7: SEO, GEO, social cards and sharing

Stage 7, December 2026. Baseline: origin/main 781971f (Stage 6, uploaded by the owner). Suggested commit message: "Stage 7: SEO titles, social cards and a shared sharing component".

### Completed
- Titles and descriptions rewritten for the search clusters below. The homepage, explainer and template use the titles recommended in the brief. The word test appears in titles and visible intros only next to the non-diagnostic wording; every description of a test page says it is not a diagnostic test.
- Perspective pages have unique titles that pair "Spiky Profile" with the topic and descriptions that mention a fictional example and that it is not a diagnosis.
- Thirteen social cards at 1200 x 630 (eleven pages and two figure cards). Every indexable page now has Open Graph title, description, URL, image, width, height, type and alt text, and Twitter/X large-image card tags (title, description, image, image alt). Pages without a card (FAQ, About, Accessibility, Privacy, Terms) keep the original `og-image.png`.
- One reusable sharing component: LinkedIn, WhatsApp with an editable message, Email, Copy link, native device sharing and Invite a friend. Plain links, no SDK, no widget, no tracking, no storage. The three link buttons work without JavaScript; native sharing and Copy link appear when the browser supports them. If copying fails the status line shows the link.
- Share this insight sits beside Download and Cite in the figure panel. It shares the public page address with the figure anchor. The hidden-effort, operating-conditions and even-vs-spiky figures also offer the matching social graphic as a download.
- Build release checks now also verify, per indexable page, that the og:image is an absolute URL on this site, exists and is 1200 x 630, matches twitter:image, has alt text and that og:url matches the canonical.
- Fixed while testing: the Stage 5 example headings on the perspective pages were h3 directly under the h1 (now h2), and muted text on terracotta bands had a contrast ratio of 4.3 once the download panels were open.

### Reused components and origins
- Figure registry (`tools/figures.mjs`, new optional `social` field), `downloads()` and the cite-copy pattern in `tools/build.mjs` and `site.js`, the Stage 6 graph renderer (`tools/wave.mjs`, ported from the Neurodisruptors `spiky-charts.js`), the logo group and colour tokens in `tools/graphics.mjs`, and the existing details and button styles in `site.css`.
- Social cards use the shared renderer and the unchanged illustrative datasets (SPIKY, EVEN and the three STATES). No new data.

### SEO keyword-to-page mapping
These are observed search suggestions, not verified volumes. No traffic, difficulty or cost figures are claimed.

| Search cluster | Primary page | Supporting pages |
| --- | --- | --- |
| Spiky profile test, free spiky profile test, spiky profile test online | `/` | `/discover/`, `/how-it-works/` |
| What is a spiky profile, spiky profile examples | `/what-is-a-spiky-profile/` | `/`, `/faq/` |
| Spiky profile template | `/spiky-profile-template/` | `/what-is-a-spiky-profile/` |
| Spiky profile ADHD | `/understand-your-mind/adhd/` | `/understand-your-mind/` |
| Spiky profile autism | `/understand-your-mind/autism/` | `/understand-your-mind/` |
| Spiky profile dyslexia | `/understand-your-mind/dyslexia/` | `/understand-your-mind/` |
| Spiky profile giftedness | `/understand-your-mind/giftedness/` | `/understand-your-mind/` |
| Spiky profile neurodivergence | `/understand-your-mind/` | the four perspective pages |

Titles now live: homepage "Free Spiky Profile Test | Discover How Your Mind Works", explainer "What Is a Spiky Profile? Examples & Interactive Graphs", template "Free Spiky Profile Template | Printable PDF & Example". Canonical URLs are unchanged and no page is canonicalised to the other domain.

### Social card inventory
All in `src/assets/img/social/`, defined in `tools/social.mjs`, rendered by `tools/export-png.cjs`.
- `home.png` (/), `what-is-a-spiky-profile.png`, `how-it-works.png`, `understand-your-mind.png`, `adhd.png`, `autism.png`, `dyslexia.png`, `giftedness.png`, `spiky-profile-template.png`, `for-coaches.png` (For professionals), `discover.png` (the /discover/ entry page).
- Figure cards: `hidden-effort.png` and `operating-conditions.png`. The even-vs-spiky figure reuses `what-is-a-spiky-profile.png`.
- The perspective cards use fictional illustrations and the line "There is no single ... profile". To change a card edit `tools/social.mjs`, then run the PNG pipeline below.

### Sharing component: locations and integration points
- Markup: `shareBlock`, `shareFig` and `shareMacro` in `tools/build.mjs`. Placeholders: `{{share:page}}`, `{{share:template}}`, `{{share:invite}}`. Behaviour: the Stage 7 block in `src/assets/js/site.js`. Styles: the Stage 7 block at the end of `src/assets/css/site.css`.
- Homepage: the invitation "Different minds. Better conversations." sits at the end of the recognition section, so the page grows by one compact row. It opens the share options and shares `https://myspikyprofile.com/discover/`. To point invitations at the discovery application instead, add `"share": {"inviteUrl": "..."}` to `site.config.json`.
- Explainer and the four perspective pages: a "Share this page" disclosure in the hero, plus Share this insight on every figure.
- Template page: "Share the free worksheet" in the hero and Share this insight on both worksheet figures.
- Footer: no global share action. It was judged not useful and would repeat the page-level actions.
- Privacy: shared text is fixed copy and public page addresses only. No answers, scores, reports, health information or identifiers are read or shared. No contact lists, referral tracking or registration. There are no analytics on this site, so no aggregate sharing events exist. None were added.

### Discovery completion screen: not implemented
The discovery application is in the Neurodisruptors repository (`assets/spiky/app7.js`, final screens and `celebrate.js`) and that repository must not change in this delivery. Integration point: the results and final-report screens in `app7.js`. Add a single "You've explored your mind. Who else would you like to understand better?" block with a link or Web Share call using the same fixed text and the URL `https://myspikyprofile.com/discover/`, and keep it free of anything from the participant's session. The component here (`shareBlock`) can be mirrored in a few lines of plain JavaScript. Nothing was changed there.

### Recommended Neurodisruptors SEO changes (not applied)
Audit of the repository at main 784ce88, read only.
- No page on neurodisruptors.com links to myspikyprofile.com. Add one contextual link from `/spiky-profile/` (what it is, examples) and one from the framework page to the matching MSP pages, so the two sites support each other.
- Intent overlap: `/spiky-profile/` ("What Is a Spiky Profile? | Neurodisruptors"), `/my-spiky-profile/` ("My Spiky Profile: free self-assessment | Neurodisruptors") and the homepage description ("Discover your Spiky Profile...") all target personal discovery, which MSP now owns. Reposition `/spiky-profile/` toward the term as used in leadership and work, with a link to MSP for the plain definition and examples. Keep `/my-spiky-profile/` as the discovery application entry and avoid "free spiky profile test" wording in its title.
- Neurodisruptors should own framework, non-linear thinking, leadership and application queries. Do not canonicalise between the domains.
- Neurodisruptors pages use `.jpg` share images. A page-specific card for `/spiky-profile/` and `/framework/` would help social previews.
- `llms.txt` there could point to the MSP definition and perspective pages as the personal-discovery source.

### Build and validation (performed on 4 December 2026)
- `node tools/build.mjs`: 17 pages, 142 files, all release checks passed, including the new social image checks, duplicate title and description checks, internal links, anchors and the IndexNow key file.
- `npm test`: 22 passed, 0 failed.
- Rendered-browser checks in headless Chromium at 320, 390 and 1280px on eleven pages (home, explainer, template, four perspectives, understand-your-mind, discover, how-it-works, for-coaches) with share panels and download panels open: no horizontal overflow, no axe violations, no requests to other hosts, no storage.
- Sharing component, tested on the homepage: keyboard order (Share, LinkedIn, WhatsApp, Email, Copy link) with visible focus, Enter opens the disclosure, Copy link writes the public URL, native sharing receives the fixed title, text and URL. The LinkedIn, WhatsApp and Email links were read back and are correctly encoded. This is technical validation. No social platform was contacted.
- The social cards were viewed as a contact sheet and each file was confirmed to be 1200 x 630.

### Blockers and limitations
- Social platform caches were not validated and cannot be from here. Facebook, LinkedIn and X may show the old image until their caches refresh.
- Not tested on real phones, with a screen reader or with true native share sheets (native sharing was exercised with a stub).
- The discovery completion screen is not done (see above).
- The `og-image.png` fallback remains for five utility pages.

### Remaining post-deployment checks
1. Open each page's card URL on production and confirm HTTP 200 and `image/png`.
2. Run the live URLs through the LinkedIn Post Inspector and the Facebook Sharing Debugger, and paste one into X, to refresh caches and confirm the previews. Fragment URLs do not get their own preview.
3. Check the three new titles in a live search result snippet after the next crawl. Do not expect immediate changes.
4. Confirm the IndexNow plugin log shows the updated pages after the deploy.
5. Try the share links on a real phone (WhatsApp, native sheet) and on a desktop with mail configured.

### PNG pipeline
`BOOTSTRAP=1 node tools/build.mjs && node tools/export-png.cjs && node tools/build.mjs`, then restore the ADHD, autism, dyslexia and giftedness PNGs and the template PDF with `git checkout` if they changed, because they are not deterministic.

### Deployment
Extract the Stage 7 ZIP and upload its contents to the repository root of myspikyprofile on branch main. Netlify builds, runs the release checks and the IndexNow plugin. No deletions are required.

### Next steps, in priority order
1. Add the sharing action to the discovery completion screen in the Neurodisruptors repository, using the integration point above.
2. Apply the Neurodisruptors recommendations, starting with the cross links and the repositioned `/spiky-profile/`.
3. After the first crawl, review which clusters appear in Search Console and adjust titles by what is observed.
4. Consider a card for the FAQ and About pages.
5. Real-device and screen reader pass on the sharing component.

## Stage 8: ecosystem architecture and sharing

Stage 8, 4 December 2026. Baseline: myspikyprofile origin/main d763282 (Stage 7). A Neurodisruptors package was prepared (baseline 35b07c7) but not uploaded, by owner decision.

### Completed here
- Acquisition journey verified. Before this stage every button went to `/discover/` first and then to the application (one extra step). Now all primary buttons (header, hero, band and final calls to action, template, 404) go directly to the application, with a visually hidden note that the link continues on neurodisruptors.com. The release check enforces it.
- `/discover/` kept unchanged as the landing page: it carries the cost, privacy and non-diagnostic facts and its own social card.
- No duplicate application exists here. The site has no forms, questions, scoring or report code, and links to the application only.
- Homepage invitation now uses the suggested message, "I've been exploring how my mind works. I thought you might find this interesting too. Discover your own Spiky Profile for free.", and shares `https://myspikyprofile.com/`.
- `src/root/llms.txt` states the relationship: this site explains, Neurodisruptors holds the application, reports and framework. JSON-LD already names Neurodisruptors as parent organisation and is unchanged. Metadata, canonicals, social cards and structured data are otherwise unchanged.

### Completion-screen invitation (Neurodisruptors repository): not deployed
A separate add-on (`assets/spiky/invite.js`) was prepared for the Neurodisruptors repository but the owner decided not to upload it. Neurodisruptors is unchanged and stays standalone. The Stage 7 note stands: the completion screen has no sharing block. The Neurodisruptors README therefore does not carry the architecture notes either, so this README is the reference.

### Validation (performed on 4 December 2026)
- `node tools/build.mjs`: 17 pages, 142 files, all release checks passed. `npm test` was run in Stage 7 and no test-covered code changed in Stage 8.
- Rendered-browser sweep at 320, 390 and 1280px on eleven pages: no overflow, no axe violations, no external requests, no storage.
- Header and hero buttons read back with the application URL.

### Limitations
- The old `/discover/` links remain in the footer and in text links by design.
- Social platform caches are still unvalidated (see Stage 7).

### Next steps, in priority order
1. After deployment, click the header and hero buttons on production and confirm they open the application entrance.
2. Review Search Console for `/discover/` once crawled. If it attracts no impressions, consider merging its facts into the how-it-works page and redirecting.
3. Apply the Stage 7 Neurodisruptors recommendations that remain (cross links from `/spiky-profile/` and the framework page).
4. Real-device pass on the sharing links.

### Stage 8 follow-up (baseline origin/main 7c1099a)
The owner asked for the shortest possible path to the application. The footer link "Discover my profile" now also goes straight to `https://neurodisruptors.com/my-spiky-profile/`. No link on the way in leads through `/discover/` any more. `/discover/` stays indexable and in the sitemap as a landing page, linked from the footer as "Before you begin". Neurodisruptors remains untouched.

## Stage 9: research authority, SEO and GEO

Baseline: origin/main 799fcdc. The permanent architecture above is unchanged: every primary call to action still goes straight to the Neurodisruptors application, the ND repository was not touched, IndexNow, sharing, robots.txt and the homepage structure are intact.

### Completed
- New `/research/` page, "The science behind Spiky Profiles" (`src/pages/research.html`). Stripes: paper hero, sage, terracotta, blue, paper (selected publications with finding, limitation and original link), sage (links to figures), rust closing band with the existing direct call to action. Article and BreadcrumbList JSON-LD with the real author (Dr. Sven Mulfinger) and the update date. The page says it is not medically reviewed.
- One contextual research link added to the homepage definition section (no new stripe), plus links from the explainer and FAQ.
- New figure "Same average. Different patterns." in the explainer (`#fig-same-average-different-patterns`): Even, Spiky and Compare controls, a "Show shared average" switch, accessible table, SVG and PNG downloads, share, cite. Renderer extension in `src/assets/js/spiky-charts.js` (`cfg.avg`, `data-cmp-states`, `data-avg-toggle`).
- Effort figure: same implementation, new hint, caption and reflection prompt on the explainer. No percentages.
- ADHD figure: heading and text as specified, buttons Engaging project, Routine task and Compare, six rows (Ideas, Planning, Starting, Attention, Switching, Finishing). Existing values were kept; only Ideas (0.9 and 0.5) is new and invented. The research link is Miyake (distinct executive processes), not the numbers.
- Autism, dyslexia and giftedness figures: short specified copy. Giftedness uses the existing NAGC twice-exceptionality reference. The spoken dyslexia format remains labelled as an illustration.
- FAQ: the five specified answers (two reworded existing entries, one merged, two new). No FAQ rich-result eligibility is claimed.
- Social card `research.png` (1200 x 630) in `tools/social.mjs`; `llms.txt` lists the page; sitemap and image sitemap include the page and the new figure.
- IndexNow: `/research/` is now allowed as a public page (any other research path stays excluded) and the tests expect 17 URLs. 22 of 22 pass.

### Source register
Checked on 4 December 2026 against PubMed, the publisher or search records. Claims stay at abstract level.
- Schretlen et al. (2003), JINS 9(6), 864 to 870. Verified: 197 adults after excluding 54 with significant health problems. Not a prevalence estimate or diagnostic threshold.
- McGill, Dombrowski and Canivez (2018), J School Psychology 71, 108 to 121. Verified at abstract level. Full text not read, so no stronger claim is made.
- Miyake et al. (2000), Cognitive Psychology 41(1), 49 to 100. Verified: 137 college students, shifting, updating and inhibition related but separable.
- Dawson et al. (2007), Psychological Science 18(8), 657 to 662. Verified at abstract level; modest samples.
- Taylor and Vestergaard (2022), Frontiers in Psychology 13, 889245. Verified. A hypothesis and theory article, shown as a perspective only.
- Not published: Mayes and Calhoun (2006) could not be verified. A peer-reviewed twice-exceptionality source was not added beyond the existing NAGC page.
- Neurodiversity Directory glossary: linked as further reading only. The page could not be fetched here, so its content and availability are unchecked. No text or graphics were used. No partnership or reciprocal link is assumed.

### Datasets and component origins
- Same average: A = 4, 4, 5, 3, 4, 5, 3, 4 and B = 7, 1, 6, 2, 7, 2, 6, 1 on the 1 to 7 scale; both sum to 32, mean 4.0. Labels Activity 1 to 8. Defined in `tools/graphics.mjs`.
- Renderer: the ported Neurodisruptors `spiky-charts.js` (wave and rows layouts). The existing homepage and explainer even and spiky data are unchanged.

### Keyword mapping (candidates, no verified search volumes)
Homepage: free spiky profile test, online self-reflection. Explainer: spiky cognitive profile, uneven cognitive profile, meaning, examples. Research: spiky profile psychology, cognitive variability, evidence. FAQ: without diagnosis, test validity. Perspective pages: ADHD, autism, dyslexia, giftedness, twice-exceptionality. Template: printable PDF. Search Console, Bing or Keyword Planner data was not accessible, so nothing is invented.

### Assets
`src/assets/img/social/research.png`; `src/downloads/spiky-profile-same-average-different-patterns.png` and the SVG written by the build to `/downloads/`; `src/downloads/adhd-task-context-perceived-ease.png` regenerated.

### Checks
Build and release checks pass. `npm test` 22 of 22. Rendered-browser checks (Chromium, Playwright): 12 pages at 320, 390 and 1280 px with no overflow, no storage use, no external requests and no axe violations; graph states, average switch and mobile layout inspected visually. Not tested: keyboard arrows on the new selector beyond the shared code path, reduced motion and no-JS in a browser, DOI and PubMed link destinations by request, social card on LinkedIn.

### Blockers
None for the release. Open: verify Mayes and Calhoun and a peer-reviewed 2e source, and read the McGill full text, before adding claims.

### Next steps
1. Owner actions after deployment: inspect `/research/` and the explainer on production; submit the sitemap in Google Search Console and Bing Webmaster Tools; inspect and request indexing for `/research/`; check the IndexNow log; refresh the LinkedIn preview; monitor impressions. Pursue the Neurodiversity Directory collaboration separately.
2. Add verified sources for the remaining perspective pages.
3. Use real Search Console queries to refine titles.

### Stage 9 addendum: Google Images, visual distribution and sharing

#### Technical baseline (audit of the Stage 9 build before this work)
- Every graph on the site is inline SVG (`role="img"`, title and description). There were no `<img>` elements for the graphs, so Google Images had nothing to index. The PNG and SVG files existed only as `download` links, and image sitemap entries pointed at PNGs that no page displayed.
- Already sound: static image URLs under `/downloads/` with descriptive filenames (HTTP 200, correct content types, checked locally), `robots.txt` allows everything, stable figure ids, ImageObject JSON-LD and image sitemap entries per host page, visible captions.
- Limitation: nothing here proves Google will index or rank any image. Image sitemap entries and JSON-LD help discovery but are not guarantees.

#### Done
- Six signature graphics, each with a headline, qualified wording and the myspikyprofile.com attribution: circular radar chart (new, `spiky-profile-circular-radar-chart`), same average, ADHD variability, autism and operating conditions (headline "Same task, different environment."), same result and different cost, and the free printable template. Reused components and data: SPIKY and EVEN values, the wave renderer, the state graph, the effort graphic and the worksheet. The radar is an educational illustration drawn on this site. The Neurodisruptors application was not touched.
- Crawlable gallery: `{{figure:gallery}}` renders real `<img>` elements (width, height, descriptive alt, lazy loading, `srcset` with a 1200 px WebP and the full PNG) inside links to the host figure. It sits on the explainer (full) and on the professionals page (compact). Pages with `"gallery": true` in their meta list the six images in the sitemap and in ImageObject JSON-LD. Existing URLs and figure ids are unchanged.
- Formats per graphic: SVG, high-resolution PNG, 1200 px WebP for the page, 1080 x 1350 portrait PNG for social distribution. The 1200 x 630 social cards from Stage 7 and 9 are unchanged. Portraits wrap the standalone SVG, so there is no second drawing to maintain.
- Regenerate with `BOOTSTRAP=1 node tools/build.mjs && node tools/export-png.cjs && python3 tools/web-images.py && node tools/build.mjs`. Revert the nondeterministic PNGs and PDF that did not change in content.
- Sharing: the Stage 7 component is kept. Figures now offer "Share image" (a native file share where the browser supports it, tested with a mocked share API only) and "Download image" as the fallback, plus LinkedIn, WhatsApp, email, copy link and native link share. Wording: "Share this insight with someone who might understand.", "Does this remind you of someone?", "Finally, something that explains it." and "Different minds. Better conversations." Only fixed public URLs, fixed text and public image files are shared. No answers, scores or reports are ever involved. Share buttons were also added to the professionals and FAQ pages.
- Search intent: four experience questions added to the FAQ (uneven abilities, planning versus starting, attention variability, environment). Hidden effort was already covered. No thin landing pages. Wording stays non-diagnostic.
- Professionals page: compact resource section with the six graphics, source references, and copyable attribution.

#### Proposed redistribution terms (for owner approval, not published, no licence introduced)
Free to use the six educational graphics unaltered in teaching, coaching, handouts, articles and social posts, with the attribution line kept and the illustrative-only wording left in place. No use that implies a diagnosis, clinical result or endorsement by the owner. No resale of the images. Other uses on request. The site currently states only the attribution line. The owner should decide whether to adopt a Creative Commons licence or these custom terms.

#### Measurement and post-deployment checks (nothing here is evidence yet)
1. Google Search Console: submit the sitemap, inspect `/what-is-a-spiky-profile/`, `/for-coaches/` and `/research/`, request indexing, and use the Page indexing report for image-related issues.
2. Search Console Performance, Search type "Image": record impressions and clicks per page after at least four weeks, and compare with the pre-release baseline of zero known impressions.
3. Check with the URL Inspection live test that the images load with no blocked resources and that the HTML shows the `<img>` elements.
4. Bing Webmaster Tools: submit the sitemap, check Site Explorer and the image search performance; check the IndexNow log after deploy.
5. Manually search Google Images for "spiky profile", "spiky cognitive profile radar chart" and "same average different patterns" on a clean profile, and record what appears and when.
6. Test "Share image" on real iOS and Android devices and in desktop Chrome and Safari, and check the LinkedIn and WhatsApp previews.
Do not report improved rankings or Images indexing until these show it.

#### Known limitations
Native file sharing depends on the browser and device. WebP covers the website images only. The portrait images have generous padding because they frame the landscape originals. Image search visibility depends on Google and cannot be forced.

## Stage 10: editorial design system on What is a Spiky Profile

Scope: `/what-is-a-spiky-profile/` only. No other page changes (the built HTML of the other 17 pages, the sitemap and `site.css` are byte-identical to the previous build).

How it is contained
- `src/assets/css/editorial.css` and `src/assets/js/editorial.js` load only on pages whose meta block sets `"ui": "editorial"`. The build then adds the `ed` class to `<body>` and links both files. Every rule is scoped to `body.ed`.
- To roll the system out to another page later, add `"ui": "editorial"` to its meta block and use the `ed-*` layout classes. Nothing else needs to change.
- Tokens: tonal gradients `--ed-paper`, `--ed-ink`, `--ed-terra`, `--ed-sage`, `--ed-blue` (each starts at the production token and ends one step deeper), `--ed-ease`, `--ed-line`.

Components
- Hero: split layout with the circular radar. The radar keeps `#fig-circular-radar-chart`, so the anchor, gallery links and image sitemap entries are unchanged. `radarGraph(true)` is a compact variant (larger text, stacked legend) shown below 700 px. `radarGraph()` and every download are unchanged.
- Chapter navigation (`.ed-nav`): sticky, six chapters, active chapter via `aria-current="location"`, 2 px reading-progress line. Plain sticky links without JavaScript.
- Reveal: `editorial.js` marks only below-the-fold elements with `data-rv` and reveals them once. Label 300 ms, heading 550 ms with a 14 px rise, paragraphs 500 ms with a 100 ms stagger, line graphs 1,100 ms wipe, effort bars 600 ms wipe, radar outline 900 ms with the fill following, state changes 300 ms. Nothing is armed under `prefers-reduced-motion`, without JavaScript or when IntersectionObserver is missing. Print shows everything.
- Segmented controls: pill tracks for the matrix buttons and the pattern and condition switches (300 ms transition).
- Matrix quadrants are focusable buttons (Enter and Space) kept in sync with the existing buttons, which remain as the accessible alternative. The matrix svg becomes `role="group"` for that reason.
- Figure action bar (`.fig-bar`): Download, Cite and Share as native `<details>` panels. Files, citation text, structured data and public figure URLs are unchanged. Escape and outside clicks close a panel. Other pages keep the old "Download, cite or share this figure" disclosure.
- Sharing moments: `{{share:recognise}}` ("Does this remind you of someone?", after Effort) and `{{share:worth}}` ("An insight worth sharing.", in the closing band). They share only the public page address, fixed wording and the public radar portrait image. No personal answers, scores or reports.
- The gallery stays crawlable (`<img>`, alt text, srcset, sitemap entries) and becomes a scroll-snap row below 640 px.

Content changes
- The Shapes H2 is now "Two shapes, neither better". "Every mind has its own shape." is the hero statement.
- The hero "Share this page" link was removed. Sharing sits in the two moments and in each figure's Share action.
- Chapter labels (Shapes, Effort, Energy, Conditions, Action, Limits) were added above each chapter heading.

Checks run (rendered Chromium, labelled as such)
- 320, 390 and 1280 px: no horizontal overflow, no storage, no external requests, axe wcag2a, wcag2aa and best-practice clean.
- Reduced motion: no element armed. No JavaScript: every heading visible, nav sticky, progress line hidden.
- Quadrant keyboard control, nav click and active state, figure action panels and Escape.
- Head (title, description, canonical, JSON-LD) identical to the previous build, no figure id removed, one h1, no duplicate ids, same tables and images.

Not tested: real touch devices, real file sharing, Safari and Firefox rendering, screen readers, any claim about rankings or indexing.

## Stage 11: radar view and social sharing

One dataset, two views. The homepage figure and the figure on /what-is-a-spiky-profile/ now have a "Linear view" / "Radar view" segmented control. Linear is the default and is unchanged. Both views use the same eight activities in the same fixed order, the same values and the same 1 to 7 scale (1 feels more demanding, 7 feels easier). The grey comparison line is a restrained "relatively even" illustration with the existing show/hide switch. It is never called a neurotypical average.

Radar module: `tools/radar.mjs`, pure function `radarSvg(config)` returning an SVG string. No dependency on Neurodisruptors or on any chart library.

Data contract:
- `dimensions`: ordered array of labels. Order is never changed; radar shape depends partly on dimension order, which the page says in one line.
- `series`: array of `{ id, label, values, kind }`, kind `profile` or `compare`. A `null` value is a gap and is never drawn as zero.
- `scale`: `{ min, max, rings, low, high }`. Radius is proportional to value over max.
- `compare`, `compact`, `theme` (`light` or `dark`), `text`, plus optional `labelsOn`, `legendOn`, `noteOn`, `ringLabels`, `size`.

Page behaviour (`src/assets/js/spiky-views.js`, loaded only on pages with `data-views`): without JavaScript only the linear figure and its table show. The radar pane has its own accessible text and the table is kept. `?view=radar` carries the chosen view and nothing personal. Download links follow the selected view and comparison state: `spiky-profile-radar-chart.svg/.png` and `spiky-profile-radar-comparison.svg/.png`. Reduced motion removes the fade.

Adapting to Neurodisruptors.com (EN, DE, ES, FR): copy `radar.mjs`, pass translated `dimensions` and `text` from each language's own strings, keep order and scale identical across languages, keep the form routing and confirmation pages untouched, and verify each language journey separately. Radar chart pages stay English where the documented exceptions apply.

Social cards (`tools/social.mjs`, rendered by `tools/export-png.cjs`): home, what-is-a-spiky-profile and hidden-effort were redrawn at 1200x630 with a larger logo, larger text and a visible qualification line. Investigation result: the repository source images were already sharp at 1200x630 and the metadata (og:image, og:image:alt, twitter:card summary_large_image, twitter:image) is complete and not duplicated. The weakness was design, not export: small logo and text, a generic graph and a faint disclaimer at preview size. A single fetch of the live homepage returned the legacy og-image.png, so live behaviour is unverified here.

After deployment, refresh platform caches: Facebook Sharing Debugger, LinkedIn Post Inspector, and re-share on WhatsApp (its cache is slow). Not done and not claimed: live preview validation on any platform, indexing or ranking effects.

Known observation: the existing illustrative dataset alternates high and low values by design. It was kept unchanged on purpose.

Rollback: delete `tools/radar.mjs`, `src/assets/js/spiky-views.js`, `src/downloads/spiky-profile-radar-*.png`, restore the other modified files from the previous commit, rebuild.

## Stage 12: sitewide editorial design system

Baseline: origin/main `7f5aa99` (Stage 10 and Stage 11 both present: `tools/radar.mjs`, `src/assets/js/spiky-views.js`, `CHANGELOG.md`).

How the system works. Every page opts in through its meta line: `"ui": "editorial"` loads `editorial.css` and `editorial.js` and adds `body.ed`. Figure actions (Download, Cite, Share bar) and gradient bands follow from that flag, so a new page needs nothing else. Legal and utility pages add `"calm": true` (privacy, terms, accessibility, 404): same typography, spacing and reading width, no gradients, no reveal motion.

Templates (all share one CSS and one JS file, no per-page code):
1. Immersive acquisition: home, discover. Dark and tonal bands, `{{figure:...}}` blocks with Linear/Radar control.
2. Educational editorial: what-is-a-spiky-profile (benchmark), understand-your-mind and the four uym pages, how-it-works. `.page-hero`, `.section-head`, `band-*` sections, `.ed-label` eyebrows.
3. Professional and resource: research, for-coaches, spiky-profile-template, about, faq. Pages long enough get the sticky chapter nav: add `<nav class="ed-nav">` after the hero with links to `#id` of each `section[aria-labelledby]` heading (research and for-coaches use it; short pages do not).
4. Informational and legal: calm variant.

Motion: `editorial.js` arms below-the-fold labels, headings, lead paragraphs, `.steps` and `.cards` items once on entry (same timings and easing as the benchmark). Nothing runs for reduced motion, without JavaScript, or on calm pages. Above-the-fold content is never hidden.

Accessibility correction. The Stage 11 report of seven label-content-name-mismatch findings was imprecise. Four were real: the four matrix quadrant buttons, whose two visible text lines had no space between them in the text content while the accessible name did. Fixed at source (`tools/graphics.mjs`, a trailing space on the first line; rendering is unchanged). The other three nodes (two reveal headings and one paragraph) were colour-contrast hits that axe caught mid-fade while reveal opacity was still animating; they do not occur once motion settles or with reduced motion, and Stage 10's earlier clean result was a settled run. No warning was suppressed.

Also fixed: a 1px horizontal overflow at 768px caused by the hero glow pseudo-element; the bleed now applies only at 62rem and above.

`?view=radar`: the canonical stays the clean page URL (checked in built HTML for the home and what-is pages); no new indexable page exists.

Social previews: the live what-is page (fetched via the web tool, summarised) still reported the old `og:image:alt` for the previous sage card, so the Stage 11 cards were not visible live at the time of checking. Images themselves could not be fetched from the sandbox. Because staleness was not verified, no versioned image URL was introduced. After deployment: re-check the live og:image, then use the Facebook Sharing Debugger, LinkedIn Post Inspector, and re-share on WhatsApp. If a platform keeps the old image, add a `?v=` query to the og:image only for that page.

Browsers: Chromium only (WebKit and Firefox are not installed here). Untested: Safari, Firefox, real-device native share.

Rollback: restore the modified files from `7f5aa99`; Stage 12 adds no new files.

## Stage 14: research authority, entity SEO and organic sharing

Baseline origin/main f36b8b6.

### Changes
See CHANGELOG. Code: `tools/build.mjs` (Person node, `{{share:insight}}`, `{{share:conversation}}`). Content: homepage, explainer, research, ADHD, autism, dyslexia, giftedness, template, about, `faq.json`, `references.json`. Per-page share wording lives in the `shareText` meta key.

### Sources and limits
- Wilson (2024), PMID 37779387: the PubMed page was blocked by a reCAPTCHA for automated access, so the record was verified through the open-access PubMed Central version (PMC11110614). Findings are group averages and are described as such.
- Person sameAs holds only the LinkedIn profile stated by the owner (not machine-verified, by the standing no-LinkedIn-automation rule) and mulfinger.com, where the same Person id is defined. Kuma Partners and Neurodisruptors are deliberately not in sameAs.
- The Q&A answer and the page-specific share lines were written for this release from the brief's intent; review the wording.

### Validation (Chromium only)
Build and release checks pass, 22 IndexNow tests pass. 17 pages at 320, 390, 768 and 1280 px: no horizontal overflow, no console errors, axe clean at 390 and 1280. Share links, Copy link, keyboard focus and reduced motion checked on the five pages with share blocks; storage and cookie counts unchanged. WebKit and Firefox are not installed here, so Safari and Firefox are untested. No ranking, indexing or AI-citation claims are made.

### Manual platform checks still required after deploy
Facebook Sharing Debugger, LinkedIn Post Inspector, WhatsApp re-share, Search Console URL inspection for the changed pages, rich result test for the Person graph.

### Measurement preparation (documentation only, nothing implemented)
- The site has no analytics. Whether Neurodisruptors can attribute referrals from myspikyprofile.com is not verifiable from here; the owner should check its analytics for referrer or UTM reporting.
- Proposed tagging for outbound CTA links: `utm_source=myspikyprofile&utm_medium=referral&utm_campaign=<page-or-cta>` (for example `home-hero`, `home-final`, `discover`). Not applied: it needs the owner's decision and a check that the app preserves it.
- Checklist: Search Console (queries and pages for the homepage, explainer, research, template), Google Images and Bing Webmaster (image impressions), Neurodisruptors referrals from myspikyprofile.com, template PDF downloads (server logs or Netlify analytics if enabled), shares by channel from referrers.

## Stage 15: visual experience, interactive profiles, editorial refinement

Baseline origin/main 8db8df2 (identical tree to the Stage 14 commit).

### Reusable educational profile component
`tools/profile.mjs` holds the data, `profileFig()` in `tools/build.mjs` renders it (macro `{{figure:profile-<key>}}`), `tools/wave.mjs` renders the linear view and exports, `tools/radar.mjs` the radar view, and `src/assets/js/spiky-charts.js` plus `spiky-views.js` give the interaction (scenario buttons also switch the radar panes). To add a profile:
1. Add an entry to `PROFILES`: key, person, heading, kicker, `scenarios` [A, B] labels, `activities` (6 to 8, fixed order shared by both views), `a` and `b` values 1 to 7, `insight`.
2. Add two FIGURES entries (`profile-<key>`, `profile-<key>-radar`) and two ALT texts in `tools/figures.mjs`.
3. Place `{{figure:profile-<key>}}`, build, then render the two PNGs (see below).
Values are invented design examples. Nothing is derived from research, calculated or stored. The renderer draws values as given and never totals, averages or ranks them.

PNG assets: the build writes the SVGs to `public/downloads`; the eight new PNGs in `src/downloads` were rendered from them with a headless Chromium at 2x (same method as `tools/export-png.cjs`, limited to the `*-fictional-profile-*` files so existing PNGs stay byte-identical).

### New fictional datasets (for approval)
ADHD, Alex: Engaging project 6,5,7,3,6,5 and Routine task 5,2,3,2,5,1 across Connecting ideas, Getting started, Sustaining attention, Tracking time, Solving problems, Finishing tasks. Autism, Sam: Quiet and predictable 6,5,7,4,6,4 and Busy and changing 5,1,5,2,6,2. Dyslexia, Jordan: Written information 6,2,6,3,2,5 and Accessible format 6,5,6,5,4,5. Giftedness, Taylor: Complex challenge 7,5,7,3,6,4 and Routine demands 6,2,5,2,6,2. Activity names are in `tools/profile.mjs`. They follow the brief's proposals exactly. They differ from the older three-level figures, which are kept as secondary illustrations; decide whether to retire those later.

### Decisions needing approval
- The first-person About heading ("I did not need a different mind...") is not used: it cannot be confirmed from approved founder content.
- The About ecosystem diagram is the existing "How the names relate" graphic. The brief's five-entity diagram (adding mulfinger.com and Kuma Partners) is shown as five cards, not redrawn.
- The key-insight sentences are shown in the Compare panel; scenario A and B panels use neutral wording written for this release.

### Validation (Chromium only)
Release checks pass; 22 IndexNow tests pass. All 17 pages at 320, 390, 768 and 1280 px: no horizontal overflow, no page errors, axe clean (1280 and 390) and axe clean on the profile panel during the scenario transition. On the four profile pages at all four widths: scenario switching moves both charts, the radar follows, no label overlaps or clipping in the line chart, no storage, no external requests, chapter deep links open, content present with JavaScript off, reduced motion switches immediately. WebKit and Firefox are not installed here, so Safari and Firefox are untested. Known residual: in the static exports and in a few frames, a label (for example "Tracking time" for Alex, "Handling interruptions" for Sam) touches the comparison line where both sides of the point are crossed by a line. Social card verification is unchanged from Stage 12 and 13 (assets matched production byte for byte); external platform previews cannot be tested from here. No ranking, indexing or AI-citation claims are made.

### Not done or only partly done
No consistent citation component was introduced beyond the existing refs list. The homepage hero keeps the compact row layout in a larger panel. Per-scenario downloads are not offered: Download follows the view (linear or radar, both scenarios).

## Stage 16A: homepage experience, visual storytelling and FAQ signposting

Baseline origin/main 802138a (identical tree to the Stage 15 commit).

### Layout and files
Homepage copy is in `src/pages/index.html`. Section order: hero, recognition ("Two things can be true."), understanding ("Different shapes. Neither better."), conditions, reports, trust ("Understanding does not require a label."), final invitation. Styles are appended to `src/assets/css/editorial.css` under "Stage 16A" and are scoped to `.ed.page-home` or to classes that only the homepage uses (`cp-*`, `rp-home`, `trust-*`, `rec-reveal`, `rec-share`, `final-invite`). Other pages are unaffected except through the shared chart code described below.
- `tools/compare.mjs` renders the two aligned graphs from `G.EVEN` and `G.SPIKY` (macro `{{figure:compare}}`). Figure id `fig-even-and-spiky-patterns`, not registered as a downloadable figure.
- `{{reports:home}}` in `tools/build.mjs` reads `src/content/reports.html` and renders the homepage variant. `{{reports}}` (How it works) is unchanged. The copy for the three homepage reports is the `HOME_REPORTS` array.
- `{{share:home-recognise}}` and `{{share:home-final}}` use the existing `shareBlock`. Only fixed text and https://myspikyprofile.com/ are shared.
- `{{figure:final-art}}` draws the decorative radar and line from the existing illustrative shape.
- `src/assets/js/site.js`: the first recognition selection reveals the message once and swaps the cue text. No storage, counts or analytics.

### Shared chart change
`src/assets/js/spiky-charts.js`: the opt-in `cmpAware` label placement now also considers the reference line of the conditions chart. For each label it searches wrap width, side, sideways shift and a vertical lift with a leader line, in order of smallest displacement, and scores crossings of any drawn line and overlaps with labels already placed. The conditions chart on the homepage and on /what-is-a-spiky-profile/ uses it. Profile charts already used it. State transition 420 ms.

### Motion
Section reveals use the existing 500 to 550 ms rules with 8 to 14 px movement. Graph line draw 800 ms, state transition 420 ms, report hover 250 ms, recognition message 500 ms. Everything is off under reduced motion and content is visible without JavaScript.

### FAQ
Three entries in `src/content/faq.json`: "Can My Spiky Profile diagnose ADHD, autism or dyslexia?" (replaces the ADHD or autism question and absorbs the dyslexia or giftedness question), "What should I do if I feel unwell or struggle with everyday life?" (replaces "Should I see a doctor?", adds one emergency sentence) and "Where can I seek a professional assessment?". The wording of the last answer is the owner's. The public site andreinamendez.com was checked on 5 December 2026 by search: it names Dr Andreina Mendez (MD MSc PhD, Medical Director) and describes adult autism, ADHD, dyspraxia and giftedness assessment in Madrid and online. Those services are deliberately not repeated on this site. The partner site does not mention My Spiky Profile in the pages that were checked, so the partnership rests on the owner's statement. No medical reviewer, sameAs, physician or organisation markup. The FAQ page has no FAQPage JSON-LD, so there is nothing to synchronise. The medical partner is not mentioned on the homepage.

### Validation (Chromium only, performed 5 December 2026)
Release checks pass, 22 IndexNow tests pass. All 17 pages at 320, 390, 768, 1280 and 1440 px: no horizontal overflow, no page errors, axe clean. Homepage: recognition selection by keyboard, one-time message, no storage, share text and URL, report viewer open, Escape and focus return, three previews focusable, no external requests, content visible with JavaScript off, reduced motion, axe after settling, during a condition switch and during the hero view switch. Label audit with real text bounds (overlap, clipping, line crossings) for the conditions chart in all three states, with and without the reference line, at six widths, and for the homepage hero and the four profile charts: no findings after the change. Safari, Firefox, real touch devices and native sharing sheets are untested.

### Live checks still needed after deploy
Social card source for the homepage is unchanged (1200 x 630 PNG, absolute URL, image/png). Not checked live: LinkedIn Post Inspector, Facebook Sharing Debugger, WhatsApp preview, Search Console. No ranking, indexing or citation claim is made.

### Open observations
The report viewer dialog button "Start your discovery" still points to /discover/ (the expectation-setting page), as before. Not changed because the brief keeps all destinations.


## Stage 16B: immersive explainer on What is a Spiky Profile

Baseline origin/main 802138a. The release ZIP also carries the Stage 16A changes because 16A is not yet on origin/main.

### Files
- Page: `src/pages/what-is-a-spiky-profile.html` (brief wording). Components in `tools/build.mjs`: `spikyFig({hero})` (`{{figure:spiky-hero}}`), `matrixControl` (`{{figure:matrix-control}}`), `actionFig` (`{{figure:action}}`), `libraryGallery` (`{{figure:library}}`, list `LIBRARY` in `tools/figures.mjs`), `{{figure:conditions-explainer}}`, `{{share:sharing-strip}}`, `{{share:effort-moment}}`.
- `tools/web-images.py` now builds WebP thumbnails for `LIBRARY`.
- Styles are in the Stage 16B block at the end of `src/assets/css/editorial.css`.

### Decisions and deviations
- The hero figure is a dark ink panel with a warm radial glow on the light hero, because the shared wave and radar components are drawn for dark backgrounds.
- The matrix quadrants use native radio inputs and CSS `:has()`; browsers without `:has()` show all four examples.
- Narrow-width conditions labels use the existing row layout with a separate label column, not numbered points.
- Exported SVG and PNG files keep their earlier wording (for example the four framework descriptions); only the on-page copy follows the brief.
- The FAQ answers use the brief's first sentences, followed by the existing detail. The medical wording links to the main FAQ. No partner promotion was added.
- The "Share this page" and "Share this insight" buttons fall back to copying the invitation where the device share sheet is missing. Fragment links do not produce their own social previews.

### Validation (Chromium only; Firefox and WebKit were not run)
Build and release checks, `npm test` (22 passed), axe on desktop and mobile including during a conditions transition (0 violations), label audits on the conditions and same-average graphs at 320 to 1440 px, keyboard, deep links, no JavaScript, reduced motion, width checks at 320, 390, 640 (about 200 percent zoom), 768 and 1280, no duplicate ids. No real-device or live social-preview testing.

### Manual post-deploy checks
Share sheet on a phone, WhatsApp and LinkedIn previews, Firefox and Safari rendering (`:has()` for the matrix), Search Console inspection.

## Stage 17: FAQ authority, GEO and social sharing reliability

### Social sharing investigation (17A)
Checked from the live site with a real browser (the build sandbox cannot reach it): the social image at /assets/img/og-image.png is byte-identical to the build output, 1200 x 630, sharp, served as image/png over HTTPS, and the page metadata (title, description, type, URL, image, width, height, alt, Twitter card) is complete and absolute. A 206 response appears only for Range requests, which is valid. Nothing was changed on that evidence, no `fb:app_id` was added (none was supplied) and no image URL was versioned. Not tested: http and www variants, the Meta crawler user agents, Meta Sharing Debugger, LinkedIn Post Inspector and WhatsApp. These need the deployed canonical URL and have to be run by the owner.

### FAQ architecture (17B, 17C)
- /faq/ is rebuilt from `src/content/faq-library.json` by the `{{faq:topics}}`, `{{faq:nav}}` and `{{faq:library}}` macros in `tools/build.mjs`: hero with search and topic index, a sticky chapter navigation, six topics, 45 native `<details>` answers (all in the initial HTML), four embedded existing figures (radar, effort, matrix, conditions) with their original captions, downloads and a link to the original figure, the medical partnership callout in the clinical assessment topic, a sharing section and the existing Discover CTA.
- Each answer: direct answer first, optional depth second, a stable descriptive id (its anchor) and share options (native share, LinkedIn, WhatsApp, email, "Copy link to this answer"). The shared URL is the canonical page plus the fragment, never answers or reports.
- Search runs in the page (`editorial.js`): it filters questions and answers, shows a live count, an empty state and "Clear search", and makes no requests and uses no storage. Without JavaScript the search is hidden and topics and answers still work.
- The 27 earlier questions all map into the 45. Their old `faq-all-N` anchors are kept as alias anchors inside the matching answer (`old` in the data). The homepage keeps using `faq.json`.
- Four answers keep details from the earlier FAQ as a second paragraph: the emergency services line, "no diagnosis is needed to explore your Spiky Profile", the pause and return in the same browser, and the website privacy facts with the 12-hour browser retention and "download before you close the tab".
- Structured data: FAQPage on /faq/ (the page node is typed FAQPage), 45 Question and Answer entries with plain text identical to the visible answer. The build fails if the visible and structured content differ, if the count differs from the library or if a legacy anchor is missing. No rich-result eligibility is claimed.
- Research references stay verified: Schretlen (2003) and Wilson (2024) are cited only for within-person variability and group-level findings.
- Contextual links added: research, how it works (report previews), the explainer (medical guidance) and the template page now point at the specific FAQ answer.
- Title and description are the supplied ones. Canonical, robots.txt, sitemap, llms.txt and IndexNow are unchanged.
- `tools/graphics.mjs` exports `uidSwap` so that /faq/ generates its SVG ids in a separate range. Other pages differ only in SVG id numbers.

### Medical partnership (17D)
The callout uses the supplied wording and links to https://andreinamendez.com/ . The partnership scope is owner-supplied and not independently confirmed. The partner's public site lists assessments for autism, ADHD, dyspraxia and giftedness, English and Spanish, in person in Madrid and London and remotely, but none of this is stated on our pages. Nothing is implied about diagnosis, referral, endorsement or review, and no personal data goes to the partner.

### Validation (Chromium only; Firefox and WebKit were not run)
Build and release checks, `npm test` (22 passed), axe on /faq/ at 1280 and 390 px (no violations, all answers open), no horizontal overflow at 320, 390, 768 and 1280 px, no console errors, search, empty state, clear, Escape, keyboard opening, direct hash opening, legacy anchor opening, no requests or storage during search, no-JS content.

### Owner review gates
Partnership scope and wording; the changed product and privacy statements (cost, completion time, account and email, personal information, who created it, employers, sharing); the live social previews after deployment; research claims.

## Stage 18: homepage signature graph and Medium article

### Graph architecture
- The homepage figure is `{{figure:spiky-home}}` (`spikyFig({ home: true })` in `tools/build.mjs`). Other pages keep `spiky`, `spiky-wide` and `spiky-hero` unchanged.
- New linear layout `plot` in `src/assets/js/spiky-charts.js` (`plotClean`, 560-unit canvas, same renderer in Node and the browser): a dedicated label column (x 0 to 244) and a separate plotting area. Labels are wrapped to the column, centred on their data point, and never enter the plot. Row height follows the number of wrapped lines, so the graph grows taller on narrow screens instead of shrinking. Scale 1 to 7 with numbered ticks, restrained grid, row guides, direction line ("Feels more demanding" to "Feels easier") and a distinct dashed midpoint at 4, labelled "Midpoint". Same eight activities, values, order and scale (`ACTIVITIES`, `SPIKY`, `EVEN` in `graphics.mjs`).
- Orange profile: 3.75 unit line (6 on small screens) with filled points. Comparison: thin grey dashed line with small hollow points, switchable with "Show comparison".
- Radar: existing renderer and data. The in-chart legend is off on the homepage (`legendOn: false`) because the figure has one shared legend, and a scale direction line sits below it.
- Panel: warm-ink gradient, 16 px corners, light shadow. Hero columns 42 / 58 from 60 rem. Mobile: copy and CTA first, then the graph.
- Wording is the supplied wording. "Understanding this graph" and "Show the graph as a table" are native disclosures (the table was hidden on the homepage before and is visible again). Focus rings are the brand orange on the dark panel.

### Motion
The orange line draws once (0.9 s) when the figure first becomes 30 percent visible; points and the comparison fade in. Pure CSS transitions toggled by `wv-pre` and `wv-go`, added by `spiky-charts.js` only when `IntersectionObserver` exists and reduced motion is off. Without JavaScript, with reduced motion, if the observer fails and in print the finished graph is shown. Switching Linear and Radar uses a 0.24 s fade of the pane. No data value is animated. The primary CTA is never delayed.

### Downloads and sharing
No new infrastructure and no new or changed URLs. The linear export (`exportSpiky`) keeps its URL and now uses the same legend names ("Illustrative Spiky Profile", "Fictional comparison"). The existing view-aware download and share links in `spiky-views.js` work unchanged.

### Medium article
- Verified live in a browser on 5 December 2026: title "Why Can the Difficult Feel Easy, and the Easy Feel Impossible?", byline "Dr. Sven Mulfinger", published 5 December 2026, URL as supplied. The supplied byline "Dr Sven Mulfinger" is used on the card.
- Cover image: the live cover (1.1 MB PNG) was not reused. The sandbox cannot download from Medium and authorisation to reuse it was not confirmed, so the card uses the existing approved "Effort is not always visible" graphic (`spiky-profile-hidden-cognitive-effort-1200.webp`) with its existing alt text. Swap in the cover later if the owner supplies the file.
- `{{publication}}` and `{{publication:research}}` macros render one reusable card on /about/ (after the founder), /what-is-a-spiky-profile/ (after the chapters, before the sharing and final sections) and /research/ (own section before the final call to action, with the "not a peer-reviewed scientific publication" note). Not on the homepage.
- Structured data: an Article node (headline, author = the existing Person `https://mulfinger.com/#sven-mulfinger`, datePublished, publisher Medium) referenced from the page with `mentions`. No new Person, no `sameAs` change, no ratings or citations.

### Social regression
Home metadata and image unchanged. The live /assets/img/social/home.png (1200 x 630, image/png, 200) has the same SHA-256 as the build (cb2e644b...). `fb:app_id` still not added. Not tested: Meta crawler user agents, http and www variants, Meta Sharing Debugger, LinkedIn Post Inspector, WhatsApp. No cache refresh is claimed.

### Validation (Chromium only; Firefox and WebKit were not run)
Build and release checks, `npm test` (22 passed), axe (no violations) on the homepage, about, research and explainer at 1280, 390 and 320 px, no horizontal overflow at 320, 390, 768, 1024, 1280 and 1440 px, no console errors, no-JavaScript, reduced motion, keyboard (view buttons, disclosures), draw-in sampling.

### Known limitations
Cover image fallback; the Medium article is outside the build, so its details can change; live social previews untested.

## Stage 18a: Pinterest domain verification

Current stage: Stage 18 (graph and publication) is live on main. This is a technical-only addition on top of it.

Completed
- The Pinterest verification tag `<meta name="p:domain_verify" content="4f8c6cba3740c12141b1fcd81f0eccc5"/>` is written by the shared head template in `tools/build.mjs`, directly after `theme-color`. It is static HTML, not injected by JavaScript.
- Because it sits in the shared template, every page and every future build carries it. Do not remove it while the Pinterest claim is wanted.
- No change to design, content, canonicals, robots, structured data or social metadata. One line changed.

Outstanding verification steps
- The owner uploads the changed file and Netlify deploys it.
- Confirm on the live site: `curl -s https://myspikyprofile.com/ | grep p:domain_verify` returns the tag.
- In Pinterest business settings (Claim, Websites) run the claim for myspikyprofile.com.

Next steps
- After Pinterest confirms the claim, enable Rich Pins only if wanted. The existing Open Graph and Article data are already in place.
- No other work is planned for this change.

## Stage 19: custom 404 page

Current stage: Stage 19 (custom 404). Stage 18 and the Pinterest verification tag are on main.

Completed
- `src/pages/404.html` rewritten. Label "404 · Page not found", headline "Even our website has a spiky profile.", the supplied supporting text, primary button "Discover your Spiky Profile" (to `/discover/`, the existing entry to the profile tool), secondary button "Back to the homepage" (`https://myspikyprofile.com/`) and the text link to `https://neurodisruptors.com/spiky-profile/`. Title "Page Not Found | MySpikyProfile". Existing header, footer, logo, buttons and type are reused.
- Layout: one grid in `editorial.css` (block "404 page"). From 60 rem two columns (text left, illustration right). Below that a single column in the order label, headline, illustration, text, buttons, link. Headline, text and links are HTML, not image text.
- Optional mini graph not added. The illustration already carries the joke and a second graph would duplicate it.

New assets
- `src/assets/img/myspikyprofile-404-cognitive-detour.webp` (1536 x 1024, 3:2, 415 KB, converted from the supplied illustration, not regenerated or cropped) and `myspikyprofile-404-cognitive-detour-768.webp` (768 x 512, 120 KB) for srcset. Alt text as supplied. Root-relative paths, so it loads on deeply nested missing URLs.

Routing and HTTP status
- Netlify serves `404.html` from the publish root with a genuine HTTP 404 for unknown paths and does not redirect them. `netlify.toml` needed no change and no catch-all redirect exists. The page is `noindex` and is not in `sitemap.xml`. Valid routes and existing redirects are untouched.

Analytics
- None added. The site has no analytics provider and the privacy notice says there is none. Tracking 404 visits or clicks would need a new provider and a privacy change, so it is left for an owner decision.

Link checks
- `https://neurodisruptors.com/spiky-profile/` loads (title "Spiky Cognitive Profiles: Strengths, Effort and Performance | Neurodisruptors"). The footer already links to Neurodisruptors, `https://mulfinger.com/` and `https://www.kuma.partners/` from `site.config.json`. The brief names www.mulfinger.com, but the configured and checked canonical is non-www, so it was left as is.

Validation (Chromium only, local server that mimics Netlify's 404 behaviour)
- Build and release checks pass, `npm test` passes, axe clean. HTTP 404 returned for a deeply nested missing URL, and the illustration loads there. No horizontal overflow at 320, 390, 768, 1024, 1280 and 1440 px. One h1. Valid pages return 200.

Outstanding
- Live 404 status, live image load and the Neurodisruptors link on production are unverified until deployed. Firefox and Safari not tested. No deployment was made.

Next steps
- Owner uploads, then the live 404 is checked with `curl -I https://myspikyprofile.com/no-such-page`.
- Decide whether 404 analytics is wanted at all.

## Stage 20: global header and navigation refinement

Current stage: Stage 20. The header is rebuilt. The guide-improvement brief that came with it still has its placeholders (GUIDE-[NUMBER], [ARTICLE TITLE]) and the repository contains no guides and no Stage 5 editorial inventory, so no guide was reviewed or changed.

Navigation architecture
- Desktop: logo, Understand (menu), Guides (menu, hidden in production), For professionals (direct link), Discover my profile (the only primary button). Defined in `NAV` in `tools/build.mjs`, rendered by `header()`.
- Understand menu: What is a Spiky Profile?, How it works, Understand your mind, Our perspective (`/research/`), Frequently asked questions, each with a one-line description. ADHD, autism, dyslexia and giftedness stay reachable from Understand your mind and the footer.
- Guides menu: Foundations, Neurodivergence, Everyday life, Free resources and templates, Explore all guides. It is only built when `guides.status` in `site.config.json` is `public` (currently `closed`) or when `GUIDES_PREVIEW=1` is set for a local preview build. A preview build deliberately fails the broken-link check because the guide pages do not exist yet. Set `public` only when those pages are published.
- About moved out of the primary navigation. It stays in the footer (every page) and is now linked from the author name on the Medium card on the explainer and research pages. Links to neurodisruptors.com, mulfinger.com and kuma.partners are unchanged in the footer.
- Page nav keys: `research.html` now uses `research` and `faq.html` uses `faq`, so the menu marks the current page.

Implementation decisions
- Menus are buttons with `aria-expanded` and `aria-controls` over real HTML lists, so every link is in the source. Click or tap opens one menu at a time. Escape closes and returns focus to the button. Tabbing out closes. There is no hover dependence with JavaScript. Without JavaScript the lists show on hover and focus on desktop and in full on mobile.
- Header height 76 px on desktop and 60 px on mobile (`--hdr-h`). The header is sticky. The chapter bar on pages that have one (`.ed-nav`) sits below it and anchor scrolling allows for both.
- Mobile (up to 52 rem): logo, menu button and, from 36 rem, the Discover button. Below 36 rem the Discover button moves into the menu panel so nothing is squeezed. Menu sections open as accordions.
- Colours, type and tokens unchanged. No new dependencies.

Validation (Chromium only; Firefox and Safari not run)
- Build, release checks and `npm test` pass (22 of 22).
- No header overflow or overlap at 16 widths from 320 to 1440 px on four page types, no horizontal scroll, axe clean with the menus open, keyboard tab order, Escape and menu navigation checked, no-JavaScript rendering checked.
- Before and after screenshots at 1280, 768 and 375 px and both dropdowns were produced for review. The Guides menu was captured from a local preview build only.

Outstanding
- Guides menu cannot go live until guide pages exist. The Guides landing page and menu targets are placeholders (`/guides/...`).
- The guide-improvement brief needs its guide number and title.
- Safari and Firefox untested. Contextual About links beyond the footer and the Medium card are not added to the homepage.

Next steps
- Supply the guide to review, then publish the first guides and switch `guides.status` to `public`.

## Stage 21: Knowledge Hub architecture and flagship Guides landing page

Status: ready for review. Nothing is published. The hub is built only when `GUIDES_PREVIEW=1`, or when site.config.json `guides.status` is `public` and a guide is `published`. Production currently builds 18 pages with no hub output, no Guides menu and no hub sitemap entries.

Where things live
- tools/hub.mjs: hub renderer and `{{hub:...}}` macros.
- src/guides/index.html: landing page. src/guides/preview-article.html: demo article (template "guide", noindex).
- src/content/hub/guides.json: inventory of 15 guides with status, overlap, intents, outline, research, visuals and author input. resources.json: seven planned resources, `file: null` until a PDF exists.
- docs/knowledge-hub/: ROUTE-MAP.md and EDITORIAL-INVENTORY.md (run `node tools/hub-docs.mjs`) and WORKFLOW.md (statuses, approval, publication, preview).

Preview: `GUIDES_PREVIEW=1 node tools/build.mjs`, output in public-preview/. Never upload public-preview/. Netlify deploy previews and branch deploys use it through netlify.toml contexts.

Tests: `npm test` runs tools/test-hub.mjs, which checks the inventory, that production has no hub output, and that the preview is noindex, outside the sitemap and free of fake downloads.


## Stage 22: Content First (first drafts of all fifteen guides)
- Drafts live in src/guides/<slug>.html with statuses in src/content/hub/guides.json. Statuses: review for GUIDE-01, 02, 03, 04 and 11, drafting for the rest. Production builds only guides whose status is published, so none of them is live.
- View drafts locally with GUIDES_PREVIEW=1 node tools/build.mjs and serve public-preview/. Netlify previews are not access protected, so netlify.toml has no preview contexts. Do not add them back unless Netlify password or SSO protection is switched on and verified.
- A guide cannot be published while it links to an unpublished guide (release check). Publish in linked batches or edit the links.
- To publish a guide, the author sets status published, adds published and reviewed dates to its meta and sets guides.status to public in site.config.json once the first batch is ready.
- Open research points and author decisions are in docs/knowledge-hub/RESEARCH-GAPS.md.


## Stage 23.1: progressive publication and GUIDE-01
- Each guide publishes on its own. In a production build links from a published guide to an unpublished one are removed and the words kept, and related guides, the Guides landing page and the Guides menu list only published pages. When a target is published the links return on the next build.
- Publishing one guide: set its status to published in src/content/hub/guides.json, add published and reviewed dates to its meta block, and set guides.status to public in site.config.json when the first guide is ready. Run node tools/build.mjs and npm test. Do not publish a guide whose status is review without the author's approval.
- Sources: add a source to src/content/hub/source-register.json only after checking it against its primary page, then add it to references.json. Never cite an unverified entry. Run node tools/hub-docs.mjs to refresh the readable register.
- GUIDE-01 review pack: docs/knowledge-hub/guide-01/.

## Stage 24: Knowledge Hub launch
Hub and two GUIDE-01 editions are published but noindex. To allow indexing set the edition's `indexing` to `index` in src/content/hub/guides.json (landing page: site.config.json guides.indexing). The 14 other guides show Coming soon as plain text until their status is `published`. See docs/knowledge-hub/WORKFLOW.md. Nothing is deployed by Claude.

## Stage 26: figures, registry and image SEO
Hub figures are defined once in `tools/figure-specs.mjs` (data, statistics, wording, alt text, citation). `tools/hub-figures.mjs` renders them on the page, `exportHub()` produces the standalone SVG (PNG via `tools/export-png.cjs`), and the build writes CSV and JSON next to them. `node tools/figure-registry.mjs` regenerates `docs/figures/registry.json` and `FIGURE-INVENTORY.md`. Macro: `{{hubfig:name#N|caption}}`. To add a figure: add a spec, a renderer entry in `createHubFigures`, then run the build, `node tools/export-png.cjs`, and revert unrelated regenerated PNGs. Figures reach ImageObject and the image sitemap through `FIGURES` and `pageFigs` only when the host page is indexable.

## Stage 25: GUIDE-02
Provider comparison data lives in src/content/hub/assessment-providers.json (single source for the table and the finder). Publishing and indexing follow docs/knowledge-hub/WORKFLOW.md.

## Stage 27: GUIDE-02 improvements
GUIDE-02 titles, overview counts, table layout, finder, provider verification and the two figures changed. Provider facts, status, date and basis live in src/content/hub/assessment-providers.json (verification, verifiedOn, source, basis, group) and feed the table, the overview counts and the provider sources list. Figure specs are in tools/figure-specs.mjs (hub-methods, hub-outcomecost). Draft image headers are in netlify.toml and must be removed when indexing is approved. See CHANGELOG.md.

## Stage 28: release audit
Read docs/seo/RELEASE-AUDIT-STAGE-28.md before enabling indexing. To switch a guide to index: set its indexing value in src/content/hub/guides.json (and guides.indexing in site.config.json for the hub), remove its X-Robots-Tag blocks from netlify.toml, add the guide to src/root/llms.txt, rebuild, run the tests and the post-deployment checklist in the report. Run `node tools/seo-audit.mjs` after a build for the URL inventory. Crawler policy: robots.txt is open to all user agents; changing training-crawler rules needs owner approval.

### Global external-link policy
Applied centrally in tools/external-links.mjs from tools/build.mjs, to every page. External means http(s) outside myspikyprofile.com, so neurodisruptors.com, mulfinger.com and kuma.partners are external. External links get target="_blank", rel="noopener" (other rel tokens are preserved, nofollow is never added), a visually hidden "opens in a new tab" note and, in body text, the external-link icon. Header, footer, navigation and tables carry the note without the icon. Internal links, #anchors, mailto and download links are unchanged. Authors write ordinary anchors, or use the existing ext helper and macros, and the build does the rest. Release check and the "Stage 28 link policy" test fail on any external link without target and rel or any internal link that opens a new tab. Current stage 28, outstanding and next steps are in CHANGELOG.md.

## Image SEO and visual discovery

Source: `src/content/image-assets.json` (alt, caption, landing page, Pinterest copy, category per released figure). `{{imgpv:ID}}` renders the compact preview, `{{imglibrary}}` the /visual-library/ grid. Run `node tools/image-registry.mjs` after a build to refresh `docs/seo/image-registry.*`. Tests: `node tools/test-images.mjs`. The fifteen deferred concepts are in `docs/seo/IMAGE-BACKLOG.md`.

Assessment views (26 Dec 2026): assets 16 to 19 carry an `app` block (areas, scale, items) that renders the crawlable table. `{{imgapp:ID}}` renders the figure with table and PNG and PDF downloads, `{{imgapp:ID:compact}}` omits the table. The images come from the app repo (`assets/msp2/*/…example…`); when the app changes an example, copy the new file, regenerate the 600 and 1200 px WebP and the PDF, and re-check the item names against `RC_CAT["en-GB"].strings`. The Giftedness example is held until its item names match the catalogue.

## Alignment with the assessment (26 December 2026)

The names of documents and tools on this site follow the My reports page of the application on neurodisruptors.com (V2-58). When the application renames or releases a document, update `HOME_REPORTS` in `tools/build.mjs`, `src/content/reports.html`, `src/pages/how-it-works.html`, `src/pages/discover.html`, the FAQ entry "What reports will I receive?" and the privacy wording that mentions optional usage statistics, then set `discovery.checked` in `site.config.json` only after reading the current application privacy notice. The report previews in `src/assets/img/preview-*` still show the early December design.
