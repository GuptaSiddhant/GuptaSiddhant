/**
 * Seeds a local SQLite (libSQL `file:`) database with fixture content so the
 * production server can render every public page without Firestore, Turso or
 * any secret. Used by CI and by `pnpm --filter gs-remix ci:a11y` / `ci:lhci`.
 *
 *   DB_FILE=.ci/e2e.db node e2e/seed.mjs
 *
 * The fixtures only cover what the e2e and Lighthouse runs visit:
 * /work/fa-harmony, /work/arcadia, /writing/passport-concept. Refuses to run
 * against anything but a local file.
 */
import { mkdirSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";

import { createNodeDb, migrateDb } from "gs-db/node";
import { schema } from "gs-db";

const file = resolve(process.env.DB_FILE ?? ".ci/e2e.db");
mkdirSync(dirname(file), { recursive: true });
for (const suffix of ["", "-journal", "-wal", "-shm"]) {
  rmSync(file + suffix, { force: true });
}

const db = createNodeDb({ url: `file:${file}` });
await migrateDb(db);

const day = (iso) => new Date(`${iso}T00:00:00Z`);

await db.insert(schema.aboutInfo).values({
  id: "info",
  name: "Siddhant Gupta",
  shortName: "Siddhant",
  title: "Designer and front-end engineer",
  currentCompany: {
    name: "Example Studio",
    link: "https://example.com",
  },
  techStack: ["TypeScript", "React", "Node.js", "SQLite"],
  heroAdjectives: ["curious", "careful"],
  hero: {
    title: "I design and build calm, accessible interfaces.",
    adjectives: ["curious", "careful"],
  },
  terminalResume: {
    code: "npx guptasiddhant",
    copyText: "npx guptasiddhant",
  },
  link: {
    github: "https://github.com/GuptaSiddhant",
    linkedin: "https://www.linkedin.com/in/guptasiddhant",
  },
  bio: "Fixture bio used for automated accessibility and Lighthouse runs.",
});

await db.insert(schema.aboutSkills).values({
  id: "skills",
  frontend: [
    { title: "React", level: "advanced" },
    { title: "CSS", level: "advanced" },
  ],
  backend: [{ title: "Node.js", level: "intermediate" }],
  design: [{ title: "Figma", level: "advanced" }],
  language: [{ title: "TypeScript", level: "advanced" }],
  tooling: [{ title: "Vite", level: "intermediate" }],
  soft: [{ title: "Communication", level: "advanced" }],
});

const caseContent = (name) => `
## Overview

${name} is a fixture case study used to exercise the page template. It has
enough structure to render headings, lists, links and code.

## What I did

- Defined the design language and component tokens.
- Built an accessible component library on React Aria.
- Measured and fixed contrast, focus and target-size issues.

## Result

Shipped on time, with no open accessibility findings. Read more on the
[project site](https://example.com/${name.toLowerCase()}).

\`\`\`ts
export const answer: number = 42;
\`\`\`
`;

await db.insert(schema.projects).values([
  {
    id: "fa-harmony",
    title: "FA Harmony",
    subtitle: "A design system for a music app",
    description: "A design system and component library for a music app.",
    content: caseContent("FA Harmony"),
    association: "Example Studio",
    tags: ["design-system", "react", "accessibility"],
    links: [{ url: "https://example.com/fa-harmony", type: "homepage" }],
    featured: true,
    dateStart: day("2023-01-01"),
    dateEnd: day("2023-09-01"),
  },
  {
    id: "arcadia",
    title: "Arcadia",
    subtitle: "A dashboard for game studios",
    description: "A analytics dashboard for small game studios.",
    content: caseContent("Arcadia"),
    association: "Example Studio",
    tags: ["dashboard", "typescript"],
    links: [{ url: "https://example.com/arcadia", type: "demo" }],
    featured: true,
    dateStart: day("2022-02-01"),
    dateEnd: day("2022-11-01"),
  },
]);

const postContent = `
## Why a passport concept

This is a fixture post. It has several headings so the "On this page"
disclosure has something to list.

## The idea

A passport is a small, well designed object. Paragraphs of text, a
[link](https://example.com) and some \`inline code\`.

### Details

1. First point.
2. Second point.

## Closing thoughts

Thanks for reading.
`;

await db.insert(schema.blog).values([
  {
    id: "passport-concept",
    title: "Passport concept",
    subtitle: "Redesigning a small, well worn object",
    description: "Thoughts on redesigning a passport.",
    content: postContent,
    tags: ["design", "concept"],
    date: day("2023-05-10"),
  },
  {
    id: "second-post",
    title: "Notes on focus rings",
    description: "Why every tab stop needs a visible indicator.",
    content: postContent,
    tags: ["accessibility"],
    date: day("2022-08-01"),
  },
]);

await db.insert(schema.career).values([
  {
    id: "example-studio",
    position: "Senior front-end engineer",
    company: "Example Studio",
    type: "full-time",
    roleType: "full-time",
    location: "Berlin, Germany",
    description: "Leading the design system and the web platform.",
    content: "- Built a design system.\n- Mentored engineers.",
    tags: ["react", "typescript"],
    startDate: day("2021-03-01"),
  },
  {
    id: "previous-co",
    position: "Front-end engineer",
    company: "Previous Co",
    type: "full-time",
    roleType: "full-time",
    location: "Remote",
    description: "Built customer-facing web apps.",
    tags: ["javascript"],
    startDate: day("2018-06-01"),
    endDate: day("2021-02-01"),
  },
]);

await db.insert(schema.education).values({
  id: "example-university",
  degree: "Master of Science",
  field: "Human-computer interaction",
  school: "Example University",
  location: "Stockholm, Sweden",
  description: "Studied interaction design and accessibility.",
  startDate: day("2015-09-01"),
  endDate: day("2017-06-01"),
});

await db.insert(schema.testimonies).values({
  id: "kind-words",
  title: "A Colleague",
  subtitle: "Engineering manager",
  content: "Careful, curious and a joy to work with.",
  association: "Example Studio",
  date: day("2023-01-01"),
});

console.log(`Seeded ${file}`);
process.exit(0);
