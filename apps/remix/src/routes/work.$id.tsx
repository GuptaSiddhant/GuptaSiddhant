import {
  type LoaderFunctionArgs,
  data,
  redirect,
  useLoaderData,
  useRouteError,
} from "react-router";

import { getAuthUser } from "@gs/service/auth.server";
import type { MetaArgs, MetaDescriptors } from "@gs/types";
import { ErrorSection } from "@gs/ui/Error";
import { getErrorMessage } from "@gs/utils/error";
import { generateArticleMeta } from "@gs/utils/meta";
import { PATHS } from "@gs/utils/paths";
import CaseStudy from "@gs/work/CaseStudy";
import { getCaseStudyPage } from "@gs/work/work.server";

export async function loader({ params, request }: LoaderFunctionArgs) {
  const id = params.id;
  if (!id) {
    throw new Response("Project id is required", { status: 400 });
  }

  const isAuthenticated = Boolean(await getAuthUser(request));

  try {
    const page = await getCaseStudyPage(id, isAuthenticated);

    // Drafts only render for signed-in editors.
    if (!isAuthenticated && page.meta.draft) {
      return redirect(PATHS.work);
    }

    return data({ page, url: request.url, isAuthenticated });
  } catch (e) {
    if (e instanceof Error && e.name === "NotFoundError") {
      throw data(`Project '${id}' not found`, { status: 404 });
    }
    const message = getErrorMessage(e);
    const reason = __IS_DEV__ ? `Reason: ${message}` : "";
    throw new Error(`Failed to load project '${id}'. ${reason}`);
  }
}

export function meta({
  loaderData: data,
  params,
  matches,
}: MetaArgs<typeof loader>): MetaDescriptors {
  return generateArticleMeta(data?.page.meta, {
    url: data?.url,
    id: params.id,
    section: "Work",
    matches,
  });
}

export default function ProjectDetails(): JSX.Element {
  const { page, isAuthenticated } = useLoaderData<typeof loader>();

  return <CaseStudy data={page} isAuthenticated={isAuthenticated} />;
}

export function ErrorBoundary() {
  return (
    <ErrorSection
      error={useRouteError()}
      notFoundTitle="This project doesn’t exist."
      title="Problem with this project."
    />
  );
}
