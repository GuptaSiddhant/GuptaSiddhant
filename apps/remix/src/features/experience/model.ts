import type { SummaryItem } from "@gs/summary";
import { isCaseStudy } from "@gs/work/case-studies";
import type { Skills } from "@gs/models/about-skills.model";
import type { TestimonyProps } from "@gs/models/testimonies.server";
import {
  excerptSentences,
  formatYearRange,
  splitOrganisation,
} from "@gs/home/helpers";

import {
  CAREER_OVERRIDES,
  EARLIER_BEFORE_YEAR,
  HIDDEN_CAREER_IDS,
  HIDDEN_EDUCATION_IDS,
  HIDDEN_SKILLS,
  MAX_RECOMMENDATIONS,
  RECOMMENDATIONS,
  type RecommendationConfig,
  SKILL_GROUPS,
  SKILL_LABELS,
  type SkillGroupConfig,
} from "./config";

export interface ExperienceRole {
  id: string;
  title: string;
  org: string;
  /** "Sep 2021 — Present" */
  when: string;
  /** ISO `YYYY-MM` of the start, for `<time datetime>`. */
  start?: string;
  /** ISO `YYYY-MM` of the end, when there is one. */
  end?: string;
  current: boolean;
  bullets: string[];
  placeholders: string[];
  /** Published case studies of the role. */
  caseStudies: { title: string; to: string }[];
}

export interface EarlierRole {
  id: string;
  years: string;
  title: string;
  org: string;
}

export interface EducationRow {
  id: string;
  years: string;
  title: string;
  school: string;
  thesis?: string;
}

export interface SkillRow {
  label: string;
  items: string;
}

