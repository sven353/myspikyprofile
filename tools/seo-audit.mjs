// Stage 28: read-only audit of the built site (public/). Prints one line per page: robots, sitemap, canonical, JSON-LD types, broken internal links, image attributes. Writes /tmp/s28/inv.json. Run after node tools/build.mjs.
import fs from "node:fs"; import path from "node:path";
const R="public", out=[]; const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
const files=walk(R).filter(f=>f.endsWith(".html")); const sm=fs.readFileSync(R+"/sitemap.xml","utf8");
const smUrls=new Set([...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]));
const routes=new Set(files.map(f=>"/"+path.relative(R,f).replace(/index\.html$/,"").replace(/\\/g,"/")));
for(const f of files){const h=fs.readFileSync(f,"utf8"),route="/"+path.relative(R,f).replace(/index\.html$/,"");
 const g=(re)=>(h.match(re)||[])[1]||"";
 const robots=g(/<meta name="robots" content="([^"]*)"/);
 const ld=[...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(m=>{try{const d=JSON.parse(m[1]);return (d["@graph"]||[d]).map(n=>n["@type"])}catch{return ["INVALID"]}});
 const links=[...h.matchAll(/<a [^>]*href="(\/[^"#]*)[^"]*"/g)].map(m=>m[1]); const broken=[...new Set(links)].filter(l=>!routes.has(l)&&!fs.existsSync(R+l)&&!fs.existsSync(R+l+"index.html")&&!fs.existsSync(R+l.replace(/\/$/,"")));
 const imgs=[...h.matchAll(/<img [^>]*>/g)].map(m=>m[0]); const noalt=imgs.filter(i=>!/ alt="/.test(i)).length, nodim=imgs.filter(i=>!/ width="/.test(i)).length;
 out.push({route,title:g(/<title>([^<]*)/),desc:g(/<meta name="description" content="([^"]*)"/),h1:(h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)||[])[1]?.replace(/<[^>]+>/g,"").trim()||"",canonical:g(/<link rel="canonical" href="([^"]*)"/),robots,inSitemap:smUrls.has("https://myspikyprofile.com"+route),ld:[...new Set(ld)].join("+"),links:new Set(links).size,broken,imgs:imgs.length,noalt,nodim,og:g(/property="og:image" content="([^"]*)"/),ogalt:g(/property="og:image:alt" content="([^"]*)"/)?"y":"n",tw:g(/name="twitter:card" content="([^"]*)"/)});}
fs.writeFileSync((process.env.AUDIT_OUT||"/tmp/inv.json"),JSON.stringify(out,null,1));
for(const o of out)console.log([o.route,o.robots||"(none)",o.inSitemap?"SM":"--",o.canonical===("https://myspikyprofile.com"+o.route)?"canon-ok":"CANON:"+o.canonical,o.ld,"t"+o.title.length,"d"+o.desc.length,o.broken.length?"BROKEN:"+o.broken:"" ,o.noalt?"noalt"+o.noalt:"",o.nodim?"nodim"+o.nodim:"",o.og?"":"NO-OG",o.ogalt,o.tw].join(" | "));
console.log("sitemap urls",smUrls.size,[...smUrls].filter(u=>!routes.has(u.replace("https://myspikyprofile.com",""))).join(" "));
