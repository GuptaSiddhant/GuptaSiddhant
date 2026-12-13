export interface SitemapEntry {
  path: string;
  priority: number;
  lastmod?: string;
}

const escapeXml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Sitemap of the public pages, using the current URL structure (spec 6.3). */
export function generateSitemap(
  origin: string,
  entries: SitemapEntry[],
): string {
  const urls = entries
    .map(
      ({ path, priority, lastmod }) =>
        `<url><loc>${escapeXml(origin + path)}</loc>${
          lastmod ? `<lastmod>${lastmod}</lastmod>` : ""
        }<priority>${priority.toFixed(1)}</priority></url>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}
