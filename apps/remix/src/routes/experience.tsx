import {
  Link,
  type LoaderFunctionArgs,
  data,
  useLoaderData,
} from "react-router";
import { FileUser as ResumeIcon } from "lucide-react";

import { ModelName } from "@gs/models";
import type { AboutInfo } from "@gs/models/about-info.model";
import { getAboutInfo } from "@gs/models/about.server";
import { getCareerSummaryItems } from "@gs/models/career.server";
import { getEducationSummaryItems } from "@gs/models/education.server";
import { getAuthUser } from "@gs/service/auth.server";
import { type SummaryItem, filterSortSummaryItems } from "@gs/summary";
import SummaryTimeline from "@gs/summary/SummaryTimeline";
import Hero from "@gs/ui/Hero";
import { ButtonLink } from "@gs/ui/Button";
import { Paragraph } from "@gs/ui/Text";
import {
  type MetaArgs,
  type MetaDescriptors,
  createMetaTitle,
  extractMetaFromMetaMatches,
} from "@gs/utils/meta";

interface LoaderData {
  isAuthenticated: boolean;
  aboutInfo: AboutInfo;
  items: SummaryItem[];
}

export async function loader({ request }: LoaderFunctionArgs) {
  const { searchParams } = new URL(request.url);

  const isAuthenticated = Boolean(await getAuthUser(request));

  const [aboutInfo, careerList, educationList] = await Promise.all([
    getAboutInfo(),
    getCareerSummaryItems(isAuthenticated),
    getEducationSummaryItems(isAuthenticated),
  ]);

  const lifelineSelectedCategory = (searchParams.get("category")?.toString() ??
    "") as ModelName;

  const summaryItems =
    lifelineSelectedCategory === ModelName.Education
      ? educationList
      : lifelineSelectedCategory === ModelName.Career
        ? careerList
        : [...careerList, ...educationList];

  const items = filterSortSummaryItems(summaryItems);

  return data<LoaderData>({
    isAuthenticated,
    aboutInfo,
    items,
  });
}

export function meta({ matches }: MetaArgs<typeof loader>): MetaDescriptors {
  const rootMeta = extractMetaFromMetaMatches(matches, { exclude: ["title"] });

  return [{ title: createMetaTitle("Experience") }, ...rootMeta];
}

export default function About(): JSX.Element {
  const { items, aboutInfo } = useLoaderData<LoaderData>();

  return (
    <>
      <AboutHero bio={aboutInfo.bio?.split("\n")} />

      <SummaryTimeline items={items} />
    </>
  );
}

function AboutHero({ bio = [] }: { bio?: string[] }): JSX.Element | null {
  return (
    <Hero>
      <Hero.Header
        title="About me"
        subtitle={["Full-stack developer", "UI designer"].join(" | ")}
      />
      <Hero.Description>
        {bio.map((text, index) => (
          <Paragraph
            className="text-lede text-text-muted"
            key={index.toString()}
          >
            {text}
          </Paragraph>
        ))}

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-4">
          <ButtonLink
            variant="secondary"
            href="/resume.pdf"
            download="Siddhant-Gupta-Resume.pdf"
          >
            <ResumeIcon className="icon" aria-hidden="true" />
            Download PDF
          </ButtonLink>
          <span>
            or try the customisable{" "}
            <Link to="/resume" className="link">
              Resume builder
            </Link>
            .
          </span>
        </div>
      </Hero.Description>
    </Hero>
  );
}
