import type { SummaryItem } from "@gs/summary";
import type { LinkObject } from "@gs/types";

const WORDS_PER_MINUTE = 220;

/**
 * Whole minutes to read an article, at least one. Code blocks and URLs of
 * links and images do not count as prose.
 */
export function estimateReadingMinutes(mdx?: string): number {
  if (!mdx) return 1;

  const prose = mdx
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`~|-]+/g, " ");
  const words = prose.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word));

  return Math.max(1, Math.ceil(words.length / WORDS_PER_MINUTE));
}

export function formatReadingTime(minutes: number): string {
  return `${minutes} min read`;
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function parseDate(date?: string | number): Date | undefined {
  if (date === undefined || date === "") return undefined;
  const parsed = new Date(date);

  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

/** "2017-05-18T00:00:00Z" -> "18 May" (UTC, so the day never shifts). */
export function formatDayMonth(date?: string): string {
  const parsed = parseDate(date);

  return parsed ? `${parsed.getUTCDate()} ${MONTHS[parsed.getUTCMonth()]}` : "";
}

/** "2017-05-18T00:00:00Z" -> "18 May 2017". */
export function formatFullDate(date?: string): string {
  const parsed = parseDate(date);

  return parsed
    ? `${parsed.getUTCDate()} ${MONTHS[parsed.getUTCMonth()]} ${parsed.getUTCFullYear()}`
    : "";
}

export function getYear(date?: string): string | undefined {
  const parsed = parseDate(date);

  return parsed ? String(parsed.getUTCFullYear()) : undefined;
}

export interface PostRow {
  id: string;
  title: string;
  description?: string;
  /** "18 May" */
  day: string;
  /** ISO date for `<time datetime>`. */
  iso?: string;
  readingTime?: string;
  draft?: boolean;
}

export interface PostYear {
  year: string;
  posts: PostRow[];
}

/** Groups posts (already newest first) by year, keeping the order. */
export function groupPostsByYear(
  items: SummaryItem[],
  readingMinutes: Record<string, number> = {},
): PostYear[] {
  const groups: PostYear[] = [];

  for (const item of [...items].sort(newestFirst)) {
    const year = getYear(item.date) ?? "Undated";
    const row: PostRow = {
      id: item.id,
      title: item.title,
      description: item.subtitle || item.description,
      day: formatDayMonth(item.date),
      iso: parseDate(item.date)?.toISOString().slice(0, 10),
      readingTime:
        item.id in readingMinutes
          ? formatReadingTime(readingMinutes[item.id]!)
          : undefined,
      draft: item.draft,
    };

    const group = groups.find((entry) => entry.year === year);
    if (group) group.posts.push(row);
    else groups.push({ year, posts: [row] });
  }

  return groups;
}

function newestFirst(a: SummaryItem, b: SummaryItem): number {
  return (
    (parseDate(b.date)?.getTime() ?? 0) - (parseDate(a.date)?.getTime() ?? 0)
  );
}

export interface AdjacentPosts {
  /** The next newer post. */
  newer?: { id: string; title: string };
  /** The next older post. */
  older?: { id: string; title: string };
}

export function getAdjacentPosts(
  items: SummaryItem[],
  id: string,
): AdjacentPosts {
  const sorted = [...items].filter((item) => !item.draft).sort(newestFirst);
  const index = sorted.findIndex((item) => item.id === id);
  if (index < 0) return {};

  const pick = (item?: SummaryItem) =>
    item ? { id: item.id, title: item.title } : undefined;

  return { newer: pick(sorted[index - 1]), older: pick(sorted[index + 1]) };
}

const PUBLICATIONS: Record<string, string> = {
  "medium.com": "Medium",
  "dev.to": "DEV",
  "css-tricks.com": "CSS-Tricks",
  "smashingmagazine.com": "Smashing Magazine",
  "hashnode.dev": "Hashnode",
};

export interface OriginalPublication {
  name: string;
  url: string;
}

/**
 * Where the post was first published, when it was elsewhere: the first
 * `blog` link that is not on this site.
 */
export function getOriginalPublication(
  links: LinkObject[] = [],
  siteHost = "guptasiddhant.com",
): OriginalPublication | undefined {
  for (const link of links) {
    if (link.type !== "blog") continue;
    try {
      const host = new URL(link.url).hostname.replace(/^www\./, "");
      if (host === siteHost || host.endsWith(`.${siteHost}`)) continue;
      const known = Object.entries(PUBLICATIONS).find(
        ([domain]) => host === domain || host.endsWith(`.${domain}`),
      );

      return { name: known?.[1] ?? host, url: link.url };
    } catch {
      continue;
    }
  }

  return undefined;
}

/** Posts whose article has at least this many `##` sections get a TOC. */
export const ARTICLE_TOC_MIN_SECTIONS = 3;
