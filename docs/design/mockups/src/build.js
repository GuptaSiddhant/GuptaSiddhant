// Builds self-contained mockups: inlines shared.css and the shared header/footer into each page.
const fs = require("fs"),
  path = require("path");
const css = fs.readFileSync(path.join(__dirname, "shared.css"), "utf8");
const I = {
  arrow:
    '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  back: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
  ne: '<svg class="icon ne" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
  dl: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>',
  mail: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  search:
    '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  copy: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg>',
  moon: '<svg class="icon icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z"/></svg>',
  sun: '<svg class="icon icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  chev: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
};
Object.assign(I, require("./figs.js"));
const terminal =
  '<div class="terminal"><span class="prompt" aria-hidden="true">$</span><code>npx guptasiddhant</code><button type="button" aria-label="Copy command: npx guptasiddhant">' +
  I.copy +
  "</button></div>";
const nav = (cur) =>
  ["Work:work.html", "Experience:experience.html", "Contact:#contact"]
    .map((x) => {
      const [l, h] = x.split(":");
      return `<li><a href="${h}"${cur === l ? ' aria-current="page"' : ""}>${l}</a></li>`;
    })
    .join("");
const header = (cur) => `
<a class="skip" href="#main">Skip to content</a>
<header class="site-header"><div class="container bar">
  <a class="brand" href="home.html"><span class="mark" aria-hidden="true">SG</span>Siddhant Gupta</a>
  <nav class="primary-nav" aria-label="Primary"><ul>${nav(cur)}</ul></nav>
  <div class="header-tools">
    <button type="button" class="icon-btn search-btn" aria-keyshortcuts="Meta+K Control+K">${I.search}<span class="search-text">Search</span><span class="kbd" aria-hidden="true">⌘K</span></button>
    <button type="button" class="icon-btn" id="theme-toggle" aria-label="Switch to dark theme">${I.moon}${I.sun}</button>
  </div>
</div></header>`;
const cta = `
<section class="cta-band tokens-dark" id="contact" aria-labelledby="cta-h"><div class="container inner">
  <div><p class="label" style="margin-bottom:var(--s-4)">Contact</p>
  <h2 id="cta-h">Hiring for a lead or architect role?</h2>
  <p style="margin-top:var(--s-4)">I’m based in Helsinki and work across the Nordics. Email is the fastest way to reach me.</p></div>
  <div class="btn-row"><a class="btn btn-primary" href="mailto:me@guptasiddhant.com">${I.mail}me@guptasiddhant.com</a><a class="btn btn-secondary" href="https://linkedin.com/in/guptasiddhant9">LinkedIn ${I.ne}</a></div>
</div></section>`;
const footer = `
<footer class="site-footer"><div class="container">
  <div class="footer-grid">
    <div><p style="color:var(--text);font-weight:600">Siddhant Gupta</p><p>Senior Software Engineer &amp; Architect · Helsinki, Finland</p>${terminal}</div>
    <nav aria-label="Site"><h2 class="label">Site</h2><ul><li><a href="work.html">Work</a></li><li><a href="experience.html">Experience</a></li><li><a href="#writing">Writing</a></li><li><a href="#resume">Résumé (PDF)</a></li></ul></nav>
    <nav aria-label="Elsewhere"><h2 class="label">Elsewhere</h2><ul><li><a href="https://github.com/guptasiddhant">GitHub ${I.ne}</a></li><li><a href="https://linkedin.com/in/guptasiddhant9">LinkedIn ${I.ne}</a></li><li><a href="mailto:me@guptasiddhant.com">Email</a></li><li><a href="#rss">RSS</a></li></ul></nav>
  </div>
  <p class="colophon"><span>© 2026 Siddhant Gupta</span><span>Set in Geist &amp; Source Serif 4 · Built with React Router</span></p>
</div></footer>`;
const script = `<script>
(function(){var r=document.documentElement,q=new URLSearchParams(location.search).get('theme');if(q)r.dataset.theme=q;
var b=document.getElementById('theme-toggle');function dark(){return r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches}
function sync(){b.setAttribute('aria-label',dark()?'Switch to light theme':'Switch to dark theme')}
b.addEventListener('click',function(){r.dataset.theme=dark()?'light':'dark';sync()});sync();})();
</script>`;
for (const f of fs
  .readdirSync(__dirname)
  .filter((f) => f.endsWith(".page.html"))) {
  const src = fs.readFileSync(path.join(__dirname, f), "utf8");
  const [, title, desc, cur] = src.match(
    /<!--\s*title:(.*?)\|desc:(.*?)\|nav:(.*?)\s*-->/,
  );
  let body = src
    .replace(/<!--.*?-->/s, "")
    .replace(/\{\{(\w+)\}\}/g, (_, k) =>
      k === "terminal" ? terminal : k === "cta" ? cta : (I[k] ?? `{{${k}}}`),
    );
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title.trim()}</title>
<meta name="description" content="${desc.trim()}">
<style>
${css}</style>
</head>
<body>${header(cur.trim())}
<main id="main" tabindex="-1">
${body.trim()}
</main>${footer}
${script}
</body>
</html>
`;
  fs.writeFileSync(path.join(__dirname, "..", f.replace(".page", "")), html);
  console.log(
    "built",
    f.replace(".page", ""),
    (html.length / 1024).toFixed(1) + " KB",
  );
}
