# Changelog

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
