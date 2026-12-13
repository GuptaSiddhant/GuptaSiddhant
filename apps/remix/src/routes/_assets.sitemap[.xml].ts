import { type LoaderFunctionArgs } from "react-router";

import { ONE_DAY_IN_S } from "@gs/constants";
import { getBlogSummaryItems } from "@gs/models/blog.server";
import { getProjectsSummaryItems } from "@gs/models/projects.server";
import { PATHS, getItemPath } from "@gs/utils/paths";
import { generateSitemap } from "@gs/utils/sitemap";

export async function loader({ request }: LoaderFunctionArgs) {
  const { origin } = new URL(request.url);

  const [projects, posts] = await Promise.all([
    getProjectsSummaryItems().catch(() => []),
    getBlogSummaryItems().catch(() => []),
  ]);

  const toLastmod = (date?: string) =>
    date && !Number.isNaN(new Date(date).getTime())
      ? new Date(date).toISOString()
      : undefined;

  const content = generateSitemap(origin, [
    { path: PATHS.home, priority: 1 },
    { path: PATHS.work, priority: 0.9 },
    { path: PATHS.experience, priority: 0.9 },
    { path: PATHS.writing, priority: 0.7 },
    { path: PATHS.contact, priority: 0.7 },
    ...projects.map(({ id, date }) => ({
      path: getItemPath("projects", id),
      priority: 0.8,
      lastmod: toLastmod(date),
    })),
    ...posts.map(({ id, date }) => ({
      path: getItemPath("blog", id),
      priority: 0.6,
      lastmod: toLastmod(date),
    })),
  ]);

  return new Response(content, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=UTF-8",
      "Cache-Control": `public, max-age=${ONE_DAY_IN_S}`,
    },
  });
}

export function CatchBoundary() {}
