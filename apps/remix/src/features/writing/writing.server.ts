import { getBlogPost, getBlogSummaryItems } from "@gs/models/blog.server";
import type { BlogPostProps } from "@gs/models/blog.server";
import type { SummaryItem } from "@gs/summary";
import type { TocItem } from "@gs/ui/TableOfContent/types";
import { transformContentToMdx } from "@gs/utils/mdx";
import { extractCaseStudyToc } from "@gs/work/model";

import {
  type AdjacentPosts,
  type OriginalPublication,
  type PostYear,
  estimateReadingMinutes,
  formatFullDate,
  formatReadingTime,
  getAdjacentPosts,
  getOriginalPublication,
  groupPostsByYear,
} from "./helpers";

export interface WritingIndexData {
  count: number;
  years: PostYear[];
}

/** `/writing`: published posts (drafts for signed-in editors), by year. */
export async function getWritingIndex(
  includeDrafts = false,
): Promise<WritingIndexData> {
  const items = await getBlogSummaryItems(includeDrafts);

  const minutes = Object.fromEntries(
    await Promise.all(
      items.map(async (item) => {
        const post = await getBlogPost(item.id).catch(() => undefined);

        return [
          item.id,
          estimateReadingMinutes(transformContentToMdx(post?.content)),
        ] as const;
      }),
    ),
  );

  return { count: items.length, years: groupPostsByYear(items, minutes) };
}

export interface ArticleData {
  post: Omit<BlogPostProps, "content">;
  mdx?: string;
  toc: TocItem[];
  /** "18 May 2017" */
  date: string;
  readingTime: string;
  original?: OriginalPublication;
  adjacent: AdjacentPosts;
}

/** `/writing/:id`. Throws a `NotFoundError` for an unknown id. */
export async function getArticlePage(
  id: string,
  includeDrafts = false,
): Promise<ArticleData> {
  const [{ content, ...post }, items] = await Promise.all([
    getBlogPost(id),
    getBlogSummaryItems(includeDrafts).catch(() => [] as SummaryItem[]),
  ]);

  const mdx = transformContentToMdx(content);

  return {
    post,
    mdx,
    toc: extractCaseStudyToc(mdx),
    date: formatFullDate(post.date),
    readingTime: formatReadingTime(estimateReadingMinutes(mdx)),
    original: getOriginalPublication(post.links),
    adjacent: getAdjacentPosts(items, id),
  };
}
