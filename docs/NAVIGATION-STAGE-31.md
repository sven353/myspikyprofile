# Navigation and Knowledge Hub, Stage 31

Baseline: main at 6204d1a (Stage 30). Not deployed. No URL, canonical, robots, sitemap, image sitemap, llms.txt or structured data change. A build of the baseline and a build of this release differ only in the header and footer markup, the hub page, the reader-choice and related-guides blocks inside the guides, site.js, editorial.css and the asset version query string. A script compared title, description, canonical, robots, Open Graph, alternate links and every JSON-LD block of all 22 pages: no difference.

## Previous and proposed navigation

Previous: Understand (What is a Spiky Profile?, How it works, Understand your mind, Our perspective, FAQ), Guides (Foundations, Neurodivergence, Everyday life, Free resources, Explore all guides), For professionals, Discover my profile.

Proposed (live in this release):

| Group | Item | Destination | Shown when |
| --- | --- | --- | --- |
| Spiky Profiles | What is a Spiky Profile? | /what-is-a-spiky-profile/ | always |
| Spiky Profiles | Spiky Profile examples | /guides/#examples (switches to the GUIDE-03 route once it is published) | hub is public |
| Spiky Profiles | How to read your profile | GUIDE-13 route | GUIDE-13 published (not yet, so hidden) |
| Spiky Profiles | Tests and assessments | /guides/spiky-profile-tests-compared/ | GUIDE-02 published |
| Spiky Profiles | How our tool works | /how-it-works/ | always |
| Spiky Profiles | Frequently asked questions | /faq/ | always |
| Knowledge Hub | Scientific evidence | /guides/spiky-profile-scientific-evidence/ | GUIDE-01 scientific published |
| Knowledge Hub | ADHD, Autism, Dyslexia, Giftedness | /understand-your-mind/adhd/ and the three siblings | always |
| Knowledge Hub | Everyday life and work | /guides/#everyday-life | at least one published guide in that category (not yet, so hidden) |
| Knowledge Hub | Explore all guides | /guides/ | hub is public |
| For professionals | | /for-coaches/ | always |
| Discover my profile | primary button | existing discovery destination | always |

The rules live in the NAV constant in tools/build.mjs. An item whose href function returns nothing is dropped, so no link can point to an unpublished page.

## Route mapping (all 22 built pages)

| Route | Header | Footer | Other contextual links |
| --- | --- | --- | --- |
| / | brand | brand | |
| /what-is-a-spiky-profile/ | Spiky Profiles | Spiky Profiles | hub, articles |
| /how-it-works/ | Spiky Profiles | Spiky Profiles | |
| /faq/ | Spiky Profiles | Information | |
| /discover/ | CTA (external destination) | Spiky Profiles | |
| /spiky-profile-template/ | none | Spiky Profiles | pages and hub |
| /guides/ | Knowledge Hub | Knowledge Hub | |
| /guides/complete-guide-to-spiky-profiles/ | via hub, hub question list, featured pair | Knowledge Hub | reciprocal link in the other article |
| /guides/spiky-profile-scientific-evidence/ | Knowledge Hub | Knowledge Hub | reciprocal link in the other article |
| /guides/spiky-profile-tests-compared/ | Spiky Profiles | Knowledge Hub | hub question list and its own hub band |
| /understand-your-mind/ | via Knowledge Hub topic pages | Knowledge Hub | hub topics block |
| /understand-your-mind/adhd/, autism/, dyslexia/, giftedness/ | Knowledge Hub | Knowledge Hub | hub topics block |
| /research/ (Our perspective) | none | Information | hub topics block, existing in-page links |
| /for-coaches/ | For professionals | Professionals | |
| /about/ | none | Professionals | article bylines |
| /privacy/, /terms/, /accessibility/ | none | Information | |
| /404.html | standard header | standard footer | |

Our perspective leaves the header and stays reachable from the footer, the hub topics block and existing contextual links. Neurodisruptors, Mulfinger.com and Kuma.partners stay in the footer and in the existing contextual links.

## Knowledge Hub changes

- Public lists show published guides only. No article numbers, no Published badge, no Coming soon entries, no status chips. The 15-guide editorial inventory in src/content/hub/guides.json is untouched, and the preview build (GUIDES_PREVIEW=1) still shows every status.
- The essential guide and the scientific evidence review are presented as two complementary ways to understand Spiky Profiles, on the hub and in a block at the top of each article, with reciprocal crawlable links.
- The assessment comparison has its own hub band and is not described as part of the pair.
- The hub grows by itself: a category section under Explore all guides appears when its first guide is published, and the Everyday life and work menu item appears with it.
- Related guides inside an article now list published guides only (all current related guides are unpublished, so the three articles no longer show that block). This is the one visible change inside the articles. Their body text, references, URLs and metadata are unchanged.

## Accessibility behaviour

Menus open by click or tap. ArrowDown on a menu button opens it and moves into it. ArrowDown, ArrowUp, Home and End move between links, Escape closes and returns focus to the button, Tab continues in order. On small screens the menu is a stacked panel; closing on focus change was turned off there because it moved the next button from under the finger (found in testing, present before this stage). Without JavaScript every menu stays visible in the stacked panel.
