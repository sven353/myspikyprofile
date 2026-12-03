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
| `src/assets/js/site.js` | The only script: mobile menu, submenu, FAQ accordion, the conditions graphic |
| `src/assets/fonts/` | Inter, self-hosted, SIL Open Font License (licence file included) |
| `src/assets/img/` | Founder photograph, book cover, example report pages, logo and social image |
| `src/assets/img/brand/` | Wordmarks (horizontal and compact, light and dark) and the mark, as SVG and PNG |
| `src/downloads/` | High-resolution PNG versions of the downloadable graphics |
| `src/root/` | Files served at the site root: favicons, the web manifest and the IndexNow key file |
| `tools/build.mjs` | The build and release checks |
| `plugins/indexnow/` | Netlify build plugin that submits URLs to IndexNow after a production deploy |
| `tools/indexnow.mjs`, `tools/test-indexnow.mjs` | Manual submission tool and the tests for the IndexNow integration. Not used by Netlify |
| `tools/graphics.mjs` | Every graph and illustration, drawn as SVG from the illustrative values |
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
