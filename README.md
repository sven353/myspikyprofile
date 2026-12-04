# myspikyprofile.com

The public website for My Spiky Profile, part of the Neurodisruptors initiative by Dr. Sven Mulfinger.
A static website with no database, no accounts, no forms, no analytics and no tracking cookies.
The discovery experience itself runs on neurodisruptors.com; this site links to it from `/discover/`.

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
| `src/content/faq.json` | All FAQ questions and answers. `"home": true` also shows a question on the homepage |
| `src/content/references.json` | Sources cited on the educational pages, with the date each link was checked |
| `src/assets/css/site.css` | All styles. Design tokens (colours, type, spacing) are at the top |
| `src/assets/js/site.js` | Site script: mobile menu, submenu, FAQ accordion, copy citation, effort slider, matrix selection |
| `src/assets/js/spiky-charts.js` | Shared graph renderer and interaction (even vs spiky switch, Natural/Supported/Overloaded selector, Compare with Natural). Loaded only on pages that contain a wave graph |
| `src/assets/fonts/` | Inter, self-hosted, SIL Open Font License (licence file included) |
| `src/assets/img/` | Founder photograph, book cover, example report pages, logo and social image |
| `src/assets/img/brand/` | Wordmarks (horizontal and compact, light and dark) and the mark, as SVG and PNG |
| `src/downloads/` | High-resolution PNG versions of the downloadable graphics |
| `src/root/` | Files served at the site root: favicons, the web manifest and the IndexNow key file |
| `tools/build.mjs` | The build and release checks |
| `plugins/indexnow/` | Netlify build plugin that submits URLs to IndexNow after a production deploy |
| `tools/indexnow.mjs`, `tools/test-indexnow.mjs` | Manual submission tool and the tests for the IndexNow integration. Not used by Netlify |
| `tools/graphics.mjs` | Illustrative values and the non-wave illustrations (effort, hidden effort, matrix, Venn, dimensions, relationships) drawn as SVG |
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

## IndexNow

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
