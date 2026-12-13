# guptasiddhant.com redesign: design spec

Status: ready for implementation. Companion files: `review.md` (critique), `mockups/*.html` (reference implementation of layout and tokens), `shots/*.png` (screenshots), `scripts/contrast.js` (contrast check), `scripts/shoot.js` (screenshots + axe).

Fixed constraints from #55: Tailwind v4 with CSS-variable tokens, Lucide icons, React Aria Components for interactive primitives, self-hosted Geist Sans and Geist Mono, light and dark themes, `prefers-reduced-motion`.

How to read the mockups: they are static HTML with the tokens from §3 as CSS variables. Fonts are not embedded, so they render with fallbacks (Inter for Geist, JetBrains Mono for Geist Mono, a Times-like serif for Source Serif 4). The cover "images" are line-drawn stand-ins. Blue monospace chips like `[metric]` are content placeholders that the owner must fill; they are not part of the design.

---

## 0. Concept: "the drawing sheet"

An architect's drawing sheet, set like an editorial page. Content sits on a 12-column grid with a **margin column** that carries small monospace annotations (`01 — Selected work`), hairline rules separate sections instead of boxes, and a **title block** in the hero states role, experience, focus, stack and location the way a drawing's title block states scale and author. One accent, blueprint cobalt, is used only for links, the primary action, section numbers and the single emphasised phrase in the headline. Headings are a calm serif; everything functional is Geist; every piece of metadata is Geist Mono.

Why this fits: the positioning is "architect who leads", and the layout itself demonstrates order, hierarchy and restraint. It is also cheap to render: no hero image, no card images above the fold, no JavaScript for layout.

Design principles, in priority order:
1. **Say the level first.** Role, years, focus and a contact action are visible without scrolling at 390px and 1440px.
2. **Evidence over decoration.** Every card states role, client, year and stack in text. Images support; they never carry the message.
3. **Text is the interface.** No icon-only links for destinations. Icons accompany labels.
4. **Native first.** Links are links, lists are lists. ARIA only where React Aria needs it (dialog, combobox).
5. **Nothing moves unless the user acts.** No scroll-triggered animation, no carousels.

---

## 1. Positioning and information architecture

### 1.1 Positioning statement
Siddhant Gupta is a **Senior Software Engineer & Architect** (use this exact title everywhere: site, résumé PDF, terminal résumé, meta description). Audience: hiring managers, CTOs, recruiters. The site must answer in order: who, at what level, what he leads, proof, how to reach him.

### 1.2 Sitemap

| URL | Page | Notes |
|---|---|---|
| `/` | Home | Positioning, what I lead, 3 case studies, experience snapshot, one testimonial, CTA |
| `/work` | Work list | Case studies first, then archive list. **Renamed from `/projects`**; `/projects` and `/projects/:id` 301 to `/work` and `/work/:id` |
| `/work/:id` | Case study or archive entry | One template, two densities (see §2.3) |
| `/experience` | Experience | Timeline, skills, recommendations, education, résumé download. **Replaces `/about`**; `/about`, `/about/*`, `/career/:id`, `/education/:id`, `/career` 301 to `/experience` (with `#id` anchors for items) |
| `/writing` | Writing list | **Renamed from `/blog`**; `/blog` and `/blog/:id` 301 |
| `/writing/:id` | Article | |
| `/contact` | Contact | Short page; the same content is the CTA band on every page |
| `/resume` | Résumé (HTML view) and `/resume.pdf` | Kept as is, restyled with the tokens |
| `*` | 404 | Real HTML document with shell, `lang`, title |
| `/login`, `/graphiql`, feeds, sitemap | unchanged | Not linked from nav |

If the owner prefers to keep `/projects`, `/about` and `/blog` URLs, keep the URLs and change only the labels. The labels and the page content are the design decision; the paths are not.

### 1.3 Primary navigation
`Work` · `Experience` · `Contact`, then a divider, then `Search ⌘K` and the theme toggle.

- **Writing is not in the primary nav until there are at least three posts dated within the last 24 months.** Until then it lives in the footer. One 2017 concept post in the main nav damages the pitch more than no blog does. When the condition is met, the order becomes Work · Experience · Writing · Contact. Implement as a derived flag in the root loader, not a manual switch.
- GitHub and LinkedIn leave the header. They appear as labelled links in the hero, the CTA band and the footer.
- The "We are hiring!" link is cut.
- Keyboard shortcuts (`Shift+A` etc.) are cut, except `⌘K` / `Ctrl+K` for search. Single-key shortcuts conflict with WCAG 2.1.4 unless they can be turned off, and nobody discovers them.

### 1.4 Home page order
1. Hero: eyebrow, headline, lede, actions, title block with terminal command.
2. `01 — What I do`: three pillars (Architecture, AI in production, Teams & stakeholders).
3. `02 — Selected work`: three case-study cards, link to all work.
4. `03 — Experience`: four-row snapshot, link to full experience.
5. `04 — In their words`: one recommendation.
6. CTA band.
7. Footer.

### 1.5 Cut or demoted

| Item | Decision |
|---|---|
| Education slider on home | Cut from home. Three lines at the bottom of Experience. |
| High school entry | Cut. |
| Blog slider on home | Cut until the Writing condition in §1.3 is met; then a three-row list after Experience. |
| Career cards | Replaced by text rows (home) and a timeline (Experience). |
| Design-era roles (2014–2017) | Collapsed into one compact list under "Earlier: design and product". |
| Design-era projects and school projects (10 items) | Demoted to an **archive list** on `/work`. They keep their detail pages. |
| "Featured" badges | Cut. Curation is expressed by position. |
| Sort select, grid/list toggle on projects | Cut. One filter remains (All / Engineering / Design). |
| Horizontal sliders | Cut everywhere. |
| Skill logos and "advanced/basic" levels | Cut. Skills are grouped text. Levels stay only for spoken languages. |
| Soft-skills list | Replaced by a "Leadership" row with concrete items. |
| `heroAdjectives` | Unused; drop the field or leave it unread. |
| `polyfill.io` | Remove. |

### 1.6 Which projects are case studies
Case-study treatment needs: an engineering project, a real role, and enough content for the seven sections. Order by relevance to a lead role, not by date:

1. **FA Harmony** (FA Solutions, 2019–2020): founded a framework, trained the team, documented it. Strongest leadership evidence. *Needs content.*
2. **Nokia Phones web store** (Luxus Worldwide, 2021): commercial e-commerce delivery as Senior Developer. *Needs content.*
3. **React Table UI** (open source, 2021): has content; needs editing from README to case study.
4. **Klarna App, perceived performance** (Accenture, 2021–): currently `draft: true` with placeholder headings. If it can be published it should become **number 1**, because it is the only Accenture-era work in the data. Owner decision (client confidentiality).

Data change: add a boolean `caseStudy` (or reuse `featured`) plus an integer `order` on projects. `featured` today marks Klarna, FA Harmony and React Table UI; set it on Nokia Phones as well.

---

## 2. Page layouts

Shared rules for all pages:
- Container: max content width **1200px** plus gutters (20px below 768, 32px from 768, 48px from 1024).
- Grid: 12 columns, 32px column gap, from 1024px. Below 1024px everything is a single column.
- **Sheet layout** (class `sheet` in the mockups): at ≥1024px the section label sits in columns 1–3 and is `position: sticky; top: 6rem`; the section body is columns 4–12. Below 1024px the label stacks above the body.
- Sections are separated by a 1px `border` rule and 96px vertical padding (64px below 1024px).
- Header is sticky from 768px up, static below (the mobile header is two rows and should scroll away).
- The CTA band and footer close every page except Contact (which has no band) and 404.

### 2.1 Home (`mockups/home.html`)

**Hero**
- Desktop (≥1024): two columns, `minmax(0,1fr)` and a fixed 344px title block, 64px gap, bottom-aligned. Padding 96px top and bottom.
  - Left: eyebrow (mono label with an accent dot), `h1` at `display` size with one italic accent phrase, lede (max 640px), action row: primary "Get in touch", secondary "Résumé PDF", ghost "LinkedIn ↗", ghost "GitHub ↗".
  - Right: title block (`aside`, labelled "At a glance"): header row with a "current employer · city" badge, a `dl` with five rows (Role, Experience, Focus, Stack, Based), footer with the terminal command chip and copy button.
- Mobile: single column. Order: eyebrow, h1, lede, actions (primary and secondary on one row, the two ghost links on the next row, flush left), title block. The city in the eyebrow is hidden below 480px to keep it on one line (it is in the title block). At 390×844 the headline, lede and both main actions are above the fold.
- Data: `about.name`, `about.title`, `about.bio` (first sentence), `about.techStack`, `about.currentCompany`, `about.link`, `about.terminalResume.copyText`. Guard every field: the hero must render with any of them missing (audit problem 1).

