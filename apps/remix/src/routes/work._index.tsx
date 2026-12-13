import {
  type LoaderFunctionArgs,
  data,
  useLoaderData,
  useRouteError,
} from "react-router";

import { getProjectsSummaryItems } from "@gs/models/projects.server";
import { getAuthUser } from "@gs/service/auth.server";
import {
  SortByOption,
  type SummaryItem,
  ViewAsOption,
  filterSortSummaryItems,
  getUniqueTagsFromSummaryItems,
} from "@gs/summary";
import SummaryGrid from "@gs/summary/SummaryGrid";
import SummaryHero from "@gs/summary/SummaryHero";
import SummaryTimeline from "@gs/summary/SummaryTimeline";
import type { UniqueTag } from "@gs/types";
import { ErrorSection } from "@gs/ui/Error";
import {
  type MetaArgs,
  type MetaDescriptors,
  createMetaTitle,
  extractMetaFromMetaMatches,
} from "@gs/utils/meta";
import { parseGetAllSearchParams } from "@gs/utils/navigation";

interface LoaderData {
  title: string;
  summaryItems: SummaryItem[];
  selectedTag: string;
  sortBy: SortByOption;
  viewAs: ViewAsOption;
  tags: UniqueTag[];
}

export async function loader({ request }: LoaderFunctionArgs) {
  const { searchParams } = new URL(request.url);
  const isAuthenticated = Boolean(await getAuthUser(request));
  const items = await getProjectsSummaryItems(isAuthenticated);
  const selectedTags = parseGetAllSearchParams(searchParams, "tag") ?? [];
  const viewAs =
    (searchParams?.get("view") as ViewAsOption) || ViewAsOption.Grid;
  const sortBy =
    (searchParams?.get("sort") as SortByOption) || SortByOption.Latest;

  const tags = getUniqueTagsFromSummaryItems(items);
  const summaryItems = filterSortSummaryItems(items, {
    selectedTags,
    sortBy,
  });

  return data<LoaderData>({
    summaryItems,
    title: "Work",
    selectedTag: selectedTags[0],
    sortBy,
    viewAs,
    tags,
  });
}

export function meta({
  loaderData: data,
  matches,
}: MetaArgs<typeof loader>): MetaDescriptors {
  const rootMeta = extractMetaFromMetaMatches(matches, { exclude: ["title"] });

  return [{ title: createMetaTitle(data?.title) }, ...rootMeta];
}

export default function Work(): JSX.Element {
  const { title, summaryItems, viewAs, selectedTag, sortBy, tags } =
    useLoaderData<LoaderData>();

  return (
    <>
      <SummaryHero
        filterPlaceholder="All projects"
        title={title}
        subtitle="I have been busy over the years, trying different things. Some are
        big, some are small and some are unfinished."
        tags={tags}
        selectedTag={selectedTag}
        sortBy={sortBy}
        viewAs={viewAs}
      />

      {!viewAs || viewAs === ViewAsOption.Grid ? (
        <SummaryGrid items={summaryItems} />
      ) : (
        <SummaryTimeline items={summaryItems} />
      )}
    </>
  );
}

export function ErrorBoundary() {
  return (
    <ErrorSection error={useRouteError()} title={"Could not load work."} />
  );
}
