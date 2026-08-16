// Regenerates ../handbook.html from the cheatsheets + enrichment data in ./enrich/.
// Usage: node scripts/build-handbook.mjs   (path-independent)
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const REPO = join(SCRIPT_DIR, "..");
const D = join(REPO, "cheatsheets");
const ENRICH = join(SCRIPT_DIR, "enrich");

// ---- load enrichment (intro + exercises + references per slug) ----
const enrich = {};
for (let i = 1; i <= 5; i++) {
  const p = join(ENRICH, `enrich-${i}.json`);
  if (existsSync(p)) try { Object.assign(enrich, JSON.parse(readFileSync(p, "utf8"))); } catch (e) { console.error("bad", p, e.message); }
}
for (let i = 1; i <= 5; i++) {
  const p = join(ENRICH, `enrich-refs-${i}.json`);
  if (existsSync(p)) try {
    const r = JSON.parse(readFileSync(p, "utf8"));
    for (const [slug, refs] of Object.entries(r)) (enrich[slug] ??= {}).references = refs;
  } catch (e) { console.error("bad", p, e.message); }
}
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const PARTS = [
  { part: "Part I · Foundations", files: ["foundations-introduction","foundations-prerequisites","foundations-git-basics","foundations-html-foundations","foundations-css-foundations","foundations-flexbox","foundations-javascript-basics","foundations-conclusion"] },
  { part: "Part II · JavaScript", files: ["javascript-introduction","javascript-organizing-your-javascript-code","javascript-javascript-in-the-real-world","javascript-asynchronous-javascript-and-apis","javascript-testing-javascript","javascript-a-bit-of-computer-science","javascript-intermediate-git","javascript-finishing-up-with-javascript"] },
  { part: "Part III · React", files: ["react-introduction","react-getting-started-with-react","react-states-and-effects","react-class-components","react-react-testing","react-the-react-ecosystem","react-more-react-concepts","react-conclusion"] },
  { part: "Part IV · Dev Tooling & TypeScript", files: ["tooling-toolchain","tooling-typescript","tooling-vite","tooling-react-typescript","react-typescript-pro","react-typescript-bootcamp","tooling-aws-deployment"] },
  { part: "Part V · Modern Web", files: ["modern-html"] },
];
const grab = (html, re, d = "") => { const m = html.match(re); return m ? m[1] : d; };
let chapters = "", toc = "", n = 0, enriched = 0;
for (const { part, files } of PARTS) {
  toc += `<div class="toc-part">${part}</div><ol>`;
  chapters += `<h2 class="part-divider">${part}</h2>`;
  for (const f of files) {
    let html;
    try { html = readFileSync(join(D, `${f}.html`), "utf8"); } catch { console.error("MISSING", f); continue; }
    const accent = grab(html, /--accent:(#[0-9a-fA-F]{3,8})/, "#8250df");
    const title = grab(html, /<h1[^>]*>([\s\S]*?)<\/h1>/, f).replace(/<[^>]+>/g, "").trim();
    let body = html.split("</style>").slice(1).join("</style>");
    // strip the "back to index" footer surgically (never span into the cards)
    body = body.replace(/<a[^>]*\.\.\/index\.html[^>]*>[\s\S]*?<\/a>/g, "");
    body = body.replace(/<div class="sub"[^>]*>\s*(?:&larr;|←|&#8592;)?\s*<\/div>\s*$/g, "");
    body = body.replace(/<footer[^>]*>[\s\S]{0,160}?<\/footer>\s*$/g, "");
    body = body.trim();

    const e = enrich[f];
    if (e) {
      enriched++;
      if (e.intro) body = body.replace('<div class="cols">', `<div class="chapter-intro"><p>${esc(e.intro)}</p></div>\n<div class="cols">`);
      if (Array.isArray(e.exercises) && e.exercises.length) body += `\n<div class="chapter-exercises"><h3>Practice</h3><ol>${e.exercises.map((x) => `<li>${esc(x)}</li>`).join("")}</ol></div>`;
      if (Array.isArray(e.references) && e.references.length) body += `\n<div class="chapter-refs"><h3>Further reading</h3><ul>${e.references.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
    }
    n++;
    toc += `<li><a href="#${f}">${title}</a></li>`;
    chapters += `<section class="chapter" id="${f}" style="--accent:${accent}">${body}</section>`;
  }
  toc += `</ol>`;
}
const exemplarStyle = grab(readFileSync(join(REPO, "_exemplar.html"), "utf8"), /<style>([\s\S]*?)<\/style>/, "");
const page = `<meta charset="utf-8">
<title>The Modern Web Dev Handbook</title>
<style>
${exemplarStyle}
.cover{min-height:60vh;display:flex;flex-direction:column;justify-content:center;padding:20px 0 30px;border-bottom:3px solid var(--accent)}
.cover h1{font-size:34px;letter-spacing:-.02em}
.cover .lead{font-size:13px;color:#444;max-width:70ch;margin-top:8px}
.badges{margin-top:12px;font-size:10px;color:#087443}
.toc{margin:18px 0 6px}
.toc-part{font-weight:700;color:var(--accent);margin:10px 0 3px;font-size:12px}
.toc ol{margin:0 0 4px 0}
.toc a{color:#1a1a1a;text-decoration:none}
.part-divider{font-size:16px;margin:18px 0 8px;color:var(--accent);border-bottom:2px solid var(--accent);break-before:page}
.chapter{break-inside:auto}
.chapter h1{font-size:16px;margin-top:6px}
.chapter-intro{font-size:11px;line-height:1.6;color:#2a2a2a;background:#fbfbff;border-left:3px solid var(--accent);padding:8px 12px;margin:4px 0 10px;border-radius:0 6px 6px 0}
.chapter-intro p{margin:0}
.chapter-exercises{margin:10px 0 6px;padding:9px 12px;border:1px dashed var(--accent);border-radius:6px;background:#fcfcff;break-inside:avoid}
.chapter-exercises h3{margin:0 0 5px;color:var(--accent);font-size:12px;text-transform:uppercase;letter-spacing:.04em}
.chapter-exercises ol{margin:0;padding-left:18px;font-size:10px;line-height:1.5}
.chapter-exercises li{margin:2px 0}
.chapter-refs{margin:8px 0 6px;font-size:9.5px;color:#444}
.chapter-refs h3{margin:0 0 3px;color:var(--accent);font-size:11px;text-transform:uppercase;letter-spacing:.04em}
.chapter-refs ul{margin:0;padding-left:16px}
.chapter-refs li{margin:1px 0}
table{border-collapse:collapse;width:100%;font-size:9px;margin:3px 0}
td,th{border:1px solid #e4e4e7;padding:2px 4px;text-align:left;vertical-align:top}
th{background:#f2f2fa;color:var(--accent)}
@media print{.chapter{break-before:page}}
</style>
<div class="cover">
<h1>The Modern Web Dev Handbook</h1>
<p class="lead">Grounded, verified notes for an experienced programmer — from HTML/CSS/JS foundations through React, and into the professional TypeScript + tooling stack. Each chapter opens with a plain-English intro and ends with practice exercises and further reading. Every JS behaviour was run in Node; every TypeScript example type-checks under <code>tsc --strict</code>.</p>
<div class="badges">✔ ${n} chapters · ✔ ${enriched} with intro + exercises + references · ✔ code reproducible in <code>/examples</code> · ✔ printable</div>
</div>
<div class="toc"><h2 class="part-divider" style="break-before:auto">Contents</h2>${toc}</div>
${chapters}
`;
writeFileSync(join(REPO, "handbook.html"), page);
console.log(`handbook.html: ${n} chapters, ${enriched} enriched, ${(page.length / 1024).toFixed(0)} KB`);
