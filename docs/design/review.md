# Review of the current guptasiddhant.com

Reviewed: `apps/remix` on `main`, the six audit screenshots in `/tmp/claude-0/audit/`, the content in `backup/backup.json`, issue #55 and its baseline audit. This is a candid design critique, written from the point of view of a hiring manager or CTO who gives the site 30 seconds.

## Verdict

The site reads as the personal site of a capable mid-level front-end developer with a design background, circa 2021. It does not read as a lead or an architect. The engineering under the hood (GraphQL endpoint, search, terminal résumé, theming) is more senior than anything the visitor can see, and the content has not kept up with the career: nothing on the site is newer than 2021, while the bio claims 10+ years, architecture and AI in production.

The redesign has two jobs, in this order: fix what the site **says**, then fix how it **looks**.

## Top problems, ranked by impact on a hiring manager

| # | Problem | Why it costs the 30-second read |
|---|---|---|
| 1 | **The positioning is wrong for the role.** The hero says "Building accessible products for the web" and "Senior Full-stack Developer … with a drive for creating beautiful web and mobile apps". Nothing says lead, architect, team, scale or outcome. | The visitor's first question is "is this person at the level I'm hiring for?" The page answers "senior IC". |
| 2 | **There is no evidence of leadership or impact.** Cards show a title and a blurred image. Of 14 projects, one has real body content (React Table UI, and that body is a README, not a case study). 10 have empty content. Career entries are one line ("Developing the UI and logic for different projects."). There are no numbers anywhere. | A lead is hired on decisions and results. The site gives neither. |
| 3 | **The best material is buried or missing.** FA Harmony ("Founded and developed framework…", "Conducted training…", "Maintained documentation…") is the strongest leadership story in the data and has no content. The Accenture role, five years long, has no projects (Klarna is a draft with placeholder headings). Testimonials are not on the home page. | The proof exists but the visitor never meets it. |
| 4 | **The home page gives equal weight to everything.** Featured projects, blog, career and education are four identical horizontal card sliders. Education (including high school) gets the same space as work. A 2017 design concept post is "Recent thoughts and ideas…". | No hierarchy means no message. The stale post and the high-school card actively date the site. |
| 5 | **No call to action.** Contact is a mail icon in the header. The résumé link is inside a paragraph on `/about`. LinkedIn and GitHub are unlabelled icons. | A recruiter who is convinced has nothing obvious to click. |
| 6 | **The copy undersells.** "Stuff I've been tinkering with", "Work, work, work…", "Student of the life..", "I have been busy over the years… some are unfinished." | Self-deprecating, hobbyist tone; also a grammar slip in a heading. A lead's voice is plain and confident. |
| 7 | **The cards carry no information.** Image-first cards whose images are blurred backdrops with a title on a gradient. With images missing (as in the audit) the whole site is grey rectangles. No role, year, client, stack or outcome on any card. | The visitor cannot choose what to read, so they read nothing. |
| 8 | **Accessibility defects on every page** (from the audit): `role="menubar"` misuse (critical), no skip link, card names that do not match visible text, links nested in `summary`, white-on-purple badges below AA, `li` outside lists, and an empty 404 with no `lang` or title. | For someone who claims "accessible" in the H1, these are disqualifying if the reviewer checks, and CTOs do check. |
| 9 | **Performance below the bar it claims.** Mobile Lighthouse 83 on home (FCP 3.4 s, LCP 3.6 s), a dead `polyfill.io` reference, images via a redirect chain to Firebase through Cloudinary. | "Performance as a feature" has to be true of the portfolio itself. |
| 10 | **Mobile is a narrow desktop.** Sliders show 1.3 cards with clipped text ("Nokia Ph…", "Senior Develop…"), the terminal block wraps mid-word, the hero paragraph has a dangling ")." on its own line, and navigation is behind a hamburger for three links. | Recruiters open links on phones. Clipped words look careless. |

## By dimension

### Positioning
- The H1 is a generic value statement that any front-end developer could use. The person's name is not in the hero; it only appears in the logo, reversed ("GUPTA SIDDHANT").
- The stored title is "Senior Full-stack Developer", the Accenture title is "Frontend Developer Associate Manager", and the production bio says "Senior Software Engineer & Architect". Three titles, none of them stated consistently. Pick one and use it everywhere (site, résumé PDF, terminal résumé, LinkedIn).
- "We are hiring!" in the hero advertises the employer's vacancies in the most valuable sentence on the site. It is generous, but it spends the visitor's attention on someone else's goal.
- `heroAdjectives` ("Responsibly", "Beautifully", "Accessibly") are adverbs about craft, not about leading.

