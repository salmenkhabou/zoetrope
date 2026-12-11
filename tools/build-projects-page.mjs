// Builds projects/index.html, the plain (no-3D) list of every project, from data/projects.js.
// Runs on every Netlify build; run it locally after editing projects: node tools/build-projects-page.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PROJECTS, STUDIO } from "../data/projects.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://salmen-zoetrope.netlify.app";
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const list = [...PROJECTS.filter((p) => p.featured), ...PROJECTS.filter((p) => !p.featured)];

const card = (p, i) => {
  const st = p.story || {};
  const meta = [st.status, st.role, st.when].filter(Boolean).map(esc).join(" · ");
  const built = (st.built || []).map((b) => `<li>${esc(b)}</li>`).join("");
  return `
  <article class="card" id="${esc(p.id)}" style="--accent:${esc(p.glow)}">
    <a class="thumb" href="../assets/full/${esc(p.id)}.webp" target="_blank" rel="noopener" aria-label="Full-page capture of ${esc(p.name)}">
      <img src="../assets/screens-hd/${esc(p.id)}.webp" alt="Screenshot of ${esc(p.name)}" width="1024" height="640" loading="${i < 2 ? "eager" : "lazy"}" decoding="async">
    </a>
    <div class="body">
      <p class="num">${String(i + 1).padStart(2, "0")}</p>
      <h2>${esc(p.name)}</h2>
      <p class="kind">${esc(st.brief || p.kind)}</p>
      ${meta ? `<p class="meta">${meta}</p>` : ""}
      <p class="tags">${esc(p.tags)}</p>
      ${built ? `<details><summary>What I built</summary><ul>${built}</ul></details>` : ""}
      <p class="links"><a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.linkLabel || "Open")} ↗</a><a href="../assets/full/${esc(p.id)}.webp" target="_blank" rel="noopener">Full page ↗</a></p>
    </div>
  </article>`;
};