**01 — What I do**: `h2` + a three-item list. Each item: mono letter (A/B/C) in accent, `h3`, one paragraph. Three columns from 768px, stacked below. Top rule on each item in `border-strong`.

**02 — Selected work**: `h2` "Case studies" with an "All work →" link on the same row (below the heading on mobile). Three case-study cards (§4.5), stacked, each separated by a hairline.

**03 — Experience**: `h2` + "Full experience →". Four rows: years (mono) | title (600) | company · city (muted). Three columns from 768px (176px, 1fr, 1fr); stacked lines below. Engineering roles only.

**04 — In their words**: a visually hidden `h2`, one large pull quote (§4.12) with attribution and a link to the rest.

### 2.2 Work list (`mockups/work.html`)

- **Page header**: mono eyebrow with counts, `h1`, lede (max 672px), then the filter.
- **Filter**: a segmented control built from **links** (`/work`, `/work?type=engineering`, `/work?type=design`), inside `nav aria-label="Filter work"`, current item marked `aria-current="true"`. It works without JavaScript; with JS it is a client navigation that keeps scroll position. Counts are shown. Type is derived from tags: `code` (or any of react, typescript, javascript, python, C++) means Engineering, otherwise Design. When a filter is active, sections with no matching items are not rendered, and a polite live region announces "Showing 5 engineering projects".
- **01 — Case studies**: the same card as home, all case studies, in `order`.
- **02 — Archive**: `h2` "Earlier projects", one sentence that frames the design background as a strength, then a list. Each row: years | title (the link) | one-line description | association | type tag.
  - Desktop: five-column row (96px, max 224px, 1fr, 176px, 80px), baseline-aligned.
  - Mobile: stacked: years, then title with the tag right-aligned on the same line, description, association.
  - The whole row is clickable through a stretched link on the title; the row shows the focus ring.
- No pagination (13 items). No images in the archive.

### 2.3 Case study (`mockups/case-study.html`)

One route template with two densities. If the project has `caseStudy: true`, render the full template; otherwise render header + fact bar + cover + body prose + gallery only.

- **Header**: back link "← All work"; eyebrow `Case study · {association or "Open source"} · {year}`; `h1` at `display` size; lede (the project `description`, max 704px); **fact bar**.
- **Fact bar**: a `dl` with Role, Timeline, Context/Team, Links. Four columns from 1024px, 2×2 below. Rules above and below. Links are text links (Documentation, GitHub, npm, Live site), never icon-only.
- **Cover**: full container width, 16:8 from 768px, 4:3 below. `loading="eager"`, `fetchpriority="high"`, explicit `width`/`height`. No blur backdrop.
- **Body**: from 1024px, a sticky "On this page" list in columns 1–3 and the sections in columns 4–11 (prose capped at 68ch; figures may use the full 8 columns). Below 1024px the table of contents is a closed `details` disclosure placed before the first section ("On this page" in the `summary`, **no link inside the summary**, 44px tall).
- **Sections**, each `section` with an `h2`, a mono number, and a hairline above. Fixed order; a section is omitted when it has no content:
  1. **Context**: what the product is, who it is for, the starting point.
  2. **Role & leadership**: what I was accountable for, team shape, decisions I owned, who I worked with.
  3. **Problem**: the constraint or risk, stated as a headline when possible.
  4. **Approach & architecture**: the design, one diagram (inline SVG with `<title>`/`<desc>`, or an image with full alt text), key decisions and trade-offs, optionally one short code sample.
  5. **Outcome**: up to three metric tiles (large serif value, small label), then two or three sentences including what I would do differently.
  6. **Stack**: a definition list (Language, Runtime/Framework, Built on, Infrastructure, Design).
  7. **Gallery**: figures with numbered captions (`FIG. 2`). One column; two columns from 768px when there are three or more images. Clicking opens nothing (no lightbox in v1).
- **Next case study**: a full-width link block at the end of the body: label, title at `h1` size with an arrow, one-line summary.
- **Authoring**: the seven sections are MDX `##` headings with fixed ids (`context`, `role`, `problem`, `approach`, `outcome`, `stack`, `gallery`). The Problem heading text may be custom; the id stays. Metrics are front-matter (`metrics: [{ value, label }]`), stack is front-matter (`stack: { language, runtime, builtOn, infra, design }`), so the template controls their markup.
- Cut from the current detail page: share tray, "More like this" slider, the blurred hero.

### 2.4 Experience (`mockups/experience.html`)

- **Page header**: two columns from 1024px. Left: eyebrow, `h1`, the bio as lede. Right: **résumé card** (344px): heading "Résumé", one line, primary button "Download PDF" (links to `/resume.pdf`, `download` attribute, file name `Siddhant-Gupta-Resume.pdf`), terminal chip. Below 1024px the card follows the lede at full width.
- **01 — Career** ("Engineering roles"): an ordered list, newest first. Each item, from 768px: 176px date column (mono, with a "Current" badge where relevant) and a body: `h3` title, company · location (muted), up to four bullets, optional "Case study: … →" link. Below 768px the date sits above the title. Then a sub-heading "Earlier: design and product, 2014–2017" and a compact one-line-per-role list.
  - Draft entries are never rendered (`draft: true`, e.g. the `test` career item).
  - Each item has `id="{career.id}"` so old `/career/:id` URLs can redirect to an anchor.
- **02 — Skills**: a `dl`; each row is a group name (`dt`, 176px column) and a middot-separated list (`dd`). Groups: Leadership, Frontend, Backend, Design, Languages. No logos, no links, no levels except languages.
- **03 — Recommendations**: `h2` + "All on LinkedIn ↗". Three quote cards in three columns from 1024px, stacked below. Excerpts may be shortened with `[…]`; never reworded.
- **04 — Education**: three rows in the same row component as the home experience snapshot. The master's thesis is a text link in the row.
- Cut: the Career/Education category filter, the "lifeline" naming, the résumé-builder link in body text.

### 2.5 Writing

**List (`/writing`)**
- Page header: eyebrow `Writing · {n} posts`, `h1`, one-sentence lede, RSS text link.
- A single list, newest first, grouped by year with the year as a mono label in the margin column (sheet layout). Each row: date (mono, `DD Mon`), title (the link, 600), one-line description (muted), reading time. No cover images in the list.
- Mobile: date above the title; description below.
- With one post, the page still works; it simply shows one row. No empty decorative states.

**Article (`/writing/:id`)**
- Header: back link "← All writing"; eyebrow `{date} · {reading time} · {tags}`; `h1` at `h1` size (not `display`); subtitle as lede. If the post was first published elsewhere, a line "Originally published in {publication}" with a link, under the lede.
- Cover image optional, container width, 16:8.
- Body: same grid as the case study. Sticky "On this page" in columns 1–3 from 1024px (rendered only when the article has three or more `h2`), prose in columns 4–11, 68ch cap. Prose styles in §4.9.
- Footer of the article: tags, "Share" as a plain copy-link button (no share tray), previous/next links.
- Fix from the audit: headings get stable ids; no interactive elements inside `summary`.

### 2.6 Contact (`/contact`)
- Page header only, no sheet layout: eyebrow `Contact`, `h1` (see §5), one paragraph.
- A three-row list in the row component: `Email` | `me@guptasiddhant.com` (mailto link) | copy button; `LinkedIn` | handle | external link; `GitHub` | handle | external link.
- A line with location and time zone: "Helsinki, Finland (EET, UTC+2)".
- Résumé download button and the terminal chip.
- **No contact form.** A form needs spam protection, a mail backend, error states and privacy text, and recruiters prefer email or LinkedIn. Revisit only if the owner asks.
- Desktop: content sits in columns 1–8. Mobile: single column; each row stacks label above value.
- The header nav item "Contact" links to `/contact`. In-page "Get in touch" buttons link to `/contact` too (the mockups use `#contact` because they have no contact page).

### 2.7 404
- Full document through the normal shell (header, footer, `lang`, `<title>Page not found — Siddhant Gupta</title>`), HTTP 404.
- Content, left-aligned in columns 1–8: mono eyebrow `404`, `h1` "This page doesn’t exist.", one line of help, then three links as a list: Work, Experience, Home. A search button ("Search the site") that opens the search dialog.
- No illustration, no joke copy. The same component renders other error statuses with the status code and a generic message; stack traces never render in production.

---

## 3. Design tokens

Tokens are CSS custom properties declared in the Tailwind v4 entry file. Semantic tokens are what components use; the neutral and accent scales exist so the semantic tokens have a source.

