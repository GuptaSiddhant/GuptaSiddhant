import { type LoaderFunctionArgs, data, useLoaderData } from "react-router";
import { useRouteError } from "react-router";

import Experience from "@gs/experience/Experience";
import { getExperiencePageData } from "@gs/experience/experience.server";
import { getAuthUser } from "@gs/service/auth.server";
import { ErrorSection } from "@gs/ui/Error";
import {
  type MetaArgs,
  type MetaDescriptors,
  createMetaTitle,
  extractMetaFromMetaMatches,
} from "@gs/utils/meta";

export async function loader({ request }: LoaderFunctionArgs) {
  const [{ about, ...page }, user] = await Promise.all([
    getExperiencePageData(),
    getAuthUser(request),
  ]);

  return data({
    ...page,
    command: about.terminalResume?.copyText,
    isAuthenticated: Boolean(user),
  });
}

export function meta({ matches }: MetaArgs<typeof loader>): MetaDescriptors {
  const rootMeta = extractMetaFromMetaMatches(matches, { exclude: ["title"] });

  return [{ title: createMetaTitle("Experience") }, ...rootMeta];
}

export default function ExperiencePage(): JSX.Element {
  return <Experience {...useLoaderData<typeof loader>()} />;
}

export function ErrorBoundary() {
  return (
    <ErrorSection error={useRouteError()} title="Problem with experience." />
  );
}
