import {
  type LoaderFunctionArgs,
  Link,
  useLoaderData,
  useRouteError,
} from "react-router";

import { getAuthUser } from "@gs/service/auth.server";
import type { MetaArgs, MetaDescriptors } from "@gs/types";
import CaseCard from "@gs/ui/CaseCard";
import { ErrorSection } from "@gs/ui/Error";
import Filter from "@gs/ui/Filter";
import SheetSection from "@gs/ui/SheetSection";
import { createMetaTitle, extractMetaFromMetaMatches } from "@gs/utils/meta";
import { PATHS } from "@gs/utils/paths";
import ArchiveList from "@gs/work/ArchiveList";
import {
  describeWorkResult,
  getWorkFilterOptions,
  parseWorkType,
} from "@gs/work/filter";
import { getWorkList } from "@gs/work/work.server";

const DESCRIPTION =
  "Case studies and an archive of projects by Siddhant Gupta: frameworks, e-commerce, open source and earlier product design work.";

export async function loader({ request }: LoaderFunctionArgs) {
  const { searchParams } = new URL(request.url);
  const type = parseWorkType(searchParams.get("type"));
  const isAuthenticated = Boolean(await getAuthUser(request));

  return getWorkList(isAuthenticated, type);
}

export function meta({ matches }: MetaArgs<typeof loader>): MetaDescriptors {
  const rootMeta = extractMetaFromMetaMatches(matches, {
    exclude: ["title", "description", "og:description", "twitter:description"],
  });

  return [
    { title: createMetaTitle("Work") },
    { name: "description", content: DESCRIPTION },
    { property: "og:description", content: DESCRIPTION },
    { name: "twitter:description", content: DESCRIPTION },
    ...rootMeta,
  ];
}

/**
 * Work list (spec 2.2): case studies as cards, then an archive list. The
 * filter is a set of links (`?type=`), so it works without JavaScript.
 */
export default function Work(): JSX.Element {
  const { type, counts, cases, archive, caseCount, archiveCount } =
    useLoaderData<typeof loader>();
  const options = getWorkFilterOptions(counts, type, PATHS.work);
  const hasCases = cases.length > 0;
  const hasArchive = archive.length > 0;

  return (
    <>
      <header className="page-head">
        <p className="label">
          <b>Work</b>
          {caseCount > 0 ? (
            <>
              {" "}
              · {caseCount} {caseCount === 1 ? "case study" : "case studies"}
            </>
          ) : null}
          {archiveCount > 0 ? (
            <>
              {" "}
              · {archiveCount} archived{" "}
              {archiveCount === 1 ? "project" : "projects"}
            </>
          ) : null}
        </p>
        <h1>Work I’ve led and built.</h1>
        {/* TODO(owner): confirm the lede (spec 5.3). */}
        <p className="lede">
          {caseCount > 0
            ? "Case studies that show how I approach architecture, delivery and developer experience, followed by an archive of earlier engineering and design projects."
            : "An archive of engineering and design projects."}
        </p>

        <Filter label="Filter work" options={options} />
        <output className="sr-only">
          {describeWorkResult(cases.length + archive.length, type)}
        </output>
      </header>

      {hasCases ? (
        <SheetSection
          index="01"
          label="Case studies"
          heading="Case studies"
          hideHeading
        >
          <div className="cases">
            {cases.map((item, position) => (
              <CaseCard
                key={item.id}
                index={item.index}
                title={item.title}
                to={item.to}
                summary={item.summary}
                meta={item.meta}
                facts={item.facts}
                cover={item.cover}
                headingLevel={3}
                priority={position === 0}
              />
            ))}
          </div>
        </SheetSection>
      ) : null}

      {hasArchive ? (
        <SheetSection
          index={hasCases ? "02" : "01"}
          label="Archive"
          heading="Earlier projects"
        >
          {/* TODO(owner): confirm the archive intro (spec 5.3). */}
          <p className="archive-intro">
            Before moving fully into engineering I worked as a product and brand
            designer. That background is why I care about how things look and
            feel as much as how they are built.
          </p>
          <ArchiveList items={archive} />
        </SheetSection>
      ) : null}

      {!hasCases && !hasArchive ? (
        <p className="section">
          No projects match this filter.{" "}
          <Link to={PATHS.work} className="link">
            Show all work
          </Link>
          .
        </p>
      ) : null}
    </>
  );
}

export function ErrorBoundary() {
  return (
    <ErrorSection error={useRouteError()} title={"Could not load work."} />
  );
}