```css
@import "tailwindcss";

@theme {
  --font-sans: "Geist", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  --font-serif: "Source Serif 4", "Iowan Old Style", Charter, Georgia, serif;
  --font-mono: "Geist Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace;

  --breakpoint-sm: 30rem;  /* 480  */
  --breakpoint-md: 48rem;  /* 768  */
  --breakpoint-lg: 64rem;  /* 1024 */
  --breakpoint-xl: 80rem;  /* 1280 */

  --color-bg: var(--bg);            --color-surface: var(--surface);   --color-sunken: var(--sunken);
  --color-line: var(--border);      --color-line-strong: var(--border-strong);
  --color-fg: var(--text);          --color-fg-muted: var(--text-muted); --color-fg-subtle: var(--text-subtle);
  --color-accent: var(--accent);    --color-accent-hover: var(--accent-hover);
  --color-on-accent: var(--on-accent); --color-accent-subtle: var(--accent-subtle);
  --color-success: var(--success);  --color-warning: var(--warning);   --color-danger: var(--danger);

  --radius-sm: 4px; --radius-md: 8px; --radius-lg: 14px; --radius-full: 999px;
  --ease-standard: cubic-bezier(.2, 0, 0, 1);
}
@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));
```

The raw values live on `:root` (light), are overridden under `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) }`, and again under `:root[data-theme="dark"]`. `mockups/src/shared.css` has the exact block to copy.

### 3.1 Colour

**Neutral scale** (cool-leaning stone; light surfaces carry a trace of warmth so the page does not look clinical):

| Step | Hex | | Step | Hex |
|---|---|---|---|---|
| 0 | `#FFFFFF` | | 500 | `#6E7481` |
| 50 | `#F7F7F3` | | 600 | `#5F626B` |
| 100 | `#EDEDE7` | | 700 | `#474A52` |
| 200 | `#D8D8D0` | | 800 | `#2B2F38` |
| 300 | `#B6BAC3` | | 850 | `#1D2129` |
| 400 | `#989EA9` | | 900 | `#171A20` |
| 450 | `#85857C` | | 950 | `#0F1115` |
| | | | 1000 | `#090B0E` |

**Accent scale** (cobalt): 100 `#E3E8FB`, 300 `#BCC7FF`, 400 `#9AABFF`, 600 `#1D3FCC`, 700 `#162F9C`, 900 `#1C2445`.

**Semantic tokens**

| Token | Light | Dark | Use |
|---|---|---|---|
| `bg` | `#F7F7F3` | `#0F1115` | Page |
| `surface` | `#FFFFFF` | `#171A20` | Title block, résumé card, figures, filter |
| `sunken` | `#EDEDE7` | `#1D2129` | Tags, inline code, hover fill |
| `border` | `#D8D8D0` | `#2B2F38` | Hairlines (decorative) |
| `border-strong` | `#85857C` | `#6E7481` | Control borders, first rule of a list (≥3:1) |
| `text` | `#15171C` | `#ECEDEF` | Headings, body |
| `text-muted` | `#474A52` | `#B6BAC3` | Secondary text, ledes |
| `text-subtle` | `#5F626B` | `#989EA9` | Mono labels, dates, captions |
| `accent` | `#1D3FCC` | `#9AABFF` | Links, primary button fill, section numbers, focus ring |
| `accent-hover` | `#162F9C` | `#BCC7FF` | Hover of the above |
| `on-accent` | `#FFFFFF` | `#0F1115` | Text on accent fill |
| `accent-subtle` | `#E3E8FB` | `#1C2445` | Badge fill, selected row, placeholder chip |
| `success` | `#1A6B3A` | `#6FD39A` | "Copied", positive status text |
| `warning` | `#8A4F00` | `#F0B45A` | Draft banner (admin only) |
| `danger` | `#B3261E` | `#FF8A80` | Error text |
| `code-bg` | `#12141A` | `#090B0E` | Code block and terminal chip (dark in both themes) |
| `code-text` / `-comment` / `-keyword` / `-string` | `#E8E9EC` / `#9BA1AD` / `#A9B7FF` / `#8FD6A8` | same | Syntax |
| `band-bg` | `#15171C` | `#171A20` | CTA band |

Rules:
- The accent is the only hue in the interface. Semantic colours appear only in status text. Type tags are neutral, never coloured by category.
- The CTA band applies the **dark token set** to its subtree in both themes (class `tokens-dark` in the mockups) and only changes its own background (`band-bg`). Components inside need no special variants.
- Code blocks are dark in both themes; they carry their own fixed colours.
- `theme-color` meta: `#F7F7F3` light, `#0F1115` dark.

### 3.2 Contrast (computed)

Produced by `node scripts/contrast.js` from `scripts/tokens.json` (WCAG 2.x relative luminance). The script exits non-zero if any pair fails, so it can run in CI. Output:


### light

| Foreground | Background | Ratio | Needs | Result | Used for |
|---|---|---|---|---|---|
| text `#15171C` | bg `#F7F7F3` | 16.69:1 | 4.5:1 | pass | body text on page |
| text `#15171C` | surface `#FFFFFF` | 17.93:1 | 4.5:1 | pass | body text on cards |
| text `#15171C` | sunken `#EDEDE7` | 15.26:1 | 4.5:1 | pass | text on tags / inline code |
| text-muted `#474A52` | bg `#F7F7F3` | 8.25:1 | 4.5:1 | pass | secondary text on page |
| text-muted `#474A52` | surface `#FFFFFF` | 8.86:1 | 4.5:1 | pass | secondary text on cards |
| text-muted `#474A52` | sunken `#EDEDE7` | 7.54:1 | 4.5:1 | pass | tag label |
| text-subtle `#5F626B` | bg `#F7F7F3` | 5.67:1 | 4.5:1 | pass | mono labels, captions, dates |
| text-subtle `#5F626B` | surface `#FFFFFF` | 6.09:1 | 4.5:1 | pass | labels on cards |
| text-subtle `#5F626B` | sunken `#EDEDE7` | 5.19:1 | 4.5:1 | pass | labels on sunken |
| accent `#1D3FCC` | bg `#F7F7F3` | 7.42:1 | 4.5:1 | pass | links, section numbers |
| accent `#1D3FCC` | surface `#FFFFFF` | 7.97:1 | 4.5:1 | pass | links on cards |
| accent `#1D3FCC` | sunken `#EDEDE7` | 6.78:1 | 4.5:1 | pass | links on sunken |
| accent `#1D3FCC` | accent-subtle `#E3E8FB` | 6.53:1 | 4.5:1 | pass | accent badge text |
| accent-hover `#162F9C` | bg `#F7F7F3` | 10.18:1 | 4.5:1 | pass | link hover |
| accent-hover `#162F9C` | surface `#FFFFFF` | 10.93:1 | 4.5:1 | pass | link hover on cards |
| on-accent `#FFFFFF` | accent `#1D3FCC` | 7.97:1 | 4.5:1 | pass | primary button label |
| on-accent `#FFFFFF` | accent-hover `#162F9C` | 10.93:1 | 4.5:1 | pass | primary button label, hover |
| bg `#F7F7F3` | text `#15171C` | 16.69:1 | 4.5:1 | pass | CTA band / inverse text |
| success `#1A6B3A` | bg `#F7F7F3` | 6.09:1 | 4.5:1 | pass | success text |
| success `#1A6B3A` | surface `#FFFFFF` | 6.55:1 | 4.5:1 | pass | success text on cards |
| warning `#8A4F00` | bg `#F7F7F3` | 6.11:1 | 4.5:1 | pass | warning text |
| warning `#8A4F00` | surface `#FFFFFF` | 6.56:1 | 4.5:1 | pass | warning text on cards |
| danger `#B3261E` | bg `#F7F7F3` | 6.09:1 | 4.5:1 | pass | error text |
| danger `#B3261E` | surface `#FFFFFF` | 6.54:1 | 4.5:1 | pass | error text on cards |
| code-text `#E8E9EC` | code-bg `#12141A` | 15.16:1 | 4.5:1 | pass | code |
| code-comment `#9BA1AD` | code-bg `#12141A` | 7.10:1 | 4.5:1 | pass | code comment |
| code-keyword `#A9B7FF` | code-bg `#12141A` | 9.56:1 | 4.5:1 | pass | code keyword |
| code-string `#8FD6A8` | code-bg `#12141A` | 10.83:1 | 4.5:1 | pass | code string |
| border-strong `#85857C` | bg `#F7F7F3` | 3.46:1 | 3:1 | pass | control border (non-text, 1.4.11) |
| border-strong `#85857C` | surface `#FFFFFF` | 3.72:1 | 3:1 | pass | control border on cards |
| focus `#1D3FCC` | bg `#F7F7F3` | 7.42:1 | 3:1 | pass | focus ring (2.4.13 / 1.4.11) |
| focus `#1D3FCC` | surface `#FFFFFF` | 7.97:1 | 3:1 | pass | focus ring on cards |
| focus `#1D3FCC` | sunken `#EDEDE7` | 6.78:1 | 3:1 | pass | focus ring on sunken |
| border `#D8D8D0` | bg `#F7F7F3` | 1.33:1 | n/a | decorative | hairline (decorative, no requirement) |

