import { type AboutInfo } from "@gs/models/about-info.model";
import { getAboutInfo } from "@gs/models/about.server";
import { getCareerSummaryItems } from "@gs/models/career.server";
import { getProjectsSummaryItems } from "@gs/models/projects.server";
import { getTestimonies } from "@gs/models/testimonies.server";
import type { SummaryItem } from "@gs/summary";
import { getItemPath } from "@gs/utils/paths";
import {
  excerptSentences,
  formatYearRange,
  selectFeaturedWork,
  splitOrganisation,
  toStackLabels,
} from "@gs/home/helpers";

export interface HomeCase {
  id: string;
  title: string;
  to: string;
  summary?: string;
  cover?: string;
  meta: string[];
  facts: { label: string; value: string }[];
}

export interface HomeJob {
  id: string;
  years: string;
  title: string;
  org: string;
}

export interface HomeQuote {
  text: string;
  name: string;
  role?: string;
  year?: string;
  href?: string;
}

export interface HomeData {
  about: AboutInfo;
  employer?: { name: string; city?: string; url?: string };
  cases: HomeCase[];
  jobs: HomeJob[];
  quote?: HomeQuote;
}

/** Recommendation used on the home page, and the sentences kept (spec 5.2). */
const QUOTE_ID = "luxus-worldwide-jarkko-syrjala";
const QUOTE_SENTENCES = [0, 2] as const;

/**
 * Everything the home page needs. Drafts are never included, whoever is
 * looking. Each source is optional: a failing one leaves its section out
 * instead of failing the page.
 */
export async function getHomeData(): Promise<HomeData> {
  const [about, projects, career, testimonies] = await Promise.all([
    getAboutInfo(),
    getProjectsSummaryItems().catch(() => [] as SummaryItem[]),
    getCareerSummaryItems().catch(() => [] as SummaryItem[]),
    getTestimonies().catch(() => []),
  ]);

  const careerById = new Map(career.map((item) => [item.id, item]));
  const current = career.find((item) => /present/i.test(item.duration ?? ""));
  const { company, city } = splitOrganisation(current?.subtitle);
  const aboutCompany =
    typeof about.currentCompany === "object" ? about.currentCompany : undefined;
  const name = company ?? aboutCompany?.name;

  const cases = selectFeaturedWork(projects).map((project): HomeCase => {
    const job = project.association
      ? careerById.get(project.association)
      : undefined;
    const stack = toStackLabels(project.tags);

    return {
      id: project.id,
      title: project.title,
      to: getItemPath("projects", project.id),
      summary: project.description,
      cover: project.cover,
      meta: [
        splitOrganisation(job?.subtitle).company ?? "",
        formatYearRange(undefined, project.date),
      ].filter(Boolean),
      facts: [
        { label: "Role", value: job?.title ?? "" },
        { label: "Stack", value: stack.join(", ") },
      ].filter(({ value }) => Boolean(value)),
    };
  });

  const jobs = career.slice(0, 4).map((item): HomeJob => {
    const org = splitOrganisation(item.subtitle);

    return {
      id: item.id,
      years: formatYearRange(item.duration, item.date),
      title: item.title,
      org: [org.company, org.city].filter(Boolean).join(" · "),
    };
  });

  const testimony =
    testimonies.find((item) => item.id === QUOTE_ID) ?? undefined;
  const quote: HomeQuote | undefined = testimony
    ? {
        text: excerptSentences(testimony.content, QUOTE_SENTENCES),
        name: testimony.title,
        role: testimony.subtitle,
        year: testimony.date
          ? String(new Date(testimony.date).getUTCFullYear())
          : undefined,
        href: testimony.link,
      }
    : undefined;

  return {
    about,
    employer: name ? { name, city, url: aboutCompany?.link } : undefined,
    cases,
    jobs,
    quote,
  };
}
