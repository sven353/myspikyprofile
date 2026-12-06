# Bing crawling and indexing investigation (6 December 2026)

Trigger: Bing Webmaster Tools URL Inspection for https://myspikyprofile.com/ reports "Discovered but not crawled", "URL cannot appear on Bing", discovered 3 December 2026, indexing already requested.

Method: read-only. Production was read from a real Chrome session (default user agent) and from the Netlify project and deploy records. The shell cannot reach the production host and a browser cannot send a Bingbot user agent, so crawler-specific responses were not tested. Production commit at the time: 32b7b6f (deploy 6b15a74, 2026-12-06).

## Results

| # | Check | Result | Evidence |
| --- | --- | --- | --- |
| 1 | Bingbot permissions in robots.txt | PASS | 200. One group, `User-agent: *` with `Allow: /`, no Disallow, no crawl-delay, no Bingbot rule, Sitemap line present. |
| 2 | HTTP status and headers for Bingbot | PASS for a normal browser, NOT VERIFIED for a Bingbot user agent | Home 200, HTML, 121 kB. No bot-specific response could be requested. |
| 3 | Netlify security, firewall, bot protection | NOT VERIFIED (partial evidence) | Project has no password or SSO protection. No functions or edge functions are deployed. 8 header rules and 8 redirect rules processed without errors. netlify.toml has no user-agent conditions. Account-level firewall or bot settings are not readable from here. |
| 4 | Canonical and redirects | PASS | Canonical is https://myspikyprofile.com/. Opening http://www.myspikyprofile.com/ ended on https://myspikyprofile.com/. |
| 5 | Meta robots and X-Robots-Tag | PASS | Home: `index, follow`, no X-Robots-Tag. robots.txt, sitemap.xml and the home page carry no noindex header. The IndexNow key file carries `noindex` by design. The hub and guides are noindex by design and are not the inspected URL. |
| 6 | XML sitemap | PASS for availability and validity, NOT VERIFIED for Bing processing | 200, application/xml, XML declaration, 17 URLs. Whether Bing has fetched it is shown only under Sitemaps in Bing Webmaster Tools. |
| 7 | Bing Webmaster Tools verification | NOT VERIFIED | No msvalidate meta tag in the page. BingSiteAuth.xml returns 404. Verification is therefore by DNS CNAME, by Google Search Console import or by another method not visible in the repository. The screenshot shows a property named "www.myspikyprofi..." while the URL inspected is the non-www address. Check which property is verified. |
| 8 | IndexNow key accessibility | PASS | /9b23ad85af874c2b99bc6e8bdcaa729e.txt returns 200, plain text of 32 characters, not HTML. The build test also checks the file. |
| 9 | IndexNow submission responses | NOT VERIFIED | Netlify reports plugin_state success for the deploy. Response codes and log text are not available here. See IndexNow in Bing Webmaster Tools. |
| 10 | Bingbot versus Googlebot content | NOT VERIFIED | Not testable here. No code path in the repository varies by user agent and no functions or edge functions exist, so a difference is not expected. |
| 11 | DNS, HTTPS, hostname | PASS for HTTPS and hostname, NOT VERIFIED for DNS records | HTTPS loads, www redirects to the apex, canonical and sitemap use the apex. DNS records could not be read. |
| 12 | Server-generated HTML | PASS | Home HTML contains an h1, JSON-LD and about 17,700 characters of visible text without running any script. |

## Conclusion

No technical fault was found. Bing first discovered the URL three days before the check. The status matches the normal state of a newly discovered site and does not by itself show a block. Items 2, 3, 7, 9 and 10 remain unverified and need owner checks in Bing Webmaster Tools and Netlify. No working SEO configuration was changed.

## Owner checks

1. Bing Webmaster Tools, Sitemaps: confirm https://myspikyprofile.com/sitemap.xml is submitted and shows a successful fetch with 17 URLs.
2. Confirm which property is verified (www or apex). If only www is verified, add and verify https://myspikyprofile.com and submit the sitemap there.
3. URL Inspection, Live URL tab: record the result. "URL can be indexed" means Bing can fetch the page.
4. Robots.txt Tester and Verify Bingbot (Tools and Enhancements): test / and /sitemap.xml.
5. IndexNow page: confirm submissions from the deploy appear and note any non-2xx response.
6. Netlify, Site configuration, Security: confirm no firewall, bot-challenge or rate-limit rule applies to Bingbot.
7. Do not repeat Request indexing daily. Re-inspect after one to two weeks. Page quality and links from other sites influence how soon Bing crawls a new domain.
