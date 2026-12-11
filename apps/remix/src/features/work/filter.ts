/**
 * Work list filter (spec 2.2). The type of a project is derived from its tags,
 * and the filter is a query parameter (`/work?type=engineering`), so it works
 * as a plain link without JavaScript.
 */

export const WORK_TYPES = ["engineering", "design"] as const;
export type WorkType = (typeof WORK_TYPES)[number];

/** Tags that make a project engineering work (compared in lower case). */
const ENGINEERING_TAGS: ReadonlySet<string> = new Set([
  "code",
  "react",
  "typescript",
  "javascript",
  "python",
  "c++",
]);

export const WORK_TYPE_LABELS: Record<WorkType, string> = {
  engineering: "Engineering",
  design: "Design",
};

export function getWorkType(tags: readonly string[] = []): WorkType {
  return tags.some((tag) => ENGINEERING_TAGS.has(tag.toLowerCase()))
    ? "engineering"
    : "design";
}

/** The `type` search parameter; anything unknown means "all". */
export function parseWorkType(value?: string | null): WorkType | undefined {
  const type = value?.trim().toLowerCase();

  return WORK_TYPES.find((workType) => workType === type);
}

/** Something with a type already, or tags to derive it from. */
export interface WorkTyped {
  type?: WorkType;
  tags?: string[];
}

function typeOf(item: WorkTyped): WorkType {
  return item.type ?? getWorkType(item.tags);
}

export function filterByWorkType<T extends WorkTyped>(
  items: readonly T[],
  type?: WorkType,
): T[] {
  return type ? items.filter((item) => typeOf(item) === type) : [...items];
}

export interface WorkTypeCounts {
  all: number;
  engineering: number;
  design: number;
}

export function countWorkTypes(items: readonly WorkTyped[]): WorkTypeCounts {
  const counts: WorkTypeCounts = {
    all: items.length,
    engineering: 0,
    design: 0,
  };
  for (const item of items) {
    counts[typeOf(item)] += 1;
  }

  return counts;
}

export interface WorkFilterOption {
  label: string;
  to: string;
  count: number;
  current: boolean;
}

export function getWorkFilterOptions(
  counts: WorkTypeCounts,
  current: WorkType | undefined,
  basePath: string,
): WorkFilterOption[] {
  return [
    { label: "All", to: basePath, count: counts.all, current: !current },
    ...WORK_TYPES.map((type) => ({
      label: WORK_TYPE_LABELS[type],
      to: `${basePath}?type=${type}`,
      count: counts[type],
      current: current === type,
    })),
  ];
}

/** Text of the polite live region: "Showing 5 engineering projects". */
export function describeWorkResult(count: number, type?: WorkType): string {
  const noun = count === 1 ? "project" : "projects";

  return `Showing ${count} ${type ? `${type} ` : ""}${noun}`;
}
