# Stage 41: social sharing audit

Status: implemented and tested locally. Platform previews were not tested on the platforms themselves (no access). Nothing was pushed or deployed.

## Root cause of the blurry homepage preview
- The live homepage image is byte-identical to the repository file: 1200 x 630 PNG, image/png, 412 KB, no redirect, no authentication, `cache-control: public, max-age=0, must-revalidate`. It is not low resolution, wrongly sized or badly compressed.
- The card itself was the weak point: the logo was about 48 px tall and the radar thin, so at the 400 to 550 px width LinkedIn shows, the wordmark measured about 110 px and the graph lines about 1 px. Platforms also recompress shared images.
- LinkedIn caches previews for days and keys the cache on the image URL, which did not change. Old versions of a card can therefore linger.
- Not established: how LinkedIn recompresses this particular image. That needs a manual Post Inspector run after upload.

## Changes
- Larger logo (62 to 64 px tall), larger headlines, subtitles 30 to 34 px, larger homepage radar.
- Six new page-specific cards: Guide 04, Guide 03 (examples), Guide 09, Guides hub, About, FAQ. Only privacy, terms and accessibility keep the generic card.
- og:image and twitter:image now carry `?v=41`; og:image:secure_url added; Article pages use og:type article with article:published_time, article:modified_time and article:author (Pinterest and Facebook).
- Guide 09 stays noindex; its card image is served with X-Robots-Tag noindex.
- Guide 02 card headline now reads "Spiky Profile Tests and Assessments Compared".
- Homepage social title "My Spiky Profile | Discover How Your Mind Works" and the supplied description are used for og and twitter tags only (new ogDescription field). The SEO title and description are unchanged.

## Technical compatibility (checked in code and the built HTML, not on the platforms)
| Platform | Needs | Status |
|---|---|---|
| LinkedIn | og:title, og:image 1200 x 630 absolute HTTPS | compatible; Post Inspector run needed |
| Facebook | og tags, article tags | compatible; Sharing Debugger run needed |
| WhatsApp | og:image under about 600 KB, og:title, og:description | compatible; manual send needed |
| X | twitter:card summary_large_image, twitter:image and alt | compatible; Card Validator no longer available, manual post needed |
| Pinterest | og tags, article metadata, large image | compatible; Rich Pins validator run needed |
| Threads | uses og tags | compatible; manual check needed |
| Telegram | og tags | compatible; manual check needed |
| iMessage | og tags, image fetched without cookies | compatible; manual check needed |
| Slack | og tags, unfurl | compatible; manual check needed |
| Microsoft Teams | og tags | compatible; manual check needed |

## Page audit (all 24 built pages)
| Path | Indexing | og:type | Card | Size | Tags complete |
|---|---|---|---|---|---|
| /about/ | index | website | about.png | 1200 x 630 | yes |
| /accessibility/ | index | website | og-image.png | 1200 x 630 | yes |
| /discover/ | index | website | discover.png | 1200 x 630 | yes |
| /faq/ | index | website | faq.png | 1200 x 630 | yes |
| /for-coaches/ | index | website | for-coaches.png | 1200 x 630 | yes |
| /guides/complete-guide-to-spiky-profiles/ | index | article | guide-essential.png | 1200 x 630 | yes |
| /guides/how-to-create-your-own-spiky-profile/ | index | article | guide-create.png | 1200 x 630 | yes |
| /guides/ | index | website | guides.png | 1200 x 630 | yes |
| /guides/spiky-profile-examples/ | index | article | guide-examples.png | 1200 x 630 | yes |
| /guides/spiky-profile-scientific-evidence/ | index | article | guide-scientific.png | 1200 x 630 | yes |
| /guides/spiky-profile-tests-compared/ | index | article | guide-assessments.png | 1200 x 630 | yes |
| /guides/why-difficult-things-feel-easy/ | noindex | article | guide-why-difficult.png | 1200 x 630 | yes |
| /how-it-works/ | index | website | how-it-works.png | 1200 x 630 | yes |
| / | index | website | home.png | 1200 x 630 | yes |
| /privacy/ | index | website | og-image.png | 1200 x 630 | yes |
| /research/ | index | article | research.png | 1200 x 630 | yes |
| /spiky-profile-template/ | index | website | spiky-profile-template.png | 1200 x 630 | yes |
| /terms/ | index | website | og-image.png | 1200 x 630 | yes |
| /understand-your-mind/adhd/ | index | website | adhd.png | 1200 x 630 | yes |
| /understand-your-mind/autism/ | index | website | autism.png | 1200 x 630 | yes |
| /understand-your-mind/dyslexia/ | index | website | dyslexia.png | 1200 x 630 | yes |
| /understand-your-mind/giftedness/ | index | website | giftedness.png | 1200 x 630 | yes |
| /understand-your-mind/ | index | website | understand-your-mind.png | 1200 x 630 | yes |
| /what-is-a-spiky-profile/ | index | website | what-is-a-spiky-profile.png | 1200 x 630 | yes |

All pages: absolute HTTPS URLs, og:url equals the canonical, metadata present in the initial HTML, twitter:image equals og:image, alt text present. Share buttons pass only public page URLs.

## Needs manual verification after upload
LinkedIn Post Inspector, Facebook Sharing Debugger, Pinterest Rich Pins validator, and a real post or message on X, WhatsApp, Telegram, iMessage, Slack, Teams and Threads. Re-scrape the homepage and the six new pages.
