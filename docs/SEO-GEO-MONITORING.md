# SEO and GEO monitoring (from the indexing release)

The site has no analytics and no cookies (privacy notice). Nothing here adds tracking. Metrics come from search-engine tools and Netlify only where the owner has access.

| Metric | Source | Status |
|---|---|---|
| Indexed pages (six guides) | Search Console Pages report, URL Inspection | owner access needed |
| Impressions, clicks, queries | Search Console Performance | owner access needed |
| Image search | Search Console, image search type; Bing Webmaster | owner access needed |
| Sitemap status | Search Console, Bing | owner access needed |
| Referring domains | Search Console Links; Bing | owner access needed |
| Worksheet downloads | Not measurable without analytics; Netlify logs if enabled | unavailable |
| Discovery tool visits from articles | Not measurable without analytics; Netlify referrer data if enabled | unavailable |
| AI citations | Manual checks of named queries in AI assistants, recorded with date | manual only |

Weekly routine (10 minutes): check coverage and errors, note new queries and impressions, check sitemap fetch date, test five named queries in two AI assistants, log observations with dates. Do not record unavailable metrics as zero.

First meaningful review: 30 days after the release goes live. Before then, indexation is expected to be partial and impression counts are not informative.

## Stage 38 additions
- Baseline (2026-12-07, before submission): search impressions and indexed pages are not yet recorded; capture the Search Console and Bing Webmaster figures on the day the Stage 38 release goes live, using existing privacy-compliant sources only.
- Submission is not indexing: record the sitemap submission date, the URL Inspection requests and the IndexNow ping separately from the date a page is first confirmed indexed.
- Guide 09 and Guide 04 are noindex and outside the sitemap until the owner approves them; request indexing only after that.
- 30-day review: 30 days after go-live, compare indexed pages, impressions and named-query checks against the baseline.