### Information architecture
- Primary nav: About, Projects, Blog, three unlabelled social icons, search, theme. "About" hides the career timeline and the résumé, which are the two things recruiters look for by name.
- `/career` and `/education` items only exist as redirects into `/about`; `/career` itself is a 404.
- Projects mix a 2012 school project, 2016–2018 branding work and 2021 engineering in one grid with sort, filter and grid/list toggles. Three controls for 13 items is ceremony; the real need is curation.
- The blog has one post, from 2017, about a passport concept. It is in the primary nav and on the home page.

### Visual hierarchy
- Every section uses the same pattern: icon + uppercase label, a 36px heading, a "See all" link, a slider. The eye gets no signal about what matters.
- The hero is a large rounded grey panel with a left-aligned column that starts 340px in at 1440px. Sections below use a different left edge. There is no consistent grid.
- "Featured" corner badges are the loudest element on cards and say nothing a visitor cares about.
- On the project detail page, the cover is a huge blurred area with a small image, then a narrow column; the table of contents floats far left, detached from the text.

### Typography
- Nunito (rounded sans) is friendly but reads as consumer/edu, not engineering leadership. It is used for everything, at similar weights, so there is no typographic voice.
- Scale is flat: body, card titles and metadata sit within a few pixels of each other. Headings use `font-bold` across the board.
- Fira Code is loaded for one terminal snippet on the home page.
- Long-form measure on the detail page is fine, but list bullets, bold lead-ins and em-dashes are broken by an encoding problem ("â€”" appears throughout the React Table UI content). That must be fixed in the data.

### Colour
- Neutral-grey dark theme is the default; it is competent and anonymous. No colour is owned by the brand: links are sky blue on home and green inside cards on `/projects`, badges are purple and blue.
- Depth is built from three near-identical greys (`#000`, `#171717`, `#262626`), so panels blur together, especially when images fail.
- Badges fail AA (white on `purple-500` / `blue-500`). One body link is distinguished by colour alone.

### Imagery
- The design depends on cover images and has no fallback: missing images render alt text in the corner of an empty box.
- Covers are a mix of logos, brand mock-ups and screenshots at one aspect ratio with a heavy blur treatment, so even when present they do not explain the work.
- Skill "logos" are hot-linked from `cdn.jsdelivr.net` and `pbs.twimg.com` (a third-party dependency, a privacy leak, and a broken image waiting to happen).
- No architecture diagrams, no before/after, nothing that shows *thinking*.

### Copy tone
- Casual to the point of apologetic (see problem 6). Typos in live data: "Developemnt", "Photoshob", "enteprise", "hompage", "SuburyOS".
- Career bullets describe duties ("Developed ReactJS applications"), not decisions or results.
- Skills carry self-assessed levels ("advanced" on every item), which signals nothing, and soft skills are a list of nouns ("teamwork", "leadership").

### Card grids
- Fixed-height image cards in a horizontal scroller on home; a masonry-like grid with two "featured" double-width cards on `/projects`.
- Accessible name mismatch on every card (`aria-label` differs from visible text).
- Horizontal sliders hide content, have no visible controls, and are awkward with a keyboard or a trackpad. On mobile they clip words.
- Career and education use the same card as projects, which makes a job look like a gallery item.

### Mobile
- See problem 10. Also: header is logo "GS" + three icons, so the name never appears above the fold; tap targets in the detail-page table of contents are under 24px; the code block on home overflows.

### Accessibility
- Fully listed in the baseline audit on #55. The pattern behind the list is that ARIA was added on top of generic elements (`menubar`, `aria-label` on cards) instead of using native semantics. The redesign should remove ARIA, not add more: `nav > ul > li > a`, real headings, real lists, one stretched link per card.

## What is good and should be kept

- **`npx guptasiddhant`.** A terminal résumé is a memorable, on-brand proof of craft. Keep it, show it once in the hero and once near the résumé download.
- **The design background.** Two HCI/design master's degrees and years of product design are a differentiator for a front-end lead. Today it is presented as clutter (eight design projects in the grid). Reframed as one sentence and an archive, it becomes a strength.
- **Real recommendations**, with names and titles, two of them about reliability, estimation and communication, which are lead traits.
- **Search, theme toggle, RSS, sitemap, social images.** The plumbing is solid.
- **React Table UI.** A real open-source library with docs and a clear problem statement. It needs editing into a case study, not rewriting.

## Content gaps the design cannot fix

These need the owner. The spec leaves marked placeholders for each.

1. **Nothing after 2021.** The Accenture years need at least one case study (Klarna, if it can be published) and three real bullets.
2. **No metrics.** Each case study needs one or two numbers (performance, adoption, team size, delivery time).
3. **No leadership narrative.** Team sizes, mentoring, architecture decisions and stakeholder work are in the bio but not in any entry.
4. **Thin case-study bodies.** FA Harmony and Nokia Phones have no content at all.
5. **One stale blog post.** Either write two or three engineering posts or take Writing out of the primary nav.
