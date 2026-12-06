# Research gaps and open decisions

## Stage 23.1 update (current)
- The master list of sources is now src/content/hub/source-register.json, with a readable copy in SOURCE-REGISTER.md. Only entries marked verified may be cited. It holds 18 verified sources. Two were added in Stage 23.1 (SHENHAV-2017, DANG-2020) and DELPHI-2025 was re-checked.
- The twenty candidate sources lost in the session reset are recorded as unverified and are not cited anywhere. Two more were checked in Stage 23.1 and are now verified (SHENHAV-2017 and DANG-2020). The other keys remain unverified until their details are recovered from primary pages.
- GUIDE-01 was rewritten and is documented in docs/knowledge-hub/guide-01/ (assessment, claim map, author input, review copy).
- The other fourteen drafts were not touched. All fourteen other guide files still contain the phrase "the author's professional observation" or similar for statements that have no supplied basis (between one and three times each). The Guides landing page text has one occurrence to check as well. Those statements must be rewritten as sourced claims, as labelled conceptual perspective, or removed before any of those guides goes to review. Until then they are not review-ready.
- Statements about the author's practice are allowed only where the author supplies them or approved site text already says them.

## Stage 22 notes (kept for the record)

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

## Stage 24 corrections log and open gaps
Corrections applied to the master texts (original, correction, source):
1. Scientific review section 4: "adults without identified neurological or psychiatric conditions" changed to "adults without significant health problems". Source: Schretlen, Munro, Anthony and Pearlson (2003), abstract, PMID 14632245.
2. Schretlen reference: "et al." replaced by the full author list. Source: same record.
3. Miyake reference: "et al." in the essential guide replaced by the full author list and subtitle. Source: doi 10.1006/cogp.1999.0734.
4. Carroll reference: the abbreviated title replaced by the full title, authors and pages from the register. Source: Aston University open-access record.
5. NAGC: the single generic reference replaced by two documents, NAGC-2019 (definition of giftedness) and NAGC-2E (twice-exceptional position statement).
6. Dr and Dr. normalised to the site style "Dr.". Page ranges follow the register style.
Open verification gaps:
- Grant (2009) and Doyle (2017), the chapters Doyle (2020) cites for the term, have not been read. The origin of the term is stated as not established.
- NAGC-2E has no publication year in the register.
- The canonical destinations of neurodisruptors.com, mulfinger.com and kuma.partners could not be fetched. The links use the URLs in site.config.json. Owner to confirm.
- The "attention regulation" wording in the master has no primary source in the register.
- No Gemini dossier was supplied.
- Published and updated dates are set to 2026-12-06. Adjust if the upload happens later.
- Only Chromium was tested. Firefox and WebKit were not available.

## Stage 25 (GUIDE-02) open verification
- Every provider fact (prices, durations, item counts, certifications, "clinically reviewed", 26,000 learners, PATOSS) is taken from the master text and was not re-checked against the provider pages on release. Owner or a later stage must verify before indexing is enabled.
- Provider links in the table go to the URLs given in the master. Standardised and clinical rows have no link by design.
- The Genius Finder price discrepancy (GBP 42 versus packages from GBP 45) is shown as a table note.
- Not verified: Squirrel Coach and Exceptional Individuals data-handling statements, Do-IT age and device advice, Lexxic use of Do-IT profiling.
- Neutrality: the author owns My Spiky Profile, which is listed first in the article's order. The disclosure appears before the comparison and in the evidence note.
- Hero image (still life of profile sheets and a magnifying glass, 3:2, WebP, spiky-profile-assessments-comparison-2026.webp) not created.

## GUIDE-02 provider verification (Stage 27)
Not verified (pages not found): NeurodiversAtSea, Squirrel Coach, Spiky Minds. Partly verified from search extracts on 2026-12-06: Exceptional Individuals, My Genius Finder, Do-IT Neurodiversity Profiler + (price from third-party pages), Cognassist, Genius Within Positive Assessment, Lexxic. Open: confirm free access for Exceptional Individuals, the Do-IT price at source, and the three missing pages by opening them in a browser.