### dark

| Foreground | Background | Ratio | Needs | Result | Used for |
|---|---|---|---|---|---|
| text `#ECEDEF` | bg `#0F1115` | 16.13:1 | 4.5:1 | pass | body text on page |
| text `#ECEDEF` | surface `#171A20` | 14.88:1 | 4.5:1 | pass | body text on cards |
| text `#ECEDEF` | sunken `#1D2129` | 13.77:1 | 4.5:1 | pass | text on tags / inline code |
| text-muted `#B6BAC3` | bg `#0F1115` | 9.72:1 | 4.5:1 | pass | secondary text on page |
| text-muted `#B6BAC3` | surface `#171A20` | 8.96:1 | 4.5:1 | pass | secondary text on cards |
| text-muted `#B6BAC3` | sunken `#1D2129` | 8.30:1 | 4.5:1 | pass | tag label |
| text-subtle `#989EA9` | bg `#0F1115` | 7.02:1 | 4.5:1 | pass | mono labels, captions, dates |
| text-subtle `#989EA9` | surface `#171A20` | 6.47:1 | 4.5:1 | pass | labels on cards |
| text-subtle `#989EA9` | sunken `#1D2129` | 5.99:1 | 4.5:1 | pass | labels on sunken |
| accent `#9AABFF` | bg `#0F1115` | 8.68:1 | 4.5:1 | pass | links, section numbers |
| accent `#9AABFF` | surface `#171A20` | 8.00:1 | 4.5:1 | pass | links on cards |
| accent `#9AABFF` | sunken `#1D2129` | 7.41:1 | 4.5:1 | pass | links on sunken |
| accent `#9AABFF` | accent-subtle `#1C2445` | 6.95:1 | 4.5:1 | pass | accent badge text |
| accent-hover `#BCC7FF` | bg `#0F1115` | 11.47:1 | 4.5:1 | pass | link hover |
| accent-hover `#BCC7FF` | surface `#171A20` | 10.58:1 | 4.5:1 | pass | link hover on cards |
| on-accent `#0F1115` | accent `#9AABFF` | 8.68:1 | 4.5:1 | pass | primary button label |
| on-accent `#0F1115` | accent-hover `#BCC7FF` | 11.47:1 | 4.5:1 | pass | primary button label, hover |
| bg `#0F1115` | text `#ECEDEF` | 16.13:1 | 4.5:1 | pass | CTA band / inverse text |
| success `#6FD39A` | bg `#0F1115` | 10.31:1 | 4.5:1 | pass | success text |
| success `#6FD39A` | surface `#171A20` | 9.51:1 | 4.5:1 | pass | success text on cards |
| warning `#F0B45A` | bg `#0F1115` | 10.24:1 | 4.5:1 | pass | warning text |
| warning `#F0B45A` | surface `#171A20` | 9.44:1 | 4.5:1 | pass | warning text on cards |
| danger `#FF8A80` | bg `#0F1115` | 8.28:1 | 4.5:1 | pass | error text |
| danger `#FF8A80` | surface `#171A20` | 7.63:1 | 4.5:1 | pass | error text on cards |
| code-text `#E8E9EC` | code-bg `#090B0E` | 16.23:1 | 4.5:1 | pass | code |
| code-comment `#9BA1AD` | code-bg `#090B0E` | 7.60:1 | 4.5:1 | pass | code comment |
| code-keyword `#A9B7FF` | code-bg `#090B0E` | 10.23:1 | 4.5:1 | pass | code keyword |
| code-string `#8FD6A8` | code-bg `#090B0E` | 11.59:1 | 4.5:1 | pass | code string |
| border-strong `#6E7481` | bg `#0F1115` | 4.03:1 | 3:1 | pass | control border (non-text, 1.4.11) |
| border-strong `#6E7481` | surface `#171A20` | 3.72:1 | 3:1 | pass | control border on cards |
| focus `#9AABFF` | bg `#0F1115` | 8.68:1 | 3:1 | pass | focus ring (2.4.13 / 1.4.11) |
| focus `#9AABFF` | surface `#171A20` | 8.00:1 | 3:1 | pass | focus ring on cards |
| focus `#9AABFF` | sunken `#1D2129` | 7.41:1 | 3:1 | pass | focus ring on sunken |
| border `#2B2F38` | bg `#0F1115` | 1.41:1 | n/a | decorative | hairline (decorative, no requirement) |

### CTA band (dark token set scoped onto the band)

| Theme | Foreground | Background | Ratio | Needs | Result |
|---|---|---|---|---|---|
| light | dark.text `#ECEDEF` | `#15171C` | 15.31:1 | 4.5:1 | pass |
| light | dark.text-muted `#B6BAC3` | `#15171C` | 9.22:1 | 4.5:1 | pass |
| light | dark.accent (button fill, focus ring) `#9AABFF` | `#15171C` | 8.23:1 | 3:1 | pass |
| light | dark.border-strong (secondary button border) `#6E7481` | `#15171C` | 3.82:1 | 3:1 | pass |
| dark | dark.text `#ECEDEF` | `#171A20` | 14.88:1 | 4.5:1 | pass |
| dark | dark.text-muted `#B6BAC3` | `#171A20` | 8.96:1 | 4.5:1 | pass |
| dark | dark.accent (button fill, focus ring) `#9AABFF` | `#171A20` | 8.00:1 | 3:1 | pass |
| dark | dark.border-strong (secondary button border) `#6E7481` | `#171A20` | 3.72:1 | 3:1 | pass |

All pairs pass.

Notes on the table:
- axe-core reported 0 violations on all four mockups at 390px and 1440px in both themes (`scripts/axe-output.txt`). It marks some contrast checks "incomplete" because it cannot resolve backgrounds for SVG `<text>` in the stand-in illustrations and the diagram; those use `text`, `text-subtle` and `accent` on `bg`, `surface` and `accent-subtle`, all covered above.
- `border` (hairlines) is decorative. Anything that identifies a control (secondary button, input, filter container when it is the only affordance, disclosure) uses `border-strong`.

### 3.3 Typography

**Families**
- **Geist Sans** (variable, 100–900): body, UI, `h3` and below.
- **Geist Mono** (variable): labels, dates, tags, code, the terminal chip.
- **Source Serif 4** (variable, OFL, with optical-size axis): `h1`, `h2`, pull quotes, metric values, case-card titles. Regular weight only, plus italic for the one emphasised phrase in the hero.

Why add a serif: with Geist alone the site looks like every Vercel-era developer site. A serif for the few large lines gives an editorial voice and makes the hierarchy unmistakable at a glance, at the cost of one extra font file. Source Serif 4 is chosen over trendier display serifs because its optical-size axis gives a refined display cut at 48px+ and a sturdy cut at 24px from one file, it has full Latin Extended coverage (Finnish names: Syrjälä, Mäkisalo), and it is OFL and self-hostable. Budget: subset to Latin + Latin Extended-A, roman variable file limited to `wght 400–600` and `opsz`, italic as a static 400 subset of the glyphs actually needed. Target ≤ 45 KB for both serif files together (verify after subsetting; if it cannot be met, drop the italic and use the accent colour alone for emphasis). **Fallback option:** if the owner wants Geist only, set headings in Geist Sans 500 with `letter-spacing: -0.03em`; nothing else in the spec changes.

**Scale** (rem at 16px root; fluid values clamp between 390px and 1440px viewports)

