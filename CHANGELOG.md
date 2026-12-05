# Changelog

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
