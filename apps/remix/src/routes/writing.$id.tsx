import {
  type LoaderFunctionArgs,
  data,
  redirect,
  useLoaderData,
  useRouteError,
} from "react-router";

import { getAuthUser } from "@gs/service/auth.server";
import { ErrorSection } from "@gs/ui/Error";
import { getErrorMessage } from "@gs/utils/error";
import {
  type MetaArgs,
  type MetaDescriptors,
  generateArticleMeta,
} from "@gs/utils/meta";
import { PATHS } from "@gs/utils/paths";
import Article from "@gs/writing/Article";
import { getArticlePage } from "@gs/writing/writing.server";

export async function loader({ params, request }: LoaderFunctionArgs) {
  const id = params.id;
  if (!id) {
    throw new Response("Post id is required", { status: 400 });
  }

  const isAuthenticated = Boolean(await getAuthUser(request));

  try {
    const article = await getArticlePage(id, isAuthenticated);
    // Drafts only render for signed-in editors.
    if (!isAuthenticated && article.post.draft) {
      return redirect(PATHS.writing);
    }

    return data({ ...article, url: request.url, isAuthenticated });
  } catch (e) {
    if (e instanceof Error && e.name === "NotFoundError") {
      throw data(`Post '${id}' not found`, { status: 404 });
    }
    const message = getErrorMessage(e);
    const reason = __IS_DEV__ ? `Reason: ${message}` : "";
    throw new Error(`Failed to load post '${id}'. ${reason}`);
  }
}

export function meta({
  loaderData: data,
  params,
  matches,
}: MetaArgs<typeof loader>): MetaDescriptors {
  return generateArticleMeta(data?.post, {
    url: data?.url,
    id: params.id,
    section: "Writing",
    matches,
  });
}

export default function WritingArticle(): JSX.Element {
  return <Article {...useLoaderData<typeof loader>()} />;
}

export function ErrorBoundary() {
  return (
    <ErrorSection
      error={useRouteError()}
      notFoundTitle="This post doesn’t exist."
      title="Problem with this post."
    />
  );
}
