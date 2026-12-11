import clsx from "clsx";
import { ArrowLeft, ArrowRight, Pencil } from "lucide-react";

import { Link } from "react-router";

import Badge from "@gs/ui/Badge";
import { CopyButton } from "@gs/ui/Button";
import Mdx from "@gs/ui/Mdx";
import TableOfContent from "@gs/ui/TableOfContent";
import Tags from "@gs/ui/Tags";
import { PATHS } from "@gs/utils/paths";
import CaseStudyCover from "@gs/work/CaseStudyCover";

import { ARTICLE_TOC_MIN_SECTIONS } from "./helpers";
import type { ArticleData } from "./writing.server";

export interface ArticleProps extends ArticleData {
  url: string;
  isAuthenticated: boolean;
}

/**
 * Article template (spec 2.5): back link, eyebrow (date, reading time, tags),
 * `h1`, lede, an optional cover, the body on the case-study grid (with
 * "On this page" from three sections) and a footer with tags, a copy-link
 * button and the previous and next posts.
 */
export default function Article({
  post,
  mdx,
  toc,
  date,
  readingTime,
  original,
  adjacent,
  url,
  isAuthenticated,
}: ArticleProps): JSX.Element {
  const { id, title, subtitle, cover, tags = [], draft } = post;
  const showToc = toc.length >= ARTICLE_TOC_MIN_SECTIONS;
  const eyebrow = [date, readingTime, ...tags.slice(0, 3)].filter(Boolean);

  return (
    <article>
      <header className="cs-head article-head">
        <div className="cs-crumbs">
          <Link className="crumb" to={PATHS.writing} prefetch="intent">
            <ArrowLeft className="icon" aria-hidden="true" />
            All writing
          </Link>
          {isAuthenticated ? (
            <Link className="crumb" to={`/admin/editor/blog/${id}`}>
              <Pencil className="icon" aria-hidden="true" />
              Edit
            </Link>
          ) : null}
        </div>

        <p className="label mt-6">
          {eyebrow.map((part, index) => (
            <span key={part}>
              {index > 0 ? " · " : null}
              {index === 0 && date ? <b>{part}</b> : part}
            </span>
          ))}
          {draft ? <Badge className="ml-3">Draft</Badge> : null}
        </p>
        <h1>{title}</h1>
        {subtitle ? <p className="lede">{subtitle}</p> : null}
        {original ? (
          <p className="original">
            Originally published on{" "}
            <a className="link" href={original.url}>
              {original.name}
            </a>
            .
          </p>
        ) : null}
      </header>

      {cover ? (
        <CaseStudyCover
          url={cover}
          alt={`Cover image: ${title}`}
          width={1200}
          height={600}
        />
      ) : null}

      <div className={clsx("cs-layout", !showToc && "cs-layout-plain")}>
        {showToc ? <TableOfContent toc={toc} /> : null}

        <div className="cs-body">
          {mdx ? (
            <div className="prose cs-prose article-prose">
              <Mdx mdx={mdx} />
            </div>
          ) : null}

          <footer className="article-foot">
            <div className="row">
              {tags.length > 0 ? (
                <Tags.List tags={[...tags].sort()} className="justify-start" />
              ) : null}
              <CopyButton
                variant="text"
                copyLabel="Copy link"
                className="btn btn-secondary"
              >
                {url}
              </CopyButton>
            </div>

            {adjacent.newer || adjacent.older ? (
              <nav aria-label="More writing" className="adjacent">
                {adjacent.newer ? (
                  <Link
                    to={`${PATHS.writing}/${adjacent.newer.id}`}
                    rel="prev"
                    className="next"
                  >
                    <span className="label">Newer</span>
                    <span className="t">
                      <ArrowLeft className="icon" aria-hidden="true" />
                      {adjacent.newer.title}
                    </span>
                  </Link>
                ) : (
                  <span />
                )}
                {adjacent.older ? (
                  <Link
                    to={`${PATHS.writing}/${adjacent.older.id}`}
                    rel="next"
                    className="next"
                  >
                    <span className="label">Older</span>
                    <span className="t">
                      {adjacent.older.title}
                      <ArrowRight className="icon" aria-hidden="true" />
                    </span>
                  </Link>
                ) : null}
              </nav>
            ) : null}
          </footer>
        </div>
      </div>
    </article>
  );
}