| Token | Size | Line height | Family / weight | Tracking | Use |
|---|---|---|---|---|---|
| `display` | `clamp(2.5rem, 1.55rem + 4.2vw, 4.5rem)` (40 → 72px) | 1.04 | Serif 400 | -0.022em | Home hero h1, case-study h1 |
| `h1` | `clamp(2.25rem, 1.7rem + 2.6vw, 3.5rem)` (36 → 56px) | 1.08 | Serif 400 | -0.02em | Page h1, CTA band heading, "next" title |
| `h2` | `clamp(1.625rem, 1.4rem + 1.1vw, 2.25rem)` (26 → 36px) | 1.15 | Serif 400 | -0.015em | Section headings |
| `card-title` | `clamp(1.5rem, 1.3rem + 1vw, 2rem)` (24 → 32px) | 1.15 | Serif 400 | -0.015em | Case card title |
| `quote` | `clamp(1.375rem, 1.2rem + 1vw, 1.875rem)` (22 → 30px) | 1.35 | Serif 400 | -0.01em | Pull quote (small variant 19px / 1.5) |
| `h3` | 1.25rem (20px) | 1.3 | Sans 600 | -0.01em | Sub-headings, timeline titles |
| `lede` | `clamp(1.125rem, 1.05rem + .4vw, 1.3125rem)` (18 → 21px) | 1.5 | Sans 400 | 0 | Intro paragraphs |
| `prose` | 1.0625rem (17px) | 1.7 | Sans 400 | 0 | Long-form body |
| `body` | 1rem (16px) | 1.6 | Sans 400 | 0 | Default |
| `sm` | 0.875rem (14px) | 1.5 | Sans 400/500 | 0 | Captions, footer, facts |
| `label` | 0.75rem (12px) | 1.4 | Mono 500, uppercase | 0.08em | Section labels, `dt`s, eyebrows |
| `code` | 0.8125rem (13px) | 1.65 | Mono 400 | 0 | Code blocks (inline code 0.875em) |

Rules: `text-wrap: balance` on h1/h2, `text-wrap: pretty` on quotes; no all-caps except `label`; no text below 12px; weights used are 400, 500, 600 only; numbers in tables and dates use mono, so no `tabular-nums` juggling.

**Font loading**: WOFF2, self-hosted under `/fonts`, `font-display: swap`, `<link rel="preload" as="font" crossorigin>` for Geist Sans and the serif roman only. Declare metric-adjusted fallbacks (`size-adjust`, `ascent-override`, `descent-override` on `@font-face` for `Arial` and `Georgia` local fallbacks) so the swap causes no layout shift.

### 3.4 Spacing, sizes, radii, shadows

| Spacing token | Value | | Token | Value |
|---|---|---|---|---|
| `s-1` | 4px | | `s-6` | 32px |
| `s-2` | 8px | | `s-7` | 48px |
| `s-3` | 12px | | `s-8` | 64px |
| `s-4` | 16px | | `s-9` | 96px |
| `s-5` | 24px | | `s-10` | 128px |

These map to Tailwind's default 4px scale (`1, 2, 3, 4, 6, 8, 12, 16, 24, 32`); do not add intermediate values.

- **Breakpoints**: `sm` 480, `md` 768, `lg` 1024, `xl` 1280. Design is mobile-first; the meaningful layout change is at `lg`.
- **Max widths**: container 1200px + gutters; prose 68ch; lede 40–44rem; hero title block and résumé card 344px.
- **Gutters**: 20px, 32px from `md`, 48px from `lg`.
- **Radii**: `sm` 4px (tags, inline code, kbd), `md` 8px (buttons, cards, code blocks, figures), `lg` 14px (filter container, dialog), `full` (badges). Nothing rounder; no pill buttons.
- **Shadows**: `shadow-1` `0 1px 2px rgb(21 23 28 / .06), 0 1px 1px rgb(21 23 28 / .04)` (title block, résumé card); `shadow-2` `0 8px 24px -8px rgb(21 23 28 / .16), 0 2px 6px rgb(21 23 28 / .06)` (figure on card hover, dialog). Dark theme: `shadow-1` becomes a 1px inner highlight `0 0 0 1px rgb(255 255 255 / .04)`, `shadow-2` `0 12px 32px -8px rgb(0 0 0 / .6)`. Elevation is otherwise expressed with borders.
- **Minimum target size**: 44×44px for buttons and nav links, 24×24px absolute minimum for inline controls (WCAG 2.5.8), with at least 8px between adjacent targets.
- **Z-index**: header 20, popover 30, dialog 40, toast 50.

### 3.5 Motion

| Token | Value | Use |
|---|---|---|
| `dur-1` | 120ms | Colour, border, background on hover/press |
| `dur-2` | 200ms | Arrow nudge, disclosure chevron, figure shadow |
| `dur-3` | 280ms | Dialog and popover enter (opacity + 4px translate); exit 160ms |
| `ease-standard` | `cubic-bezier(.2, 0, 0, 1)` | Everything |

- Only `opacity`, `transform`, `color`, `background-color`, `border-color`, `box-shadow` animate.
- No scroll-triggered reveals, parallax, typewriter effects, auto-rotating text or carousels. Page transitions: none (the existing top progress bar may stay; it must have `role="progressbar"` hidden from AT or an `aria-live` free implementation).
- `prefers-reduced-motion: reduce`: all transitions and animations drop to 0.01ms and all transforms on hover are removed. Smooth scrolling for in-page anchors is enabled only when motion is allowed.

---

## 4. Components

For each: anatomy, states, accessibility. "Focus" always means `:focus-visible` with the global ring: **2px solid `accent`, 3px offset**, never removed, never replaced by a colour change alone. On dark fixed surfaces (code block, terminal chip) the ring is `#9AABFF`.

### 4.1 Skip link
- First focusable element in `body`. Text "Skip to content", target `#main` (`<main id="main" tabindex="-1">`).
- Hidden above the viewport; on focus it appears top-left as an inverse chip (`text` background, `bg` text, 8px radius, 12×16px padding).
- On client navigations, move focus to `main` (or the `h1`) and update `document.title`.

### 4.2 Header and navigation
- `header` > container > brand link, `nav aria-label="Primary"` > `ul` > `li` > `a`, then a tools group (search button, theme toggle). **No `role="menubar"`/`menuitem`.**
- Brand: a 28px square monogram "SG" (1.5px border, mono, `aria-hidden`) + "Siddhant Gupta" (600). The link's name is the visible text. The order is given name first.
- Desktop (≥768): one row, 64px tall, sticky, `bg` background with a bottom hairline (opaque, no backdrop blur). Nav links right-aligned, 32px apart, 15px/500, `text-muted`.
- Mobile (<768): **two rows, no hamburger.** Row 1 (56px): brand, search icon button, theme toggle. Row 2 (44px, hairline above): the nav links, left-aligned, 24px apart. Three or four short links fit at 320px; hiding them behind a menu costs a tap and a dialog for no gain. Not sticky.
- States. Link: hover `text`; current page `aria-current="page"`, `text` colour and a 2px `accent` underline sitting on the header's bottom border; focus ring. A section's nav item is current for its children (`/work/:id` marks Work).
- If Writing joins the nav (four links) and the row no longer fits at 320px, allow the row to scroll horizontally with `overflow-x: auto` and a 20px fade; still no hamburger.

### 4.3 Footer
- `footer` > three blocks: identity (name, role · location, terminal chip), `nav aria-label="Site"` (Work, Experience, Writing, Résumé (PDF)), `nav aria-label="Elsewhere"` (GitHub ↗, LinkedIn ↗, Email, RSS). Then a colophon line in mono: © year, "Set in Geist & Source Serif 4 · Built with React Router".
- Layout: `2fr 1fr 1fr` from 768px; below, identity full width and the two navs side by side.
- Column headings are `h2` styled as `label`. Links: `text`, hover `accent` + underline, focus ring, 28px minimum row height.
- External links carry a visible ↗ icon (`aria-hidden`) and open in the same tab. No `target="_blank"`.

### 4.4 Hero and title block
- Hero: see §2.1. One `h1` per page. The italic accent phrase is an `<em>`; it must not be the only place the meaning lives.
- Title block: `aside aria-label="At a glance"`; header row (label + badge); `dl` whose rows are `div > dt + dd` with a 88px label column; footer with the terminal chip. `surface` background, 1px `border-strong`, 8px radius, `shadow-1`.
- Terminal chip: dark fixed surface, `$` prompt (`aria-hidden`, not selectable), the command in `<code>`, a 36px copy button with `aria-label="Copy command: npx guptasiddhant"`. On copy: icon swaps to a check for 2s and a visually hidden `role="status"` region announces "Copied". States for the button: hover `rgb(255 255 255 / .1)` fill, focus ring, active translate 1px.

