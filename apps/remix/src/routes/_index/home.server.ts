import { type AboutInfo } from "@gs/models/about-info.model";
import { getAboutInfo } from "@gs/models/about.server";
import { getCareerSummaryItems } from "@gs/models/career.server";
import { getProjectsSummaryItems } from "@gs/models/projects.server";
import { getTestimonies } from "@gs/models/testimonies.server";
import type { SummaryItem } from "@gs/summary";
import {
  excerptSentences,
  formatYearRange,
  selectFeaturedWork,
  splitOrganisation,
} from "@gs/home/helpers";
import { getCaseStudyConfig } from "@gs/work/case-studies";
import { buildAssociations, toCaseEntry } from "@gs/work/model";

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

  const current = career.find((item) => /present/i.test(item.duration ?? ""));
  const { company, city } = splitOrganisation(current?.subtitle);
  const aboutCompany =
    typeof about.currentCompany === "object" ? about.currentCompany : undefined;
  const name = company ?? aboutCompany?.name;

  const associations = buildAssociations(career);
  const cases = selectFeaturedWork(projects).map((project): HomeCase => {
    const entry = toCaseEntry(
      project,
      getCaseStudyConfig(project.id) ?? { order: Number.MAX_SAFE_INTEGER },
      associations.get(project.association ?? ""),
    );

    return {
      id: entry.id,
      title: entry.title,
      to: entry.to,
      summary: entry.summary,
      cover: entry.cover,
      meta: entry.meta,
      facts: entry.facts,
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