const jsonld = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person", name: STUDIO.name, jobTitle: "Full-stack developer", url: SITE,
      email: STUDIO.contact.replace("mailto:", ""),
      sameAs: [STUDIO.github, "https://www.linkedin.com/in/khabou-salmen-287b441b5/"],
    },
    {
      "@type": "ItemList", name: "Projects by Salmen Khabou",
      itemListElement: list.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${SITE}/projects/#${p.id}` })),
    },
  ],
};

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Projects — ${esc(STUDIO.name)}, full-stack developer</title>
<meta name="description" content="Projects by ${esc(STUDIO.name)}, full-stack developer: ${esc(list.slice(0, 5).map((p) => p.name).join(", "))} and more, with the stack and what was built for each.">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="canonical" href="${SITE}/projects/">
<meta property="og:title" content="Projects — ${esc(STUDIO.name)}">
<meta property="og:description" content="Every project, with screenshots, stack and what was built.">
<meta property="og:image" content="${SITE}/assets/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#120a0c">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;1,6..96,400&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<script type="application/ld+json">${JSON.stringify(jsonld)}</script>
<style>
*{box-sizing:border-box;margin:0;padding:0}
:root{--bg:#120a0c;--fg:#f4efe9;--mu:rgba(244,239,233,.6);--line:rgba(255,255,255,.09);--serif:'Bodoni Moda',Didot,Georgia,serif;--sans:'Inter',system-ui,-apple-system,sans-serif}
html{background:var(--bg)}
body{background:var(--bg);color:var(--fg);font-family:var(--sans);-webkit-font-smoothing:antialiased;line-height:1.55}
a{color:inherit}
.wrap{max-width:1120px;margin:0 auto;padding:0 28px}
.top{display:flex;justify-content:space-between;align-items:center;padding:22px 0;font-size:12px}
.top b{font-weight:600}
.top nav{display:flex;gap:18px;color:var(--mu)}
.top nav a{text-decoration:none}
.top nav a:hover{color:var(--fg)}
header.hero{padding:56px 0 40px;border-bottom:1px solid var(--line)}
.eyebrow{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--mu);margin-bottom:14px}
h1{font-family:var(--serif);font-weight:400;font-size:clamp(52px,9vw,110px);line-height:.95;margin-bottom:18px}
.lead{font-size:17px;max-width:620px;color:rgba(244,239,233,.86);margin-bottom:24px}
.pills{display:flex;flex-wrap:wrap;gap:10px}
.pill{font-size:12px;padding:10px 18px;border:1px solid rgba(255,255,255,.35);border-radius:999px;text-decoration:none}
.pill.solid{background:var(--fg);color:var(--bg);border-color:var(--fg)}
.pill:hover{border-color:#fff}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:34px 28px;padding:44px 0}
.card{border-top:1px solid var(--line);padding-top:18px}
.thumb{display:block;border-radius:10px;overflow:hidden;background:#1d1115;aspect-ratio:16/10;box-shadow:0 0 0 1px var(--line)}
.thumb img{display:block;width:100%;height:100%;object-fit:cover;object-position:top;transition:transform .5s ease}
.thumb:hover img{transform:scale(1.025)}
.body{padding-top:16px}
.num{font-size:11px;letter-spacing:.14em;color:var(--accent);margin-bottom:6px}
h2{font-family:var(--serif);font-weight:400;font-size:34px;line-height:1.05;margin-bottom:10px}
.kind{font-size:15px;color:rgba(244,239,233,.86);margin-bottom:8px}
.meta{font-size:12px;color:var(--mu);margin-bottom:4px}
.tags{font-size:12px;letter-spacing:.03em;color:var(--mu);margin-bottom:12px}
details{border-top:1px solid var(--line);border-bottom:1px solid var(--line);margin-bottom:14px}
summary{cursor:pointer;padding:10px 0;font-size:13px;list-style:none}
summary::-webkit-details-marker{display:none}
summary:after{content:"+";float:right;color:var(--mu)}
details[open] summary:after{content:"–"}
details ul{list-style:none;padding-bottom:10px}
details li{position:relative;padding:6px 0 6px 20px;font-size:14px;color:rgba(244,239,233,.82)}
details li:before{content:"";position:absolute;left:0;top:16px;width:11px;height:2px;background:var(--accent)}
.links{display:flex;gap:20px;font-size:12.5px}
.links a{text-decoration:none;border-bottom:1px solid rgba(255,255,255,.35);padding-bottom:2px}
.links a:hover{border-color:#fff}
footer{border-top:1px solid var(--line);padding:28px 0 48px;font-size:12px;color:var(--mu);display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}
@media (max-width:760px){.wrap{padding:0 18px}.grid{grid-template-columns:1fr;gap:28px}header.hero{padding:34px 0 30px}.lead{font-size:15.5px}h2{font-size:30px}.top nav{gap:12px}}
</style>
</head>
<body>
<div class="wrap">
  <div class="top"><b>${esc(STUDIO.name)}</b><nav><a href="../">3D tour</a><a href="../#about">About</a><a href="../assets/Salmen_Khabou_CV.pdf" download>CV</a></nav></div>
  <header class="hero">
    <p class="eyebrow">Full-stack developer · Software engineering student</p>
    <h1>Projects</h1>
    <p class="lead">I build web apps end to end, from the interface to the server they run on. Here is every project from the tour, in one list.</p>
    <div class="pills">
      <a class="pill solid" href="../">Open the 3D tour →</a>
      <a class="pill" href="../assets/Salmen_Khabou_CV.pdf" download>Download CV (PDF)</a>
      <a class="pill" href="${esc(STUDIO.contact)}">Email</a>
      <a class="pill" href="${esc(STUDIO.github)}" target="_blank" rel="noopener">GitHub ↗</a>
    </div>
  </header>
  <main class="grid">${list.map(card).join("")}
  </main>
  <footer><span>Every screenshot is a capture of a project designed and built by ${esc(STUDIO.name)}.</span><a href="../">← Back to the 3D tour</a></footer>
</div>
</body>
</html>
`;

mkdirSync(join(root, "projects"), { recursive: true });
writeFileSync(join(root, "projects", "index.html"), html);
console.log(`projects/index.html: ${list.length} projects`);
