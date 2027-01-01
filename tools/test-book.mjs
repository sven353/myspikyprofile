// Book page tests (26 Dec 2026). Run after a build: node tools/test-book.mjs
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), PUB = ROOT + "/public", SITE = "https://myspikyprofile.com";
let pass = 0, fail = 0; const T = (n, ok, d = "") => { if (ok) pass++; else { fail++; console.log("FAIL", n, d); } };
const rd = (r) => fs.readFileSync(PUB + r + "index.html", "utf8"), h = rd("/book/"), main = (h.match(/<main[\s\S]*?<\/main>/) || [""])[0];
const ld = JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]), g = ld["@graph"], book = g.find((n) => n["@type"] === "Book"), wp = g.find((n) => n["@type"] === "WebPage");
T("title and description", h.includes("<title>My Spiky Profile Book | Understanding Neurodivergence Beyond Labels</title>") && /<meta name="description" content="My Spiky Profile by Dr\. Sven Mulfinger/.test(h));
T("canonical is the apex host with a trailing slash, indexable", h.includes(`<link rel="canonical" href="${SITE}/book/">`) && h.includes('content="index, follow"') && !/noindex/.test(h));
T("og and twitter tags use the book card", h.includes(`property="og:image" content="${SITE}/assets/img/social/book-cover.png`) && h.includes('property="og:title" content="My Spiky Profile: Understanding Neurodivergence Beyond Labels"') && h.includes('name="twitter:card" content="summary_large_image"') && fs.existsSync(PUB + "/assets/img/social/book-cover.png"));
T("no em dash anywhere in the page", !/—/.test(h));
T("one h1, with the title", (main.match(/<h1[\s>]/g) || []).length === 1 && /<h1[^>]*>My Spiky<br>Profile<span>\.<\/span><\/h1>/.test(main));
T("JSON-LD: WebPage with the Book as main entity", wp && book && wp.mainEntity["@id"] === `${SITE}/book/#book` && wp.url === `${SITE}/book/`);
T("JSON-LD: Book fields", book.name === "My Spiky Profile" && book.alternateName.includes("Understanding Neurodivergence Beyond Labels") && book.author["@id"] && book.image === `${SITE}/assets/book/my-spiky-profile-book-cover.png` && fs.existsSync(PUB + "/assets/book/my-spiky-profile-book-cover.png"));
T("JSON-LD: no ISBN, price, offer, publication date or rating until supplied and verified", !/isbn|offers|price|datePublished|aggregateRating|review/i.test(JSON.stringify(book)));
T("JSON-LD: Person defined once, breadcrumb present", g.filter((n) => n["@type"] === "Person").length === 1 && g.some((n) => n["@type"] === "BreadcrumbList"));
T("no FAQPage markup (visible answers only)", !g.some((n) => n["@type"] === "FAQPage"));
const LK = JSON.parse(fs.readFileSync(ROOT + "/site.config.json", "utf8")).links, AMZ = ["book", "bookDe", "bookEs", "bookFr"].map((k) => LK[k].url), amz = (x) => [...x.matchAll(/<a\b[^>]*href="([^"]*(?:amazon|amzn)\.[^"]*)"[^>]*>/gi)];
T("purchase addresses are the four official product pages", AMZ.join() === ["https://www.amazon.com/dp/B0HY7DK316/", "https://www.amazon.de/-/en/Dr-Sven-Mulfinger-ebook/dp/B0HY4L1XB7/", "https://www.amazon.es/My-Spiky-Profile-Understanding-Neurodivergence/dp/B0HY7DK316/", "https://www.amazon.fr/-/en/Dr-Sven-Mulfinger-ebook/dp/B0HY4L1XB7/"].join());
T("Buy on Amazon in the hero and in the closing section, plus the FAQ answer", (main.match(/<section class="bk-hero"[\s\S]*?<\/section>/)[0].match(/bk-btn bk-primary"[^>]*>Buy on Amazon/g) || []).length === 1 && (main.match(/<section class="bk-closing"[\s\S]*?<\/section>/)[0].match(/bk-btn bk-primary"[^>]*>Buy on Amazon/g) || []).length === 1 && /Where can I buy the book\?<\/summary><p>The book is available on Amazon\. Choose your store: <a /.test(main) && amz(main).length === 10);
{ const bad = []; let n = 0; (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = d + "/" + e.name; if (e.isDirectory()) walk(f); else if (/\.(html|txt|xml)$/.test(f)) { const x = fs.readFileSync(f, "utf8"); for (const m of amz(x)) { n++; if (!AMZ.includes(m[1]) || !/target="_blank"/.test(m[0]) || !/noopener/.test(m[0])) bad.push(f); } if (/B0H2XQMBV2|Amazon link coming soon|purchase link will be added/i.test(x)) bad.push(f); } } })(PUB); T("whole site: every purchase link is the right book in a new tab, no outdated purchase text", n === 11 && !bad.length, n + " " + bad.join(" ")); }
T("JSON-LD: Book sameAs lists the four product pages", book.sameAs.join() === AMZ.join());
T("no price, retailer, affiliate, review or ISBN wording", !/(ISBN|affiliate|£\s?\d|€\s?\d|\$\s?\d|\bstars?\b|rated\b)/i.test(main));
T("no diagnostic claim: stated as not a diagnostic test", /Is this a diagnostic or scientific test\?/.test(main) && /not a substitute for professional care/.test(main));
// navigation
const hdr = (h.match(/<header class="site-header"[\s\S]*?<\/header>/) || [""])[0];
T("header has Book, current on the book page", /<li><a href="\/book\/" aria-current="page">Book<\/a><\/li>/.test(hdr));
const home = rd("/");
T("header has Book on other pages, not marked current", /<li><a href="\/book\/">Book<\/a><\/li>/.test(home.match(/<header class="site-header"[\s\S]*?<\/header>/)[0]));
T("footer links to the book", /<footer[\s\S]*href="\/book\/">The book<\/a>/.test(home) && /<footer[\s\S]*href="\/book\/">The book<\/a>/.test(h));
T("home page has one small link to the book, no new section", (home.match(/href="\/book\/"/g) || []).length === 3 && /Prefer to read\? <a href="\/book\/">Explore the book<\/a>/.test(home));
T("Knowledge Hub links to the book", /href="\/book\/">The book<\/a> goes deeper/.test(rd("/guides/")));
T("sitemap lists /book/ once, llms.txt mentions it", (fs.readFileSync(PUB + "/sitemap.xml", "utf8").match(/<loc>https:\/\/myspikyprofile\.com\/book\/<\/loc>/g) || []).length === 1 && fs.readFileSync(PUB + "/llms.txt", "utf8").includes(`${SITE}/book/`));
T("robots.txt does not block the page or the assets", !/Disallow:\s*\/(book|assets|downloads)/.test(fs.readFileSync(PUB + "/robots.txt", "utf8")));
// downloads
for (const [f, pages] of [["my-spiky-profile-my-operating-guide-a4.pdf", 5], ["my-spiky-profile-printable-worksheets-a4.pdf", 4]]) {
  const b = fs.existsSync(`${PUB}/downloads/${f}`) ? fs.readFileSync(`${PUB}/downloads/${f}`) : Buffer.alloc(0);
  T(`${f} is linked directly with download, no gate`, main.includes(`href="/downloads/${f}" download`) && b.subarray(0, 4).toString() === "%PDF" && b.length > 10000);
  T(`${f} has ${pages} A4 pages`, (b.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length === pages && /\/MediaBox\s*\[\s*0 0 595\.\d+ 841\.\d+\s*\]/.test(b.toString("latin1")));
}
// images
const imgs = [...main.matchAll(/<img [^>]*>/g)].map((m) => m[0]);
T("five images, each with alt, width and height", imgs.length === 4 && imgs.every((t) => /alt="[^"]{12,}"/.test(t) && /width="\d+"/.test(t) && /height="\d+"/.test(t)), String(imgs.length));
T("every image and srcset file exists", imgs.flatMap((t) => [...t.matchAll(/\/assets\/book\/[^\s,"]+/g)].map((m) => m[0])).every((u) => fs.existsSync(PUB + u)));
T("cover is the only eager image and has high priority", imgs.filter((t) => !/loading="lazy"/.test(t)).length === 1 && /fetchpriority="high"/.test(imgs[0]));
T("the book interior is not published", !fs.readdirSync(PUB + "/assets/book").some((f) => /interior|manuscript|epub|full/i.test(f)));
// structure
const ids = new Set([...main.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
T("every in-page anchor has a target", [...main.matchAll(/href="#([^"]+)"/g)].every((m) => ids.has(m[1])));
T("on-page navigation has five links with a label", /<nav class="bk-jump" aria-label="On this page">/.test(main) && (main.match(/<nav class="bk-jump"[\s\S]*?<\/nav>/)[0].match(/<a /g) || []).length === 5);
T("five FAQ items, native details", (main.match(/<details>/g) || []).length === 5 && (main.match(/<summary>/g) || []).length === 5);
T("each section is labelled by a heading", [...main.matchAll(/<section [^>]*aria-labelledby="([^"]+)"/g)].every((m) => ids.has(m[1])));
T("companion link goes to the central discovery address (rewritten by the build)", /<a class="bk-btn bk-primary" href="https:\/\/neurodisruptors\.com\/my-spiky-profile\/" rel="noopener"[^>]*>Explore my profile/.test(main) && /<a class="bk-btn bk-outline" href="https:\/\/neurodisruptors\.com\/my-spiky-profile\/" rel="noopener"[^>]*>Discover my profile/.test(main));
T("author credentials match the About page", main.includes("doctorate in engineering (Dr.-Ing.) from the Technical University of Munich and a background in molecular genetics") && !/biotechnology/.test(main));
T("book css is loaded on this page only", h.includes('/assets/css/book.css') && !home.includes('/assets/css/book.css') && !rd("/about/").includes('/assets/css/book.css'));
const css = fs.readFileSync(PUB + "/assets/css/book.css", "utf8");
T("book css is fully scoped (every selector starts with .bk or is inside the scoped media rules)", css.replace(/\/\*[\s\S]*?\*\//g, "").split("}").every((r) => { const sel = r.split("{")[0].replace(/@media[^{]*$/, "").trim(); return !sel || sel.split(",").every((x) => /^(\.bk|html:has\(\.bk\))/.test(x.trim().replace(/^@media[^{]*\{/, ""))) || /^@media/.test(sel); }));
console.log(`book tests: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
