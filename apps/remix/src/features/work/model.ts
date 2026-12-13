/**
 * Pure mapping from stored projects to what the Work list and the case-study
 * template render (spec 2.2 and 2.3). Nothing here makes a value up: a field
 * that the data and `case-studies.ts` do not provide is left out.
 */

import { formatYearRange, splitOrganisation } from "@gs/home/helpers";
import type { SummaryItem } from "@gs/summary";
import type { LinkObject } from "@gs/types";
import type { TocItem } from "@gs/ui/TableOfContent/types";
import { generateHeadingId } from "@gs/utils/mdx";
import { getItemPath } from "@gs/utils/paths";

import {
  type CaseStudyConfig,
  type CaseStudyMetric,
  type CaseStudyStack,
  getCaseStudyConfig,
} from "./case-studies";
import { type WorkType, getWorkType } from "./filter";

export interface Fact {
  label: string;
  value: string;
}

export interface WorkEntryBase {
  id: string;
  title: string;
  /** Public path, `/work/:id`. */
  to: string;
  type: WorkType;
  /** "2018 — 2019" */
  years: string;
  summary?: string;
  /** Association name: employer, client, school. */
  organisation?: string;
}

export interface CaseEntry extends WorkEntryBase {
  cover?: string;
  /** Mono meta line of the card: organisation, years. */
  meta: string[];
  facts: Fact[];
}

export type ArchiveEntry = WorkEntryBase;

// Text helpers

/**
 * Some stored content has UTF-8 text that was decoded as Windows-1252
 * ("â€”" for an em dash). Repaired when rendering, since the data is not
 * rewritten here.
 */
export function repairEncoding<T extends string | undefined>(text: T): T {
  if (!text) return text;

  return text
    .replace(/â€”/g, "—")
    .replace(/â€“/g, "–")
    .replace(/â€™/g, "’")
    .replace(/â€˜/g, "‘")
    .replace(/â€œ/g, "“")
    .replace(/â€\u009d/g, "”") as T;
}

