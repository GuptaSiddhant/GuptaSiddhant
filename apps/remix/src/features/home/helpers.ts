import type { SummaryItem } from "@gs/summary";

/**
 * Case studies shown on the home page, in order (spec 1.6). The ids that
 * exist and are published come first; remaining slots are filled with
 * featured, then newest, published projects.
 * TODO(owner): replace with a `caseStudy`/`order` field in the data (Phase 3).
 */
export const SELECTED_WORK_IDS: readonly string[] = [
  "fa-harmony",
  "nokia-phones",
  "react-table-ui",
];

export function selectFeaturedWork(
  items: SummaryItem[],
  limit = 3,
  preferredIds: readonly string[] = SELECTED_WORK_IDS,
): SummaryItem[] {
  const published = items.filter((item) => !item.draft);
  const byId = new Map(published.map((item) => [item.id, item]));

  const preferred = preferredIds
    .map((id) => byId.get(id))
    .filter((item): item is SummaryItem => Boolean(item));
  const rest = published.filter((item) => !preferredIds.includes(item.id));
  const featured = rest.filter((item) => item.featured);
  const others = rest.filter((item) => !item.featured);

  return [...preferred, ...featured, ...others].slice(0, limit);
}

const YEAR = /\b(?:19|20)\d{2}\b/g;

/**
 * "September 2021 - Present" -> "2021 — Present"; "January 2019 - December
 * 2020" -> "2019 — 2020"; one year -> "2021". Falls back to the year of `date`.
 */
export function formatYearRange(duration?: string, date?: string): string {
  const years = duration?.match(YEAR) ?? [];
  const [start = dateYear(date), end] = years;
  if (!start) return "";

  if (duration && /present/i.test(duration)) return `${start} — Present`;
  if (end && end !== start) return `${start} — ${end}`;

  return start;
}

function dateYear(date?: string): string | undefined {
  if (!date) return undefined;
  const year = new Date(date).getUTCFullYear();

  return Number.isNaN(year) ? undefined : String(year);
}

/** Splits "Accenture Nordics, Helsinki, Finland" into company and city. */
export function splitOrganisation(subtitle?: string): {
  company?: string;
  city?: string;
} {
  const [company, city] = (subtitle ?? "").split(",").map((t) => t.trim());

  return { company: company || undefined, city: city || undefined };
}

const STACK_LABELS: Record<string, string> = {
  react: "React",
  "react-native": "React Native",
  typescript: "TypeScript",
  javascript: "JavaScript",
  node: "Node.js",
  nodejs: "Node.js",
  graphql: "GraphQL",
  python: "Python",
  "c++": "C++",
};

/** The technologies among a project's tags, as display labels. */
export function toStackLabels(tags: string[] = []): string[] {
  return tags
    .map((tag) => STACK_LABELS[tag.toLowerCase()])
    .filter((label): label is string => Boolean(label));
}

/** Tech stack without the design tool (Figma lives in Skills). */
export function toHeroStack(techStack: string[] = []): string[] {
  return techStack
    .filter((tech) => tech.toLowerCase() !== "figma")
    .map((tech) => (/^node\.?js$/i.test(tech) ? "Node.js" : tech));
}

/**
 * A verbatim excerpt of a recommendation: the sentences at `indices`, joined
 * with "[…]" where sentences were left out. Never rewords.
 */
export function excerptSentences(
  content: string,
  indices: readonly number[],
): string {
  const sentences = content
    .replace(/\s+/g, " ")
    .trim()
    .match(/[^.!?]+[.!?]+/g);
  if (!sentences) return content;

  const picked = [...indices]
    .sort((a, b) => a - b)
    .filter((i) => i >= 0 && i < sentences.length);
  if (picked.length === 0) return content.trim();

  return picked
    .map((index, position) => {
      const text = sentences[index]!.trim();
      const gap = position > 0 && index !== picked[position - 1]! + 1;

      return gap ? `[…] ${text}` : text;
    })
    .join(" ");
}
