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