/** The first sentence of a description, whitespace collapsed. */
export function firstSentence(text?: string): string | undefined {
  const clean = repairEncoding(text)
    ?.replace(/\\n/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!clean) return undefined;

  return clean.match(/^.+?[.!?](?=\s+[A-Z0-9"“‘(]|$)/)?.[0] ?? clean;
}

/** "April 2021 - June 2021" -> "April 2021 – June 2021"; equal ends collapse. */
export function formatTimeline(duration?: string): string | undefined {
  if (!duration) return undefined;
  const [start, end] = duration.split(/\s+-\s+/);
  if (!end || end === start) return start || undefined;

  return `${start} – ${end}`;
}

// Associations

export interface Association {
  id: string;
  /** Employer, client or school. */
  name?: string;
  /** Job title; education has none. */
  role?: string;
}

export function toAssociation(item?: SummaryItem): Association | undefined {
  if (!item) return undefined;

  return {
    id: item.id,
    name: splitOrganisation(item.subtitle).company,
    role: item.model === "career" ? item.title : undefined,
  };
}

export function buildAssociations(
  items: readonly SummaryItem[],
): Map<string, Association> {
  const map = new Map<string, Association>();
  for (const item of items) {
    const association = toAssociation(item);
    if (association && !map.has(item.id)) map.set(item.id, association);
  }

  return map;
}

// Lists

function getOrganisation(
  config?: CaseStudyConfig,
  association?: Association,
): string | undefined {
  return config?.organisation ?? association?.name;
}

export function getProjectSummary(
  item: SummaryItem,
  config?: CaseStudyConfig,
): string | undefined {
  return config?.summary ?? repairEncoding(item.description) ?? undefined;
}

const TECHNOLOGIES: Record<string, string> = {
  react: "React",
  "react-native": "React Native",
  typescript: "TypeScript",
  javascript: "JavaScript",
  node: "Node.js",
  nodejs: "Node.js",
  graphql: "GraphQL",
  python: "Python",
  "c++": "C++",
  django: "Django",
  figma: "Figma",
  sketch: "Sketch",
};

/** Technologies among the tags, as display labels (tag order). */
export function toTechnologies(tags: readonly string[] = []): string[] {
  const labels = tags
    .map((tag) => TECHNOLOGIES[tag.toLowerCase()])
    .filter((label): label is string => Boolean(label));

  return [...new Set(labels)];
}

export function toCaseEntry(
  item: SummaryItem,
  config: CaseStudyConfig,
  association?: Association,
): CaseEntry {
  const organisation = getOrganisation(config, association);
  const years = formatYearRange(item.duration, item.date);
  const role = config.role ?? association?.role;
  const stack = toTechnologies(item.tags).filter(
    (tech) => tech !== "Figma" && tech !== "Sketch",
  );

  return {
    id: item.id,
    title: item.title,
    to: getItemPath("projects", item.id),
    type: getWorkType(item.tags),
    years,
    summary: getProjectSummary(item, config),
    organisation,
    cover: item.cover,
    meta: [organisation ?? "", years].filter(Boolean),
    facts: [
      { label: "Role", value: role ?? "" },
      { label: "Stack", value: stack.join(", ") },
    ].filter(({ value }) => Boolean(value)),
  };
}

export function toArchiveEntry(
  item: SummaryItem,
  association?: Association,
): ArchiveEntry {
  return {
    id: item.id,
    title: item.title,
    to: getItemPath("projects", item.id),
    type: getWorkType(item.tags),
    years: formatYearRange(item.duration, item.date),
    summary: firstSentence(item.description),
    organisation: association?.name,
  };
}

/**
 * Case studies first, in the configured order, then everything else, newest
 * first. Drafts are the caller's business: pass only what may be shown.
 */
export function partitionWork(items: readonly SummaryItem[]): {
  cases: SummaryItem[];
  archive: SummaryItem[];
} {
  const cases = items
    .filter((item) => getCaseStudyConfig(item.id))
    .sort(
      (a, b) =>
        (getCaseStudyConfig(a.id)?.order ?? 0) -
        (getCaseStudyConfig(b.id)?.order ?? 0),
    );
  const archive = items.filter((item) => !getCaseStudyConfig(item.id));

  return { cases, archive };
}

// Case-study page

const LINK_LABELS: Record<string, string> = {
  homepage: "Website",
  hompage: "Website", // misspelt in stored data
  github: "GitHub",
  npm: "npm",
  demo: "Live demo",
  prototype: "Prototype",
  design: "Design",
  blog: "Article",
  twitter: "Twitter",
  linkedin: "LinkedIn",
};

export interface ProjectLink {
  label: string;
  url: string;
}

/**
 * Links as text labels. A stored title wins, then the label configured for
 * the URL, then the type; links without any of these use their host name.
 * Paths below `/projects/` are files, now served from the root.
 */
export function toProjectLinks(
  links: readonly LinkObject[] = [],
  config?: CaseStudyConfig,
): ProjectLink[] {
  return links
    .filter((link) => Boolean(link?.url))
    .map((link) => {
      const url = link.url.replace(/^\/projects\//, "/");
      const label =
        link.title ||
        config?.linkLabels?.[link.url] ||
        LINK_LABELS[link.type ?? ""] ||
        hostOf(url) ||
        "Link";

      return { label, url };
    });
}

function hostOf(url: string): string | undefined {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return undefined;
  }
}

const LANGUAGES = new Set(["TypeScript", "JavaScript", "Python", "C++"]);
const DESIGN_TOOLS = new Set(["Figma", "Sketch"]);
const RUNTIMES = new Set(["React", "React Native", "Node.js", "Django"]);

/**
 * Stack rows: what the tags state, overridden row by row by the configured
 * values. Rows without a value are left out.
 */
export function toStackRows(
  tags: readonly string[] = [],
  config?: CaseStudyStack,
): Fact[] {
  const technologies = toTechnologies(tags);
  const derived: CaseStudyStack = {
    language: technologies.filter((t) => LANGUAGES.has(t)).join(", "),
    runtime: technologies.filter((t) => RUNTIMES.has(t)).join(", "),
    builtOn: technologies
      .filter(
        (t) => !LANGUAGES.has(t) && !RUNTIMES.has(t) && !DESIGN_TOOLS.has(t),
      )
      .join(", "),
    design: technologies.filter((t) => DESIGN_TOOLS.has(t)).join(", "),
  };
  const merged = { ...derived, ...definedOnly(config) };

  return (
    [
      ["Language", merged.language],
      ["Runtime", merged.runtime],
      ["Built on", merged.builtOn],
      ["Infrastructure", merged.infra],
      ["Design", merged.design],
    ] as const
  )
    .filter(([, value]) => Boolean(value))
    .map(([label, value]) => ({ label, value: value as string }));
}

function definedOnly<T extends object>(object?: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(object ?? {}).filter(([, value]) => Boolean(value)),
  ) as Partial<T>;
}

/** Metrics with a value and a label; at most three (spec 2.3). */
export function toMetrics(metrics: readonly CaseStudyMetric[] = []) {
  return metrics.filter(({ value, label }) => value && label).slice(0, 3);
}

// MDX

const FENCE = /^(```|~~~)[\s\S]*?^\1[^\n]*$/gm;

function stripCodeFences(mdx: string): string {
  return mdx.replace(FENCE, "");
}

/** Number of fenced code blocks in `mdx`. */
export function countCodeBlocks(mdx?: string): number {
  return mdx?.match(FENCE)?.length ?? 0;
}

/**
 * Table of contents of the body: the `##` sections (a `#` is rendered as
 * `##`). Code blocks are skipped, since their `#` lines are comments.
 */
export function extractCaseStudyToc(mdx?: string): TocItem[] {
  if (!mdx) return [];
  const items: TocItem[] = [];

  for (const [, hashes, raw] of stripCodeFences(mdx).matchAll(
    /^(#{1,2})[ \t]+(.+?)[ \t#]*$/gm,
  )) {
    const text = raw
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/[*_`]/g, "")
      .trim();
    const id = generateHeadingId(text);
    if (text && id) {
      items.push({ id, text, level: Math.max(hashes.length, 2), children: [] });
    }
  }

  return items;
}

/**
 * Splits the body after the heading that has `id`, so that the metrics can
 * sit directly below it. `undefined` when there is no such heading.
 */
export function splitMdxAfterHeading(
  mdx: string,
  id: string,
): { before: string; after: string } | undefined {
  const masked = mdx.replace(FENCE, (block) => " ".repeat(block.length));
  for (const match of masked.matchAll(/^#{1,3}[ \t]+(.+?)[ \t#]*$/gm)) {
    if (generateHeadingId(match[1].replace(/[*_`]/g, "")) === id) {
      const end = (match.index ?? 0) + match[0].length;

      return { before: mdx.slice(0, end), after: mdx.slice(end) };
    }
  }

  return undefined;
}

