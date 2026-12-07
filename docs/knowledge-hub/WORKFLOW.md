# Knowledge Hub workflow

## Statuses

planned, drafting, review, approved, published. The status of each guide lives in src/content/hub/guides.json.

## Rules

1. A guide page is built for production only when its status is "published" and site.config.json guides.status is "public".
2. While guides.status is "closed" (the current value) production contains no /guides/ output, no Guides menu, no hub links and no hub sitemap entries. The Guides menu on the production site stays off.
3. Nothing moves to approved without the author's written approval of the text, the sources and the examples.
4. Nothing moves to published without the owner uploading the release. Claude never publishes, pushes or deploys.
5. Examples are fictional and say so. No guide diagnoses, and no guide links a profile shape to a condition.

## Steps for one guide

1. planned: the inventory entry holds the intent, outline, research requirements, visuals and author input needed.
2. drafting: the page is added at src/guides/<slug>.html with `<!--meta {...}-->` (template "guide", guideId, path). It appears only in the preview build.
3. review: the author reviews the preview. Changes are made in the same file.
4. approved: the author approves. The review date is added to the meta.
5. published: status set to "published" in guides.json. The page is then built for production, added to the sitemap and linked from the landing page. If the hub itself is still closed, the owner opens it by setting guides.status to "public" in the same release.

## Preview mechanism

GUIDES_PREVIEW=1 node tools/build.mjs writes the whole site plus the hub to public-preview/. Every hub page carries noindex and a visible preview bar, has no canonical, is excluded from the sitemap, and robots.txt in the preview disallows everything. Navigation in the preview resolves to real preview pages and passes the same release checks.

netlify.toml sets the deploy-preview and branch-deploy contexts to this command and to publish public-preview. The production context is unchanged. The preview build cannot ship to production because production never reads public-preview. Robots.txt is not relied on for protection: indexing is blocked by noindex and by the pages not existing in the production build.

## Checks before any publication

node tools/build.mjs, npm test, node spiky-docs/checks/predeploy.mjs where present, and a review of the preview in a browser.

## Stage 24: editions, indexing and Coming soon
GUIDE-01 has two editions in guides.json (editions array). Each has its own status and indexing value.
- status published: the page is built, linked from the hub and related guides, and the Coming soon label is removed.
- indexing noindex (current): the page is live with a self-referencing canonical and noindex, follow. It is not in the sitemap and has no Article or BreadcrumbList JSON-LD.
- indexing index: change the value to "index" for that edition and rebuild. The page gains index, follow, Article and BreadcrumbList JSON-LD and a sitemap entry.
- Hub landing page: site.config.json guides.indexing, same values.
- Every guide that is not published appears only as a title with the words Coming soon, as plain text. No page, link, sitemap entry or structured data exists for it, and its URL returns 404.
- Publishing another guide needs only status "published" in guides.json.

## Stage 26: figures
Figures live in tools/figure-specs.mjs. Never draw bar widths with style attributes (CSP). Qualitative levels are labelled fictional. Every new figure needs a spec, alt text, a takeaway, limits, verified source keys only, and a regenerated registry.

## Stage 34 additions

- Guide figures with a shared row layout live in tools/guide-figures.mjs and are placed with `{{gfig:key|caption}}`. Add new keys there, never hand-draw SVG in a guide.
- Worksheets are produced by tools/make-worksheet.py (reportlab and pypdf). Re-run it and commit both PDFs when the worksheet changes.
- Do not run tools/export-png.cjs to render new figures: it regenerates every existing PNG. Render only the new SVGs.
- Expert commentary (Kirby) is labelled as such and is never presented as research evidence or endorsement.
