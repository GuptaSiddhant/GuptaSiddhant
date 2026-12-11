// Stand-in cover illustrations (real covers come from each project's gallery). Decorative: aria-hidden.
const wrap = (inner, vb = "0 0 480 300") =>
  `<div class="figure-ph"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1" font-family="var(--font-mono)" font-size="9">${inner}</svg></div>`;
const t = (x, y, s, extra = "") =>
  `<text x="${x}" y="${y}" class="tf" ${extra}>${s}</text>`;
let rows = "";
for (let r = 0; r < 6; r++) {
  const y = 112 + r * 26;
  const sel = r === 2;
  rows +=
    `<rect x="60" y="${y}" width="360" height="26" ${sel ? 'fill="var(--accent-subtle)" stroke="none"' : 'fill="none" stroke="none"'}/><path d="M60 ${y + 26}h360" opacity=".5"/>` +
    `<rect x="70" y="${y + 8}" width="10" height="10" rx="2" ${sel ? 'class="af"' : ""}/>` +
    [
      [94, 60 + ((r * 17) % 40)],
      [200, 34],
      [270, 50 + ((r * 11) % 30)],
      [366, 28],
    ]
      .map(
        ([x, w]) =>
          `<rect x="${x}" y="${y + 10}" width="${w}" height="6" rx="3" class="sf" ${sel ? 'style="fill:var(--accent);opacity:.55"' : 'style="fill:var(--border-strong);opacity:.45"'}/>`,
      )
      .join("");
}
exports.figTable =
  wrap(`<rect x="60" y="44" width="360" height="224" rx="6" fill="var(--bg)"/>
<rect x="72" y="56" width="150" height="20" rx="4"/><circle cx="84" cy="66" r="4"/>${t(96, 69, "Search…")}
<rect x="352" y="56" width="56" height="20" rx="4" class="af"/>
<path d="M60 86h360M60 112h360"/>${t(94, 103, "NAME")}${t(200, 103, "AGE")}${t(270, 103, "STATUS")}${t(366, 103, "ACTIONS")}<path d="M130 97l3 4 3-4" class="a"/>
${rows}`);
const box = (x, y, w, h, label, accent) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" ${accent ? 'class="a" fill="var(--accent-subtle)"' : 'fill="var(--bg)"'}/>${t(x + 10, y + h / 2 + 3, label, accent ? 'style="fill:var(--accent)"' : "")}`;
exports.figHarmony = wrap(`${box(70, 44, 340, 40, "ENTERPRISE APPLICATIONS")}
<path d="M240 84v22" class="a"/><path d="M236 100l4 6 4-6" class="a"/>
${box(70, 106, 340, 46, "FA HARMONY  ·  REACT META-FRAMEWORK", true)}
<path d="M112 152v20M198 152v20M284 152v20M368 152v20" stroke-dasharray="2 3"/>
${box(70, 172, 78, 40, "COMPONENTS")}${box(156, 172, 82, 40, "TEMPLATES")}${box(246, 172, 76, 40, "UTILITIES")}${box(330, 172, 80, 40, "SCRIPTS")}
<path d="M70 236h340" stroke-dasharray="2 3"/>${t(70, 254, "DOCUMENTATION WITH EXAMPLES  ·  TEAM TRAINING")}`);
const phone = (x, a) =>
  `<rect x="${x}" y="70" width="92" height="150" rx="6" fill="var(--bg)"/><rect x="${x + 28}" y="88" width="36" height="68" rx="6" ${a ? 'class="a" fill="var(--accent-subtle)"' : ""}/><circle cx="${x + 46}" cy="100" r="3" ${a ? 'class="a"' : ""}/><rect x="${x + 12}" y="172" width="52" height="6" rx="3" style="fill:var(--border-strong);opacity:.5" stroke="none"/><rect x="${x + 12}" y="186" width="30" height="6" rx="3" style="fill:var(--border-strong);opacity:.35" stroke="none"/><rect x="${x + 12}" y="200" width="68" height="12" rx="3" ${a ? 'class="af"' : ""}/>`;
exports.figNokia =
  wrap(`<path d="M60 52h360"/>${t(60, 44, "PHONES")}${t(120, 44, "ACCESSORIES")}${t(206, 44, "SUPPORT")}<rect x="388" y="30" width="32" height="16" rx="4"/><path d="M398 35h12l-2 6h-8z" class="a"/>
${phone(60)}${phone(162, true)}${phone(264)}${phone(366)
    .replace(/width="92"/, 'width="54"')
    .replace(/<rect x="394"[^>]*\/>|<circle[^>]*\/>/g, "")
    .replace(/<rect x="378"[^>]*\/>/g, "")}
<path d="M60 244h360" stroke-dasharray="2 3"/>${t(60, 262, "PRODUCT LISTING  →  DETAIL  →  CART  →  CHECKOUT")}`);
