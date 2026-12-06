# Research gaps and open decisions (Stage 22)

Status of the drafts: GUIDE-01, 02, 03, 04 and 11 are in review. The other ten are first drafts. None is approved or published, and none is built into production.

## Sources
All citations in the drafts come from src/content/references.json, where every entry was checked against its primary page. No citation was added in Stage 22.

Twenty further candidate sources were identified for a second pass (keys: SHENHAV-2017, ZELL-2014, DIAMOND-2013, KOFLER-2013, HUPFELD-2019, FARAONE-2021, HULL-2017, ROBERTSON-2017, KENNY-2016, SNOWLING-2020, FOLEY-NICPON-2011, REIS-2014, DEARY-2000, LIM-2010, ARNSTEN-2009, FUCHS-2014, PAULHUS-2007, REBER-2004, ACAS-ADJ, GOVUK-RA, BPS-TESTING, CIPD-2024). Their full citation text was not carried into the editing session, so none has been entered. Each must be re-opened at its primary page and entered with a checked date before the drafts rely on it. Until then the drafts say "the author's professional observation" wherever a claim has no listed source.

## Open points per guide
- 01 Complete guide: author to confirm the definition wording, which parts are his own framework, and whether the explainer at /what-is-a-spiky-profile/ stays canonical for the definition. The guide currently summarises and routes to it.
- 02 Tests compared: compares categories only and names no commercial provider. Ownership is disclosed. Statements about clinical assessment, screening questionnaires and workplace tools are general and need one cited source each (candidates: BPS-TESTING, GOVUK-RA). No provider, price, date or method is claimed. Author to confirm the disclosure wording.
- 03 Examples: all values invented and labelled. No research gap.
- 04 How to create: the six-step method is the author's own and is labelled as such. No evidence is claimed that it is valid or reliable.
- 05, 06, 07, 08 Condition guides: group-level statements rest on WILSON-2024, DAWSON-2007, MIYAKE-2000, DELPHI-2025, IDA-2025, TAYLOR-2022, NAGC. Dyslexia definition wording should be copied from the primary source rather than paraphrased. Giftedness identification practice needs a second source.
- 09 Why difficult things feel easy: mechanism is described at the level of unevenness only. No explanation of why a given task feels easy is claimed.
- 10 At work: adjustments are labelled as the author's practice. A UK source on reasonable adjustments (candidates: ACAS-ADJ, GOVUK-RA) is needed before the guide says anything about rights. The guide currently says it is not legal advice.
- 11 Ease, effort and energy: the three-part framework is the author's and is labelled as unvalidated. No source is claimed for the four combinations.
- 12 Can it change: no research is claimed that a profile shape changes. The guide separates self-rating from underlying ability. A source on test-retest or practice effects would strengthen it.
- 13 How to read the graph: no gap beyond the usual limits.
- 14 Without a diagnosis: relies on SCHRETLEN-2003, CLEVELAND-ND, HARVARD-ND, NICE.
- 15 Explaining to others: example phrases are the author's. Label retained.

## Author decisions needed
1. Approve, edit or reject each draft. Nothing sets a published or reviewed date until he does.
2. Confirm publication batches. The release check fails if a published guide links to an unpublished one, so guide 01 needs 05, 06, 07, 08, 13 and 14 published first, or those links removed from it.
3. Confirm whether Neurodisruptors links (currently in guides 10 and 15 only) are wanted elsewhere.
4. Confirm that the GitHub repository is private. Draft source files in src/guides/ are readable by anyone who can see the repository.
5. Decide whether the Guides menu opens after the first batch (site.config.json guides.status).

## Preview protection
Netlify reports no password protection and no SSO on the project, so deploy previews would be public. Preview contexts were removed from netlify.toml. Drafts can be viewed only through the local preview build (GUIDES_PREVIEW=1 node tools/build.mjs). A noindex tag is not access control.