### 4.5 Case-study card
- Anatomy: `article` > figure (cover image, 16:10, 1px border, 8px radius, `surface` background) + text block: meta line (mono label: index in accent, association, years), `h3` title containing the **only link**, summary (max 2–3 lines, 34rem), `dl` facts (Role, Stack), a "Read case study →" affordance that is `aria-hidden` text, not a second link.
- The link is stretched over the card with `::after { inset: 0 }`, so the whole card is clickable while the accessible name is exactly the visible title (fixes audit problem 4). No `aria-label`.
- Layout: from 768px two equal columns, text left, figure right, vertically centred, 48px gap, 48px vertical padding; below 768px the figure is first, text after. Cards are separated by hairlines; the first has a `border-strong` rule.
- States: hover: title turns `accent` and underlines, figure border becomes `border-strong` and gains `shadow-2`, arrow moves 3px. Focus: ring around the whole card (`:has(a:focus-visible)`), 4px offset. Active: none beyond the browser default. Visited: no change.
- Image: `<img>` with `srcset` (480, 768, 1200 wide), `sizes="(min-width: 1024px) 420px, (min-width: 768px) 45vw, 100vw"`, explicit `width`/`height`, `loading="lazy"` (the first card on `/work` is eager), `alt=""` because the title sits next to it. **Fallback when there is no cover:** the figure renders a `surface` panel with the project title set in mono `label` style, centred. Never an empty box, never broken-image alt text.

### 4.6 Timeline item and rows
- Timeline item: see §2.4. `ol > li`; dates are plain text in mono ("Sep 2021 — Present"), wrapped in `<time datetime>` for start and end. Bullets are a real `ul`; the marker is an 8px hairline dash drawn with `::before`.
- Row (experience snapshot, education, contact): `ul > li` with three cells; first row has a `border-strong` top rule, others hairlines; 16px vertical padding.
- Non-interactive, so no states. Inline links inside follow link states.

### 4.7 Tag and badge
- **Tag** (neutral, informational): mono 12px/500, `text-muted` on `sunken`, 4px radius, 2×8px padding, min-height 24px. Used for project type and stack items. Not interactive. If a tag is ever a link, it gets a 1px `border-strong` border and an underline on hover, and its height becomes 28px.
- **Badge** (status): mono 12px/500, `accent` on `accent-subtle`, full radius, with a 6px dot. Used only for "Current" and the employer line in the title block. One per view at most.
- "Featured" badges do not exist.

### 4.8 Buttons and links
Buttons (React Aria `Button`, or `Link` styled as a button when it navigates). Height 44px, 10×18px padding, 8px radius, 15px/500, optional 16px leading icon with 8px gap.

| Variant | Default | Hover | Active | Focus-visible | Disabled |
|---|---|---|---|---|---|
| Primary | `accent` fill, `on-accent` text | `accent-hover` fill | translateY(1px) | ring | `sunken` fill, `text-subtle` text, `cursor: not-allowed`, `aria-disabled` |
| Secondary | transparent, `text`, 1px `border-strong` | border `text`, `surface` fill | translateY(1px) | ring | as above, border transparent |
| Ghost | transparent, `text`, 12px side padding | `sunken` fill | translateY(1px) | ring | `text-subtle`, no fill |
| Icon button | 44×44, `text-muted` icon | `sunken` fill, `text` icon | translateY(1px) | ring | `text-subtle` |

- Use `data-hovered`, `data-pressed`, `data-focus-visible`, `data-disabled` from React Aria for styling.
- A pending state (e.g. copy, search loading) keeps the label and adds `aria-busy`; no spinner-only buttons.
- Icon-only buttons need an accessible name. If a button shows visible text, do **not** add an `aria-label` that differs from it.

Links
- **Inline link** (in text): `accent`, always underlined (1px, offset 0.2em). Hover: `accent-hover`, 2px underline. Focus ring. Visited: unchanged. This fixes the "link distinguished only by colour" finding.
- **Arrow link** ("All work →"): `text`, 500, underline in `border-strong`; hover: `accent`, underline in current colour, arrow moves 2px. 
- **External**: trailing ↗ icon, `aria-hidden`; the link text itself says where it goes ("LinkedIn", "GitHub").
- **Nav and footer links**: no underline at rest because they are in a labelled `nav` list; underline or colour change on hover.

### 4.9 Prose (MDX)
- Container: `prose` size, 68ch, vertical rhythm `* + * { margin-top: 1.15em }`.
- `h2` in articles: serif `h2` token, 2.2em top margin, with an id. `h3`: sans 600 20px, 2em top margin. No `h1` in content (the MDX renderer demotes `#` to `h2`).
- Lists: real `ul`/`ol`; `ul` marker is a 10px `accent` dash; `ol` uses mono numerals in `text-subtle`. Nested lists indent 24px.
- `strong` 600. `em` italic. Inline `code`: mono 0.875em on `sunken`, 4px radius.
- `blockquote`: 2px `accent` left border, 24px padding, `text-muted`, italic.
- `hr`: 1px `border`, 48px margins. Tables: full width, `label`-style headers, hairline row rules, horizontal scroll in a focusable region when wider than the column.
- Heading anchors: the heading text is not a link; a "#" link with `aria-label="Link to section: {title}"` appears on hover and focus.
- Fix the content encoding ("â€”" in React Table UI) in the data, not in the renderer.

### 4.10 Code block
- Anatomy: container (dark fixed surface, 8px radius, 1px `border`), header row (file name or language in mono 12px on the left; "Copy" button with icon and visible text on the right), `pre > code`.
- `pre` scrolls horizontally; it is `tabindex="0"`, `role="region"`, `aria-label="Code example: {file name or language}"` so keyboard users can scroll it. No line wrapping, no line numbers by default.
- Syntax colours: four tokens only (text, comment, keyword, string). Highlight on the server (Shiki at build/request time, CSS variables theme); ship no client highlighter.
- Copy button states: hover fill `rgb(255 255 255 / .1)`; focus ring `#9AABFF` inset; after copying, label becomes "Copied" for 2s and a `role="status"` region announces it.
- Mobile: full column width, 13px text, same behaviour.

### 4.11 Image with caption
- `figure > img + figcaption`. Image has a 1px `border`, 8px radius, `surface` background while loading (no blur-up, no skeleton shimmer).
- Caption: `sm`, `text-subtle`, prefixed with a mono figure number in `accent` ("FIG. 2").
- `alt` describes the content; if the caption already says it all, `alt=""`. Diagrams as inline SVG use `role="img"` with `<title>` and `<desc>`; any text in a diagram also appears in the surrounding prose.
- Always `width`/`height` (or `aspect-ratio`) to reserve space. `loading="lazy"` and `decoding="async"` below the fold.
- Build the responsive image component on the new R2-backed origin noted on #55, not on the Firebase redirect.

### 4.12 Testimonial
- `figure > blockquote + figcaption`. A large opening quote mark in `accent` (CSS `::before`, decorative), serif text, attribution: name (600), role and company, year.
- Variants: **feature** (home; `quote` size, max 48rem) and **card** (experience; 19px, top rule in `border-strong`, three per row from 1024px).
- No avatars, no star ratings, no carousel. The source link ("All on LinkedIn ↗") is one link per group, not per card.

### 4.13 CTA band
- `section aria-labelledby` with the dark token set, `band-bg` background, hairlines above and below. Mono label "Contact", `h2` at `h1` size (max 18ch), one sentence, then a primary button whose **label is the email address** (mailto) and a secondary "LinkedIn ↗".
- Layout: text left, buttons right and bottom-aligned from 1024px; stacked below. 96px vertical padding (64px mobile).
- States as buttons. Secondary hover on the band uses `rgb(255 255 255 / .08)` fill.

### 4.14 Theme toggle
- A single icon button, not a three-way menu. Initial theme follows `prefers-color-scheme`; pressing the button sets an explicit theme stored in the existing cookie so SSR renders `data-theme` on `<html>` with no flash. There is no "system" option in the UI; clearing the cookie restores it.
- Icon shows the theme you will switch **to** (moon in light, sun in dark). Accessible name states the action: "Switch to dark theme" / "Switch to light theme". No `aria-pressed` (the name changes instead).
- Theme change is instant; no cross-fade (`transition: none` on the root during the switch).

### 4.15 Search dialog
- Trigger: header button. Desktop shows the icon, the word "Search" and a `⌘K` hint (`aria-hidden`, `Ctrl K` on non-Apple platforms); mobile shows the icon with visually hidden text. `aria-keyshortcuts="Meta+K Control+K"`.
- Dialog: React Aria `ModalOverlay` > `Modal` > `Dialog aria-label="Search"`, containing a `ComboBox`/`Autocomplete` with a `ListBox` of results grouped by type (Work, Experience, Writing).
  - Desktop: 640px wide, top offset 12vh, 14px radius, `surface`, `shadow-2`, overlay `rgb(15 17 21 / .5)`.
  - Mobile: full-screen sheet with a visible "Close" button in the top row.
