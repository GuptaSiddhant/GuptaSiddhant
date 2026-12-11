import {
  Link,
  type LoaderFunctionArgs,
  data,
  useLoaderData,
  useRouteError,
} from "react-router";
import { Rss } from "lucide-react";

import { getAuthUser } from "@gs/service/auth.server";
import { ErrorSection } from "@gs/ui/Error";
import WritingList from "@gs/writing/WritingList";
import { getWritingIndex } from "@gs/writing/writing.server";
import {
  type MetaArgs,
  type MetaDescriptors,
  createMetaTitle,
  extractMetaFromMetaMatches,
} from "@gs/utils/meta";

export async function loader({ request }: LoaderFunctionArgs) {
  const isAuthenticated = Boolean(await getAuthUser(request));

  return data(await getWritingIndex(isAuthenticated));
}

export function meta({ matches }: MetaArgs<typeof loader>): MetaDescriptors {
  const rootMeta = extractMetaFromMetaMatches(matches, { exclude: ["title"] });

  return [{ title: createMetaTitle("Writing") }, ...rootMeta];
}

export default function Writing(): JSX.Element {
  const { count, years } = useLoaderData<typeof loader>();

  return (
    <>
      <header className="page-head">
        <p className="label">
          <b>Writing</b> · {count} {count === 1 ? "post" : "posts"}
        </p>
        <h1>Writing</h1>
        {/* TODO(owner): the spec draft ("Notes on front-end architecture,
            accessibility and leading engineering teams.") is only true once
            such posts exist (spec 5.6). */}
        <p className="lede">Notes and write-ups on design and engineering.</p>
        <Link to="/feed.xml" reloadDocument className="link-arrow rss">
          <Rss className="icon" aria-hidden="true" />
          RSS feed
        </Link>
      </header>

      {count > 0 ? (
        <WritingList years={years} />
      ) : (
        <p className="section">Nothing here yet.</p>
      )}
    </>
  );
}

export function ErrorBoundary() {
  return (
    <ErrorSection error={useRouteError()} title="Could not load writing." />
  );
}
