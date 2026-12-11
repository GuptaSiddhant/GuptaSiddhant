/**
 * Experience page content that the database does not have (spec 2.4 and 5.5).
 * Everything is optional: a missing entry falls back to the stored data, and
 * the page never invents a value.
 *
 * TODO(owner): confirm or replace the draft copy marked below (spec 5.5).
 */

/** Roles that started before this year are listed under "Earlier". */
export const EARLIER_BEFORE_YEAR = 2018;

/** Career entries that are never shown (besides drafts). */
export const HIDDEN_CAREER_IDS: readonly string[] = [];

/** Education entries that are never shown (spec 5.7: high school). */
export const HIDDEN_EDUCATION_IDS: readonly string[] = ["high-school"];

export interface CareerOverride {
  /** Replaces the stored position. */
  title?: string;
  /** Replaces the bullets made from the stored description. */
  bullets?: string[];
  /** Bullets only signed-in editors see, to prompt for missing facts. */
  placeholders?: string[];
}

/** Career entries by id. */
export const CAREER_OVERRIDES: Record<string, CareerOverride> = {
  accenture: {
    // [DRAFT — owner to confirm] The stored text is a generic one-liner.
    bullets: [
      "Full-stack web development, technical architecture design, and integrating AI workflows into production systems.",
    ],
    placeholders: [
      "[team size led, clients or domains you can name]",
      "[one architecture decision and its measurable result]",
    ],
  },
};

export interface RecommendationConfig {
  id: string;
  /** Zero-based sentences to keep; the rest is replaced by "[…]". */
  sentences?: number[];
}

/**
 * Recommendations shown on the page, in order (at most three). Excerpts keep
 * whole sentences and never reword them.
 */
export const RECOMMENDATIONS: RecommendationConfig[] = [
  { id: "luxus-worldwide-jarkko-syrjala", sentences: [0, 2] },
  { id: "fa-solutions-juha-lehtonen", sentences: [0, 1] },
  { id: "kth-ms-hcid-daniel-schlaug", sentences: [3] },
];

export const MAX_RECOMMENDATIONS = 3;

/** Where the recommendations live. Falls back to the first stored link. */
export const RECOMMENDATIONS_URL =
  "https://linkedin.com/in/guptasiddhant9/details/recommendations";

export interface SkillGroupConfig {
  label: string;
  /** Keys of the stored skills document that feed the group. */
  from: Array<"soft" | "frontend" | "backend" | "design" | "tooling">;
  /** Used instead of the stored skills. */
  items?: string[];
}

/** Skill groups in display order (spec 2.4). Languages are built separately. */
export const SKILL_GROUPS: SkillGroupConfig[] = [
  {
    label: "Leadership",
    from: ["soft"],
    // [DRAFT — owner to confirm] The stored "soft" skills are generic.
    items: [
      "Technical architecture",
      "Mentoring",
      "Stakeholder communication",
      "Public speaking",
    ],
  },
  { label: "Frontend", from: ["frontend"] },
  { label: "Backend", from: ["backend"] },
  { label: "Design", from: ["design"] },
  { label: "Tooling", from: ["tooling"] },
];

/** Display names for stored skill titles (typos, product names). */
export const SKILL_LABELS: Record<string, string> = {
  reactjs: "React",
  "remix-run": "Remix / React Router",
  nextjs: "Next.js",
  storybookjs: "Storybook",
  sass: "Sass",
  nodejs: "Node.js",
  graphql: "GraphQL",
  photoshob: "Photoshop",
  wordpress: "WordPress",
};

/** Stored titles that are left out of the page. */
export const HIDDEN_SKILLS: readonly string[] = [];