- Input: 56px tall, 18px text, leading search icon, real `<label>` (visually hidden), `placeholder="Search work, experience, writing"`; the placeholder is not the label.
- Results: each option is one line of title (600) and one line of type · year (mono, subtle). Up to 8. Selected/hover option: `sunken` fill plus a 2px `accent` bar on the left (not colour alone).
- States: empty query shows three suggested links (Work, Experience, Résumé); loading sets `aria-busy` and keeps previous results; no results shows "No results for “{q}”" and announces it via the live region; error shows a retry button.
- Keyboard: `⌘K`/`Ctrl+K` toggles; `Esc` closes; arrows move; `Enter` navigates; focus is trapped while open and returns to the trigger on close. Body scroll locked. Debounce 150ms; cancel in-flight requests.
- The dialog code is lazy-loaded on first open (or on trigger hover/focus) so it costs nothing on first paint.

### 4.16 Smaller pieces
- **Filter (segmented links)**: container 1px `border`, 14px radius, 4px padding, `surface`. Items 36px tall, 14px/500. Current: `text` fill with `bg` text. Hover: `sunken`. Focus ring.
- **Disclosure ("On this page", mobile)**: native `details/summary`, 44px, 1px `border-strong`, chevron rotates 180° when open. Nothing interactive inside `summary`.
- **Table of contents (desktop)**: `nav aria-label="On this page"` > `ol`; mono two-digit counters; current section (IntersectionObserver) gets `aria-current="true"`, `text` colour, 500 weight and an `accent` counter.
- **Metric tile**: value in serif 32–44px, label in `sm` `text-muted` below; `dl` markup with `dt` label and `dd` value (visual order reversed with flex). Three per row from 768px.
- **Placeholder chip** (authoring aid only): mono on `accent-subtle`. In production, render it only for authenticated users; for the public, omit the surrounding element.

---

## 5. Copy

Voice: first person, plain, specific, present tense for what he does now. No jokes in headings, no self-deprecation, no adverbs about himself. British spelling is already used in the content ("customisable"), so keep it. Every line below is a draft.

### 5.1 Global
- Site title: `Siddhant Gupta — Senior Software Engineer & Architect` [DRAFT — owner to confirm]
- Meta description: `Siddhant Gupta is a Senior Software Engineer and Architect in Helsinki with 10+ years of experience in full-stack web, technical architecture and AI workflows in production.` [DRAFT — owner to confirm]
- Nav labels: `Work`, `Experience`, `Writing`, `Contact` [DRAFT — owner to confirm]
- Footer colophon: `Set in Geist & Source Serif 4 · Built with React Router` [DRAFT — owner to confirm]

### 5.2 Home
- Eyebrow: `Senior Software Engineer & Architect · Helsinki` [DRAFT — owner to confirm]
- Headline (used in the mockup): `I design the architecture and lead the teams behind fast, accessible web products.` [DRAFT — owner to confirm]
  - Alternative A: `Engineering leadership for fast, accessible web products.` [DRAFT — owner to confirm]
  - Alternative B: `Architecture, delivery and teams for web products that have to scale.` [DRAFT — owner to confirm]
- Subheadline: `Siddhant Gupta. 10+ years designing, scaling and delivering digital products, from startup MVPs to enterprise-grade web and mobile applications. Currently at Accenture, working on full-stack web, technical architecture and AI workflows in production.` [DRAFT — owner to confirm]
- CTAs: `Get in touch` · `Résumé PDF` · `LinkedIn` · `GitHub` [DRAFT — owner to confirm]
- Title block rows [DRAFT — owner to confirm]:
  - Role: `Senior Software Engineer & Architect`
  - Experience: `10+ years, startup MVPs to enterprise`
  - Focus: `Full-stack web · Technical architecture · AI workflows in production`
  - Stack: `React, React Native, TypeScript, Node.js, GraphQL` (from `about.techStack`; Figma moved to Skills)
  - Based: `Helsinki, Finland · Nordics`
- Section 01 label and title: `What I do` / `Three things I’m hired to lead.` [DRAFT — owner to confirm]
  - `Architecture` — `Technical architecture for web and mobile products: designing systems that scale from a startup MVP to an enterprise-grade application.` [DRAFT — owner to confirm]
  - `AI in production` — `Integrating AI workflows into production systems, with the same bar for performance, accessibility and reliability as the rest of the product.` [DRAFT — owner to confirm]
  - `Teams & stakeholders` — `Mentoring engineers, running training, and working directly with stakeholders so that technical decisions stay tied to what the business needs.` [DRAFT — owner to confirm]
- Section 02: `Selected work` / `Case studies` / link `All work` [DRAFT — owner to confirm]
- Section 03: `Experience` / `Where I’ve worked` / link `Full experience` [DRAFT — owner to confirm]
- Section 04: `In their words` (quote: Jarkko Syrjälä, verbatim excerpt) [DRAFT — owner to confirm the choice of quote]
- CTA band: `Hiring for a lead or architect role?` / `I’m based in Helsinki and work across the Nordics. Email is the fastest way to reach me.` / button `me@guptasiddhant.com` / `LinkedIn` [DRAFT — owner to confirm]

### 5.3 Work
- Title: `Work I’ve led and built.` [DRAFT — owner to confirm]
- Lede: `Three case studies that show how I approach architecture, delivery and developer experience, followed by an archive of earlier engineering and design projects.` [DRAFT — owner to confirm]
- Filter labels: `All`, `Engineering`, `Design` [DRAFT — owner to confirm]
- Archive title and intro: `Earlier projects` / `Before moving fully into engineering I worked as a product and brand designer. That background is why I care about how things look and feel as much as how they are built.` [DRAFT — owner to confirm]
- Card summaries [DRAFT — owner to confirm each]:
  - FA Harmony: `A React meta-framework for building enterprise applications at FA Solutions: founded, built, documented and taught to the team.` Role: `Founder & lead developer of the framework`.
  - Nokia Phones web store: `UI and logic for the Nokia / HMD phones e-commerce store, delivered as Senior Developer at Luxus Worldwide.` Role: `Senior Developer`.
  - React Table UI: `An out-of-the-box, type-safe table component built around the headless React-Table library, so teams get to a first functional render without the plugin wiring.` Role: `Author & maintainer`.
  - Klarna App (if published): `Improving the perceived performance of Klarna’s Android app.` Role: `[role]`. Outcome: `[metric]`.
- Archive one-liners are the existing `description` fields, shortened and with typos fixed; see `mockups/work.html` [DRAFT — owner to confirm].

### 5.4 Case-study template (authoring guide)
Copy this into each case study and replace the brackets. Keep each section to 60–150 words. [DRAFT — owner to confirm the template]

```md
---
title: [Project name]
summary: [One sentence: what it is, for whom, and the result.]
role: [Your title on the project + what you were accountable for]
timeline: [Month YYYY – Month YYYY]
context: [Client or employer · team size and shape, e.g. "6 engineers, 1 designer, 1 PO"]
links: [Live site, repository, documentation]
metrics:
  - { value: "[metric]", label: "[what it measures and against what baseline]" }
  - { value: "[metric]", label: "[…]" }
stack: { language: "", runtime: "", builtOn: "", infra: "", design: "" }
---

## Context
[What the product is and who uses it. Where things stood when you joined. One paragraph.]

## Role & leadership
[What you were accountable for. Team you led or mentored. Decisions that were yours.
Who you worked with on the business side.]

## Problem        <!-- may be rewritten as a one-line headline -->
[The constraint, risk or goal, in the stakeholder's terms. Why it was hard.]

## Approach & architecture
[The design you chose and the two or three decisions that mattered, each with the
trade-off you accepted. One diagram. Optional short code sample.]

## Outcome
[What changed, with numbers. What you would do differently.]

## Stack
<!-- rendered from front-matter -->

## Gallery
<!-- rendered from the gallery field; each image needs alt text and a caption -->
```

Worked example in the mockup (React Table UI), from the existing content [DRAFT — owner to confirm]:
- Lede: `An out-of-the-box React table component built around the headless React-Table library, so developers get to a first functional render without wiring up every plugin and type themselves.`
- Role: `Author & maintainer: API design, UI design, implementation, documentation`; Timeline: `April – June 2021`; Context: `Open-source library, published under KALPIK Studio`.
- Problem headline: `Headless is great, until you need a table by Friday.`
- Outcome: `~36 KB` production bundle, unzipped, with styles and without types (from the existing content); `[metric]` npm downloads; `[metric]` GitHub stars and contributors.
- Role & leadership still needs: `[which trade-offs were yours]`, `[contributors, early adopters, feedback loop]`.
- The install/setup tutorial in the current body moves to the documentation site; the case study links to it.

