import { getAboutInfo, getAboutSkills } from "@gs/models/about.server";
import { getCareerSummaryItems } from "@gs/models/career.server";
import { getEducationSummaryItems } from "@gs/models/education.server";
import { getProjectsSummaryItems } from "@gs/models/projects.server";
import { getTestimonies } from "@gs/models/testimonies.server";
import type { SummaryItem } from "@gs/summary";

import { RECOMMENDATIONS_URL } from "./config";
import {
  type EarlierRole,
  type EducationRow,
  type ExperienceRole,
  type Recommendation,
  type SkillRow,
  isEarlier,
  groupCaseStudies,
  selectCareer,
  toEarlierRole,
  toEducationRows,
  toExperienceRole,
  toRecommendations,
  toSkillRows,
} from "./model";

export interface ExperiencePageData {
  /** Stored bio, one paragraph per line. */
  bio: string[];
  roles: ExperienceRole[];
  earlier: EarlierRole[];
  skills: SkillRow[];
  recommendations: Recommendation[];
  recommendationsUrl: string;
  education: EducationRow[];
}

/**
 * Everything the Experience page needs. Drafts are never included. Each source
 * other than the career list is optional: a failing one leaves its section out
 * instead of failing the page.
 */
export async function getExperiencePageData(): Promise<
  ExperiencePageData & { about: Awaited<ReturnType<typeof getAboutInfo>> }
> {
  const [about, career, education, skills, testimonies, projects] =
    await Promise.all([
      getAboutInfo(),
      getCareerSummaryItems(),
      getEducationSummaryItems().catch(() => [] as SummaryItem[]),
      getAboutSkills().catch(() => undefined),
      getTestimonies().catch(() => []),
      getProjectsSummaryItems().catch(() => [] as SummaryItem[]),
    ]);

  const caseStudies = groupCaseStudies(projects);
  const items = selectCareer(career);

  return {
    about,
    bio: (about.bio ?? "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
    roles: items
      .filter((item) => !isEarlier(item))
      .map((item) => toExperienceRole(item, caseStudies.get(item.id))),
    earlier: items.filter(isEarlier).map(toEarlierRole),
    skills: toSkillRows(skills),
    recommendations: toRecommendations(testimonies),
    recommendationsUrl:
      testimonies.find((item) => item.link)?.link ?? RECOMMENDATIONS_URL,
    education: toEducationRows(education),
  };
}
