/**
 * Case-study data the database does not have (spec 1.6 and 5.4). Everything
 * here is optional and rendered only when present: the template never makes a
 * value up. Role, context and timeline come from the project's association
 * (career or education) and dates; this map holds what only the owner knows.
 *
 * TODO(owner): fill in `role`, `team`, `metrics` and `stack` per case study
 * (see the PR description). A project listed here is a case study.
 */

export interface CaseStudyMetric {
  /** The number as displayed: "~36 KB", "-40%". */
  value: string;
  /** What it measures and against which baseline. */
  label: string;
}

export interface CaseStudyStack {
  language?: string;
  /** Runtime or framework. */
  runtime?: string;
  builtOn?: string;
  infra?: string;
  design?: string;
}

export interface CaseStudyConfig {
  /** Position among the case studies, ascending. */
  order: number;
  /** Replaces the stored description in lists and as the lede. */
  summary?: string;
  /** Replaces the association name in the eyebrow, e.g. "Open source". */
  organisation?: string;
  /** Your role when it differs from the title of the associated job. */
  role?: string;
  /** Team size and shape, e.g. "6 engineers, 1 designer". */
  team?: string;
  /** Up to three metrics for the Outcome section. */
  metrics?: CaseStudyMetric[];
  /** Rows of the Stack list that the tags do not already give. */
  stack?: CaseStudyStack;
  /** Link label by URL, for when the type is not specific enough. */
  linkLabels?: Record<string, string>;
}

/**
 * Spec 1.6: Klarna first when it is published (the only Accenture-era work),
 * then FA Harmony, Nokia Phones and React Table UI. Drafts are filtered out
 * wherever the list is built, so an unpublished entry here is harmless.
 */
export const CASE_STUDIES: Record<string, CaseStudyConfig> = {
  klarna: { order: 1 },
  "fa-harmony": {
    order: 2,
    // The stored description has a typo ("enteprise"); same sentence, fixed.
    summary:
      "React meta-framework for building enterprise applications for FA Solutions.",
  },
  "nokia-phones": {
    order: 3,
    summary: "Development of the e-commerce store for Nokia/HMD phones.",
  },
  "react-table-ui": {
    order: 4,
    organisation: "Open source",
    // Both facts are stated in the stored write-up of the project.
    metrics: [
      {
        value: "~36 KB",
        label: "Production bundle, unzipped, with styles and without types",
      },
    ],
    stack: {
      language: "TypeScript",
      runtime: "React 16.8+ (Hooks)",
      builtOn: "react-table, react-table-sticky, @types/react-table",
      design: "Figma",
    },
    linkLabels: { "https://react-table-ui.js.org/": "Documentation" },
  },
};

export function getCaseStudyConfig(id: string): CaseStudyConfig | undefined {
  return Object.hasOwn(CASE_STUDIES, id) ? CASE_STUDIES[id] : undefined;
}

export function isCaseStudy(id: string): boolean {
  return getCaseStudyConfig(id) !== undefined;
}

/** Ids of the case studies in display order. */
export const CASE_STUDY_IDS: readonly string[] = Object.entries(CASE_STUDIES)
  .sort(([, a], [, b]) => a.order - b.order)
  .map(([id]) => id);
