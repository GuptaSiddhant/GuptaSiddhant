/**
 * Public URL structure (spec 1.2) and the permanent redirects from the
 * previous structure. Pure functions, so they are shared by loaders, models,
 * the sitemap and tests.
 */

export const PATHS = {
  home: "/",
  work: "/work",
  experience: "/experience",
  writing: "/writing",
  contact: "/contact",
} as const;

/** Content model (collection) name -> section path. */
const MODEL_PATHS: Record<string, string> = {
  projects: PATHS.work,
  blog: PATHS.writing,
  career: PATHS.experience,
  education: PATHS.experience,
};

/**
 * Public path of a content item. Career and education items live on the
 * Experience page, so they link to an anchor.
 */
export function getItemPath(model: string, id: string): string {
  const base = MODEL_PATHS[model];
  if (!base) return `/${model}/${id}`;

  return model === "career" || model === "education"
    ? `${base}#${id}`
    : `${base}/${id}`;
}

/**
 * Rewrites a stored `linkUrl` (`/projects/id/`, `/blog/id/`, `/career/id/`)
 * to the current structure. Unknown and external URLs are returned unchanged.
 */
export function normalizeLinkUrl(linkUrl?: string): string | undefined {
  if (!linkUrl || !linkUrl.startsWith("/")) return linkUrl;

  return (
    getLegacyRedirect(new URL(linkUrl, "http://x"))?.replace(
      /^http:\/\/x/,
      "",
    ) ?? linkUrl
  );
}

/**
 * Canonical URL of a page: no query string, no fragment, no trailing slash.
 * Returns `undefined` when `url` is empty or not a valid URL.
 */
export function getCanonicalUrl(url?: string): string | undefined {
  if (!url) return undefined;
  try {
    const { origin, pathname } = new URL(url);

    return `${origin}${trimTrailingSlash(pathname)}`;
  } catch {
    return undefined;
  }
}

function segments(pathname: string): string[] {
  return pathname.split("/").filter(Boolean);
}

/** `/a/b/` -> `/a/b` (never empty). */
export function trimTrailingSlash(pathname: string): string {
  return pathname.length > 1 ? pathname.replace(/\/+$/, "") || "/" : pathname;
}

/**
 * Target of a permanent (301) redirect for a URL of the previous site
 * structure, or `undefined` when the URL is not legacy. Path and query string
 * are preserved.
 *
 * | Old                        | New                                  |
 * | -------------------------- | ------------------------------------ |
 * | /projects, /projects/:id   | /work, /work/:id                     |
 * | /blog, /blog/:id           | /writing, /writing/:id               |
 * | /about                     | /experience                          |
 * | /about/:id, /career/:id,   | /experience#:id                      |
 * |   /education/:id           |                                      |
 * | /career, /education        | /experience                          |
 */
export function getLegacyRedirect(url: URL): string | undefined {
  const [root, ...rest] = segments(url.pathname);
  const { search } = url;
  const tail = rest.join("/");

  switch (root) {
    case "projects":
      return `${PATHS.work}${tail ? `/${tail}` : ""}${search}`;
    case "blog":
      return `${PATHS.writing}${tail ? `/${tail}` : ""}${search}`;
    case "about":
    case "career":
    case "education": {
      // `/about/career/accenture` and `/career/accenture` both point at the
      // item `accenture`; the old lifeline used `career-accenture` anchors.
      const [first, ...others] = rest;
      const idParts =
        root === "about" && (first === "career" || first === "education")
          ? others
          : rest;
      const id = idParts.join("-");

      return `${PATHS.experience}${search}${id ? `#${id}` : ""}`;
    }
    default:
      return undefined;
  }
}