### 5.5 Experience
- Title: `From design studio to software architecture.` [DRAFT — owner to confirm]
- Lede: the production bio, first two sentences, unchanged.
- Résumé card: `Résumé` / `One page, kept in sync with this site. Or read it in your terminal.` / `Download PDF` [DRAFT — owner to confirm, including whether the PDF is one page]
- Section titles: `Career` / `Engineering roles`; `Earlier: design and product, 2014–2017`; `Skills` / `What I work with`; `Recommendations` / `In their words`; `Education` [DRAFT — owner to confirm]
- Accenture entry [DRAFT — owner to confirm]: title as stored (`Frontend Developer Associate Manager`) or the current title `[current title]`; bullets: `Full-stack web development, technical architecture design, and integrating AI workflows into production systems.` · `[team size led, clients or domains you can name]` · `[one architecture decision and its measurable result]`
- Other entries use the existing bullets, edited for tense and typos; see `mockups/experience.html` [DRAFT — owner to confirm].
- Skills, Leadership row: `Technical architecture · Mentoring · Stakeholder communication · Public speaking` [DRAFT — owner to confirm]

### 5.6 Writing, Contact, 404
- Writing title and lede: `Writing` / `Notes on front-end architecture, accessibility and leading engineering teams.` [DRAFT — owner to confirm; only true once such posts exist]
- Contact title and body: `Let’s talk.` / `I’m open to conversations about lead and architect roles. Email is the fastest way to reach me; I usually reply within [n] working days.` [DRAFT — owner to confirm, including availability]
- 404: `This page doesn’t exist.` / `The link may be old, or the page may have moved in the redesign. Try one of these instead.` / links `Work`, `Experience`, `Home` [DRAFT — owner to confirm]
- Copy feedback: `Copied` [DRAFT — owner to confirm]

### 5.7 Data clean-up found while drafting
Typos in stored content: "Developemnt" (nokia-phones), "enteprise" (fa-harmony), "Photoshob" (skills), "hompage" link type (four projects), "SuburyOS" vs "SyburyOS", "Bachelors of Engineering". Encoding damage ("â€”") in the React Table UI body. Draft `test` career entry. `aalto-ms-idbm` has no end date. Remove the high-school entry and hot-linked skill icons.

---

## 6. Implementation checklist

### 6.1 Accessibility (WCAG 2.2 AA)
- [ ] `<html lang="en">` and a unique `<title>` on every response, including 404 and error boundaries.
- [ ] Skip link is the first tab stop on every page and moves focus to `main`.
- [ ] Landmarks: one `header`, one `main`, one `footer`; every `nav` has a unique `aria-label`.
- [ ] Exactly one `h1` per page; heading levels never skip; section labels in the margin are not headings.
- [ ] Header nav is `nav > ul > li > a` with `aria-current="page"`. No `menubar`/`menuitem` roles.
- [ ] Cards and archive rows contain one link; its accessible name equals its visible text. No `aria-label` on links that have visible text.
- [ ] No interactive content inside `summary`, links or buttons.
- [ ] All lists are `ul`/`ol` > `li`; definition data is `dl`.
- [ ] Focus is always visible: 2px ring, ≥3:1 against adjacent colours, never obscured by the sticky header (`scroll-padding-top: 5rem`) (2.4.7, 2.4.11).
- [ ] Targets ≥ 24×24px, primary controls 44×44px (2.5.8).
- [ ] Contrast: `scripts/contrast.js` passes; no colour outside the token set is used for text.
- [ ] Links inside text are underlined. Colour is never the only indicator of state (current nav item has an underline bar, selected option has a bar).
- [ ] Images: meaningful `alt` or `alt=""`; diagrams have text alternatives; no text baked into images.
- [ ] Icons are `aria-hidden`; icon-only buttons have names. Lucide has no brand icons: GitHub and LinkedIn are text links, not logos.
- [ ] Theme toggle, search dialog, copy buttons and disclosure are fully keyboard-operable; dialog traps and restores focus; `Esc` closes.
- [ ] Status messages ("Copied", search result counts, filter results) use `role="status"` and do not move focus (4.1.3).
- [ ] Only one keyboard shortcut (`⌘K`/`Ctrl+K`), which uses a modifier (2.1.4).
- [ ] Reflow: no horizontal scroll at 320px width or at 400% zoom, except inside code blocks and tables, which are focusable scroll regions (1.4.10).
- [ ] Text spacing overrides and 200% text zoom do not clip content (1.4.12, 1.4.4); no fixed heights on text containers.
- [ ] `prefers-reduced-motion` removes all motion; nothing auto-plays or auto-advances.
- [ ] Route changes announce the new page (focus to `main`/`h1`, title updated).
- [ ] Forced-colors mode: borders and focus rings remain visible (use real borders/outlines, not box-shadows, for them).
- [ ] CI: `@axe-core/playwright` on `/`, `/work`, one case study, one archive entry, `/experience`, `/writing`, one article, `/contact`, a 404 URL; at 390px and 1440px; light and dark; zero violations for tags `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa, best-practice`.
- [ ] Manual pass before release: keyboard-only walkthrough, VoiceOver + Safari and NVDA + Firefox on Home and a case study.

### 6.2 Performance (Lighthouse ≥ 95 in all four categories, mobile profile)
- [ ] Budgets on a mid-tier phone profile: LCP ≤ 2.0s, CLS ≤ 0.02, INP ≤ 200ms, TBT ≤ 150ms.
- [ ] The LCP element on Home is the `h1` text; no image, video or web-font-blocked render above the fold. `font-display: swap` with metric-matched fallbacks.
- [ ] Fonts: self-hosted WOFF2, subset, immutable cache; preload at most two files; total font weight ≤ 120 KB.
- [ ] CSS: single file from Tailwind v4, ≤ 25 KB gzipped; critical path has no third-party requests.
- [ ] JS: route-level code splitting; search dialog, MDX-only components and syntax highlighting are not in the home bundle; home route JS ≤ 90 KB gzipped (React included). Budget enforced in CI.
- [ ] No third-party scripts or assets: remove `polyfill.io`, devicon/jsDelivr and Twitter-hosted images. No analytics that blocks rendering.
- [ ] Images: AVIF/WebP with `srcset` and `sizes`, explicit dimensions, lazy below the fold, eager + `fetchpriority="high"` only for a case-study cover; served from the R2-backed origin without a redirect hop.
- [ ] Every page is server-rendered and readable with JavaScript disabled, including the Work filter, theme (from cookie or media query) and the table-of-contents disclosure.
- [ ] No layout shift from theme (set `data-theme` on the server from the cookie; `color-scheme` meta), fonts or images.
- [ ] HTML cached at the edge with `stale-while-revalidate`; hashed assets `immutable`.
- [ ] Prefetch on intent (`prefetch="intent"`) for nav and card links only.
- [ ] Lighthouse CI on `/`, `/work`, one case study and `/experience` with assertions ≥ 0.95 for performance, accessibility, best-practices and SEO.

### 6.3 SEO and sharing
- [ ] Unique title and meta description per page; canonical URLs; 301s for every renamed route in §1.2.
- [ ] JSON-LD: `Person` on Home (name, jobTitle, worksFor, sameAs), `CreativeWork`/`Article` on case studies and posts, `BreadcrumbList` on detail pages.
- [ ] Open Graph images generated per page in the new style (serif title on `bg`, mono eyebrow, accent rule).
- [ ] `sitemap.xml`, `robots.txt` and the RSS feed updated to the new paths.

### 6.4 Robustness
- [ ] Every loader tolerates missing optional data (`about.hero` null, `currentCompany` as object or id, missing cover, empty gallery, empty content).
- [ ] Drafts never render publicly (projects, career, posts).
- [ ] Error boundary renders inside the shell with the correct status code.

---

## 7. Open questions for the owner

1. **Title**: "Senior Software Engineer & Architect" (bio) or the stored Accenture title "Frontend Developer Associate Manager"? The spec assumes the former everywhere and shows the stored one in the timeline.
2. **Accenture-era work**: can Klarna (or any other client work since 2021) be published as a case study? Without it the newest evidence on the site is from 2021.
3. **Metrics and leadership facts** for each case study and for the Accenture entry: team sizes, results, decisions. All are placeholders today.
4. **Headline**: pick one of the three drafts, or rewrite. "Lead the teams" must be true as stated.
5. **Serif headings** (Source Serif 4) or Geist only?
6. **URL renames** (`/work`, `/experience`, `/writing`) with redirects, or keep the current paths and change labels only?
7. **Writing**: agree to keep it out of the primary nav until there are three recent posts?
8. **Contact**: is email-first with no form acceptable? Is there an availability statement to show?
9. **KALPIK Studio**: the role has no end date. Is it still active, and should it be shown as current next to Accenture?
10. **Second master's (IDBM, 2021–)**: completed, ongoing or dropped?