// Page

export interface GalleryEntry {
  url: string;
  alt: string;
  width?: number;
  height?: number;
}

export interface NextCase {
  id: string;
  title: string;
  to: string;
  summary?: string;
}

export interface CaseStudyView {
  variant: "case-study" | "project";
  id: string;
  title: string;
  /** Mono eyebrow parts: "Case study", organisation, year. */
  eyebrow: string[];
  lede?: string;
  facts: Fact[];
  links: ProjectLink[];
  metrics: CaseStudyMetric[];
  stack: Fact[];
  /** Images after the cover. */
  gallery: GalleryEntry[];
  /** Known sizes of the images, by URL, for the images inside the body. */
  imageSizes: Record<string, { width: number; height: number }>;
}

export interface ProjectInput {
  summary: SummaryItem;
  links?: LinkObject[];
  gallery?: Array<{
    url: string;
    alt?: string;
    metadata?: { width?: number; height?: number };
  }>;
}

export function buildCaseStudyView({
  summary: item,
  links,
  gallery = [],
  association,
}: ProjectInput & { association?: Association }): CaseStudyView {
  const config = getCaseStudyConfig(item.id);
  const variant = config ? "case-study" : "project";
  const organisation = getOrganisation(config, association);
  const year = formatYearRange(item.duration, item.date);
  const role = config?.role ?? association?.role;

  const imageSizes: CaseStudyView["imageSizes"] = {};
  for (const { url, metadata } of gallery) {
    if (metadata?.width && metadata?.height) {
      imageSizes[url] = { width: metadata.width, height: metadata.height };
    }
  }

  return {
    variant,
    id: item.id,
    title: item.title,
    eyebrow: [
      variant === "case-study" ? "Case study" : "Project",
      organisation ?? "",
      year,
    ].filter(Boolean),
    lede: getProjectSummary(item, config),
    facts: [
      { label: "Role", value: role ?? "" },
      { label: "Timeline", value: formatTimeline(item.duration) ?? "" },
      { label: "Context", value: association?.name ?? "" },
      { label: "Team", value: config?.team ?? "" },
    ].filter(({ value }) => Boolean(value)),
    links: toProjectLinks(links ?? item.links, config),
    metrics: toMetrics(config?.metrics),
    stack:
      variant === "case-study" ? toStackRows(item.tags, config?.stack) : [],
    gallery: gallery.slice(1).map(({ url, alt, metadata }) => ({
      url,
      alt: alt ?? "",
      width: metadata?.width || undefined,
      height: metadata?.height || undefined,
    })),
    imageSizes,
  };
}

/** The case study after `id`, wrapping around; none when it is the only one. */
export function getNextCase<T extends { id: string }>(
  cases: readonly T[],
  id: string,
): T | undefined {
  const index = cases.findIndex((item) => item.id === id);
  if (index < 0 || cases.length < 2) return undefined;

  return cases[(index + 1) % cases.length];
}

export function toNextCase(item: SummaryItem): NextCase {
  const config = getCaseStudyConfig(item.id);

  return {
    id: item.id,
    title: item.title,
    to: getItemPath("projects", item.id),
    summary: firstSentence(getProjectSummary(item, config)),
  };
}
