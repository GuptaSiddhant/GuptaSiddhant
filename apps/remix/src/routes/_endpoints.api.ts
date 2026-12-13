import type { LoaderFunctionArgs } from "react-router";

import { getAboutInfo, getAboutSkills } from "@gs/models/about.server";
import { getBlogPost, getBlogSummaryItems } from "@gs/models/blog.server";
import { getCareerItem, getCareerSummaryItems } from "@gs/models/career.server";
import {
  getEducationItem,
  getEducationSummaryItems,
} from "@gs/models/education.server";
import {
  getProject,
  getProjectsSummaryItems,
} from "@gs/models/projects.server";
import { PATHS, getItemPath } from "@gs/utils/paths";

const apiTypes: Record<
  string,
  {
    query?: () => Promise<unknown>;
    queryAll?: () => Promise<Array<{ id?: string }>>;
    queryById?: (id: string) => Promise<{ id?: string }>;
  }
> = {
  about: { query: getAboutInfo },
  skills: { query: getAboutSkills },
  projects: {
    queryAll: getProjectsSummaryItems,
    queryById: getProject,
  },
  blog: {
    queryAll: getBlogSummaryItems,
    queryById: getBlogPost,
  },
  education: {
    queryAll: getEducationSummaryItems,
    queryById: getEducationItem,
  },
  career: {
    queryAll: getCareerSummaryItems,
    queryById: getCareerItem,
  },
};

const supportedTypes = Object.keys(apiTypes);

export async function loader({ request }: LoaderFunctionArgs) {
  const { searchParams, origin } = new URL(request.url);
  const type = searchParams.get("type")?.toString();
  const id = searchParams.get("id")?.toString();

  if (!type) {
    return Response.json(
      `type param is required. Should be one of ${supportedTypes}.`,
      { status: 400 },
    );
  }

  if (!supportedTypes.includes(type)) {
    return Response.json(
      `type param '${type}' is not supported. Should be one of ${supportedTypes}.`,
      { status: 400 },
    );
  }

  try {
    const { query, queryAll, queryById } = apiTypes[type];
    const enrichDataWithLinkUrl = generateLinkUrlBuilder(origin, type);

    if (id && queryById) {
      const data = await queryById(id);

      return Response.json(enrichDataWithLinkUrl(data, id));
    }

    if (queryAll) {
      const data = await queryAll();
      const dataWithLink = data.map((item) => enrichDataWithLinkUrl(item));

      return Response.json(dataWithLink);
    }

    if (query) {
      const data = enrichDataWithLinkUrl((await query()) || {});

      return Response.json(data);
    }

    throw new Error("Method to query data does not exist.");
  } catch {
    return Response.json(
      `Could not find data for type: '${type}' ${id ? `and id: '${id}'.` : ""}`,
      { status: 404 },
    );
  }
}

export function CatchBoundary() {}

/** Adds the public URL of the item (`/work/:id`, `/writing/:id`, ...). */
function generateLinkUrlBuilder(origin = "", type: string) {
  return function <T extends { id?: string }>(data: T, id?: string) {
    const path =
      type === "about" || type === "skills"
        ? PATHS.experience
        : getItemPath(type, String(data.id || id));

    return { ...data, linkUrl: `${origin}${path}` };
  };
}