export interface Recommendation {
  id: string;
  text: string;
  name: string;
  role?: string;
  year?: string;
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

interface MonthYear {
  label: string;
  iso: string;
}

/** "September 2021" -> { label: "Sep 2021", iso: "2021-09" }. */
export function parseMonthYear(text?: string): MonthYear | undefined {
  const match = /^\s*([A-Za-z]{3,})\.?\s+((?:19|20)\d{2})\s*$/.exec(text ?? "");
  if (!match) return undefined;

  const index = MONTHS.findIndex(
    (month) => month.toLowerCase() === match[1]!.slice(0, 3).toLowerCase(),
  );
  if (index < 0) return undefined;

  return {
    label: `${MONTHS[index]} ${match[2]}`,
    iso: `${match[2]}-${String(index + 1).padStart(2, "0")}`,
  };
}

/**
 * "September 2021 - Present" -> when "Sep 2021 — Present", start "2021-09".
 * Falls back to the years of `date` when the duration cannot be parsed.
 */
export function formatRoleDates(
  duration?: string,
  date?: string,
): Pick<ExperienceRole, "when" | "start" | "end" | "current"> {
  const [from, to] = (duration ?? "").split(/\s+[-–—]\s+/);
  const start = parseMonthYear(from);
  const current = /present/i.test(to ?? "");
  const end = current ? undefined : parseMonthYear(to);

  if (!start) {
    return {
      when: formatYearRange(duration, date),
      current,
    };
  }

  const endLabel = current ? "Present" : end?.label;

  return {
    when:
      endLabel && endLabel !== start.label
        ? `${start.label} — ${endLabel}`
        : start.label,
    start: start.iso,
    end: end?.iso,
    current,
  };
}

/**
 * Bullets of a stored description: lines starting with "-", "•" or "*", or
 * sentences glued together as "…text.- next". A plain sentence is one bullet.
 */
export function splitBullets(description?: string, max = 4): string[] {
  if (!description) return [];

  return description
    .replace(/\r/g, "")
    .split(/\n+|(?<=[.!?])\s*-\s+(?=[A-Z])/)
    .map((line) => line.replace(/^\s*[-•*]\s+/, "").trim())
    .filter(Boolean)
    .slice(0, max);
}

export function startYear(item: SummaryItem): number | undefined {
  if (!item.date) return undefined;
  const year = new Date(item.date).getUTCFullYear();

  return Number.isNaN(year) ? undefined : year;
}

export function isEarlier(item: SummaryItem): boolean {
  const year = startYear(item);

  return year !== undefined && year < EARLIER_BEFORE_YEAR;
}

/** Roles on the page: published only, never hidden, newest first. */
export function selectCareer(items: SummaryItem[]): SummaryItem[] {
  return items.filter(
    (item) => !item.draft && !HIDDEN_CAREER_IDS.includes(item.id),
  );
}

export function toExperienceRole(
  item: SummaryItem,
  caseStudies: ExperienceRole["caseStudies"] = [],
  overrides = CAREER_OVERRIDES,
): ExperienceRole {
  const override = Object.hasOwn(overrides, item.id)
    ? overrides[item.id]
    : undefined;
  const { company, city } = splitOrganisation(item.subtitle);
  const dates = formatRoleDates(item.duration, item.date);

  return {
    id: item.id,
    title: override?.title ?? item.title,
    org: [company, city].filter(Boolean).join(" · "),
    ...dates,
    bullets: override?.bullets ?? splitBullets(item.description),
    placeholders: override?.placeholders ?? [],
    caseStudies,
  };
}

/**
 * Placeholder prompts are for signed-in editors only: for anyone else they are
 * removed from the data, so they never reach the client payload.
 */
export function withVisiblePlaceholders(
  roles: ExperienceRole[],
  isAuthenticated: boolean,
): ExperienceRole[] {
  return isAuthenticated
    ? roles
    : roles.map((role) => ({ ...role, placeholders: [] }));
}

export function toEarlierRole(item: SummaryItem): EarlierRole {
  const { company, city } = splitOrganisation(item.subtitle);

  return {
    id: item.id,
    years: formatYearRange(item.duration, item.date),
    title: item.title,
    org: [company, city].filter(Boolean).join(" · "),
  };
}

/** Published case studies by the id of the role they belong to. */
export function groupCaseStudies(
  projects: SummaryItem[],
  isCase: (id: string) => boolean = isCaseStudy,
): Map<string, { title: string; to: string }[]> {
  const map = new Map<string, { title: string; to: string }[]>();
  for (const project of projects) {
    if (project.draft || !project.association || !isCase(project.id)) continue;

    const list = map.get(project.association) ?? [];
    list.push({ title: project.title, to: `/work/${project.id}` });
    map.set(project.association, list);
  }

  return map;
}

// Education

const DEGREES: Array<[RegExp, string]> = [
  [/^Master of Science\b/i, "M.Sc."],
  [/^Bachelors? of Engineering \(Honou?rs\)/i, "B.E. (Hons)"],
  [/^Bachelors? of Engineering\b/i, "B.E."],
];

/** "Master of Science - HCI" -> "M.Sc. HCI". */
export function abbreviateDegree(title: string): string {
  for (const [pattern, short] of DEGREES) {
    if (pattern.test(title)) {
      return title.replace(pattern, short).replace(/\s+-\s+/, " ");
    }
  }

  return title;
}

function thesisOf(item: SummaryItem): string | undefined {
  return item.links?.find((link) => /thesis/i.test(link.title ?? ""))?.url;
}

/**
 * Education rows, newest first. Dual degrees (same degree and field at two
 * schools) are one row naming both schools.
 */
export function toEducationRows(items: SummaryItem[]): EducationRow[] {
  const rows = new Map<string, EducationRow>();

  for (const item of items) {
    if (item.draft || HIDDEN_EDUCATION_IDS.includes(item.id)) continue;

    const { company: school } = splitOrganisation(item.subtitle);
    const key = `${item.title}|${startYear(item)}`;
    const existing = rows.get(key);

    if (existing) {
      if (school && !existing.school.includes(school)) {
        existing.school = `${existing.school} & ${school}`;
      }
      existing.thesis ??= thesisOf(item);
      continue;
    }

    rows.set(key, {
      id: item.id,
      years: formatYearRange(item.duration, item.date),
      title: abbreviateDegree(item.title),
      school: school ?? "",
      thesis: thesisOf(item),
    });
  }

  return [...rows.values()];
}

// Skills

function skillLabel(title: string): string {
  const key = title.trim().toLowerCase();

  return Object.hasOwn(SKILL_LABELS, key) ? SKILL_LABELS[key]! : title.trim();
}

function skillTitles(skills: Skills, group: SkillGroupConfig): string[] {
  if (group.items) return group.items;

  return group.from
    .flatMap((key) => skills[key] ?? [])
    .map((skill) => skill.title)
    .filter((title) => !HIDDEN_SKILLS.includes(title))
    .map(skillLabel);
}

/** "English and Hindi (advanced) · Finnish and French (basic)". */
export function formatLanguages(
  languages: Skills["language"] = [],
): string | undefined {
  const byLevel = new Map<string, string[]>();
  for (const { title, level } of languages) {
    const key = level ?? "";
    byLevel.set(key, [...(byLevel.get(key) ?? []), title]);
  }

  const parts = [...byLevel.entries()].map(([level, titles]) => {
    const names = titles.join(" and ");
    return level ? `${names} (${level})` : names;
  });

  return parts.length > 0 ? parts.join(" · ") : undefined;
}

export function toSkillRows(
  skills?: Skills,
  groups = SKILL_GROUPS,
): SkillRow[] {
  if (!skills) return [];

  const rows: SkillRow[] = groups
    .map((group) => ({
      label: group.label,
      items: skillTitles(skills, group).join(" · "),
    }))
    .filter((row) => row.items);

  const languages = formatLanguages(skills.language);
  if (languages) rows.push({ label: "Languages", items: languages });

  return rows;
}

// Recommendations

export function toRecommendations(
  testimonies: TestimonyProps[],
  config: RecommendationConfig[] = RECOMMENDATIONS,
  max = MAX_RECOMMENDATIONS,
): Recommendation[] {
  const byId = new Map(testimonies.map((item) => [item.id, item]));

  const picked: Array<{ item: TestimonyProps; sentences?: number[] }> = [];
  for (const { id, sentences } of config) {
    const item = byId.get(id);
    if (item) picked.push({ item, sentences });
  }

  // Nothing configured is published: use the shortest recent ones whole.
  const chosen: typeof picked =
    picked.length > 0
      ? picked
      : testimonies
          .filter((item) => item.content.length <= 320)
          .map((item) => ({ item }));

  return chosen.slice(0, max).map(({ item, sentences }) => ({
    id: item.id,
    text: sentences
      ? excerptSentences(item.content, sentences)
      : item.content.replace(/\s+/g, " ").trim(),
    name: item.title,
    role: item.subtitle,
    year: item.date ? String(new Date(item.date).getUTCFullYear()) : undefined,
  }));
}
