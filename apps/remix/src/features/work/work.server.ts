import { getCareerSummaryItems } from "@gs/models/career.server";
import { getEducationSummaryItems } from "@gs/models/education.server";
import {
  getProject,
  getProjectsSummaryItems,
} from "@gs/models/projects.server";
import type { SummaryItem } from "@gs/summary";
import { transformContentToMdx } from "@gs/utils/mdx";

import { getCaseStudyConfig } from "./case-studies";
import {
  type WorkType,
  type WorkTypeCounts,
  countWorkTypes,
  filterByWorkType,
} from "./filter";
import {
  type ArchiveEntry,
  type Association,
  type CaseEntry,
  type CaseStudyView,
  type NextCase,
  buildAssociations,
  buildCaseStudyView,
  extractCaseStudyToc,
  getNextCase,
  partitionWork,
  repairEncoding,
  splitMdxAfterHeading,
  toArchiveEntry,
  toCaseEntry,
  toNextCase,
} from "./model";
import type { TocItem } from "@gs/ui/TableOfContent/types";

async function getAssociations(): Promise<Map<string, Association>> {
  const [career, education] = await Promise.all([
    getCareerSummaryItems(true).catch(() => [] as SummaryItem[]),
    getEducationSummaryItems(true).catch(() => [] as SummaryItem[]),
  ]);

  return buildAssociations([...career, ...education]);
}

export interface WorkListData {
  type?: WorkType;
  counts: WorkTypeCounts;
  /** Case studies in the configured order, filtered. */
  cases: Array<CaseEntry & { index: number }>;
  archive: ArchiveEntry[];
  /** Case studies and archive items before filtering. */
  caseCount: number;
  archiveCount: number;
}

/**
 * Data of `/work`. `includeDrafts` is for signed-in editors only; whether
 * a project is a case study comes from `case-studies.ts`, not from a flag a
 * draft might carry.
 */
export async function getWorkList(
  includeDrafts: boolean,
  type?: WorkType,
): Promise<WorkListData> {
  const [items, associations] = await Promise.all([
    getProjectsSummaryItems(includeDrafts),
    getAssociations(),
  ]);
  const { cases, archive } = partitionWork(items);
  const associationOf = (item: SummaryItem) =>
    associations.get(item.association ?? "");

  // Index in the full list, so a case keeps its number when filtered.
  const caseEntries = cases.map((item, position) => ({
    ...toCaseEntry(item, getCaseStudyConfig(item.id)!, associationOf(item)),
    index: position + 1,
  }));
  const archiveEntries = archive.map((item) =>
    toArchiveEntry(item, associationOf(item)),
  );

  return {
    type,
    counts: countWorkTypes([...cases, ...archive]),
    cases: filterByWorkType(caseEntries, type),
    archive: filterByWorkType(archiveEntries, type),
    caseCount: cases.length,
    archiveCount: archive.length,
  };
}

export interface CaseStudyPageData {
  /** The fields the page metadata needs; the body is sent as `mdx`. */
  meta: SummaryItem;
  cover?: { url: string; alt: string; width?: number; height?: number };
  view: CaseStudyView;
  /** Body, up to and including the Outcome heading when metrics follow it. */
  mdx?: string;
  /** Rest of the body when it is split around the metrics. */
  mdxAfterMetrics?: string;
  toc: TocItem[];
  next?: NextCase;
  /** The metrics render below the "Outcome" heading of the body. */
  metricsInBody: boolean;
}

/**
 * Data of `/work/:id`. Throws when the project does not exist (the route's
 * error boundary renders the 404).
 */
export async function getCaseStudyPage(
  id: string,
  includeDrafts: boolean,
): Promise<CaseStudyPageData> {
  const [project, items, associations] = await Promise.all([
    getProject(id),
    getProjectsSummaryItems(includeDrafts).catch(() => [] as SummaryItem[]),
    getAssociations(),
  ]);

  const summary =
    items.find((item) => item.id === id) ??
    ({ ...project, id, model: "projects" } as SummaryItem);
  const association = project.association
    ? associations.get(project.association)
    : undefined;

  const view = buildCaseStudyView({
    summary: { ...summary, links: project.links ?? summary.links },
    links: project.links,
    gallery: project.gallery,
    association,
  });

  const mdx = repairEncoding(transformContentToMdx(project.content));
  const hasMetrics = view.metrics.length > 0;
  const split =
    mdx && hasMetrics ? splitMdxAfterHeading(mdx, "outcome") : undefined;

  const toc = extractCaseStudyToc(mdx);
  const extra: TocItem[] = [];
  if (hasMetrics && !split) {
    extra.push({ id: "outcome", text: "Outcome", level: 2, children: [] });
  }
  if (view.stack.length > 0) {
    extra.push({ id: "stack", text: "Stack", level: 2, children: [] });
  }
  if (view.gallery.length > 0) {
    extra.push({ id: "gallery", text: "Gallery", level: 2, children: [] });
  }

  const cases = partitionWork(items).cases;
  const nextItem = getNextCase(cases, id);

  const [firstImage] = project.gallery ?? [];

  return {
    meta: {
      id,
      model: summary.model,
      title: summary.title,
      subtitle: summary.subtitle,
      description: view.lede ?? summary.description,
      date: summary.date,
      cover: project.cover,
      tags: summary.tags,
      draft: summary.draft,
    },
    cover: firstImage
      ? {
          url: firstImage.url,
          alt: firstImage.alt ?? "",
          width: firstImage.metadata?.width || undefined,
          height: firstImage.metadata?.height || undefined,
        }
      : undefined,
    view,
    mdx: split ? split.before : mdx,
    mdxAfterMetrics: split?.after,
    toc: [...toc, ...extra],
    next: nextItem ? toNextCase(nextItem) : undefined,
    metricsInBody: Boolean(split),
  };
}
