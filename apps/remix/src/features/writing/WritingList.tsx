import { useId } from "react";

import { Link } from "react-router";

import Badge from "@gs/ui/Badge";
import { PATHS } from "@gs/utils/paths";

import type { PostYear } from "./helpers";

/**
 * Posts grouped by year (spec 2.5): the year is a mono label in the margin
 * column, each row has a date, the title (the only link, stretched over the
 * row), a one-line description and the reading time.
 */
export default function WritingList({
  years,
}: {
  years: PostYear[];
}): JSX.Element {
  return (
    <>
      {years.map((group) => (
        <YearSection key={group.year} {...group} />
      ))}
    </>
  );
}

function YearSection({ year, posts }: PostYear): JSX.Element {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="section posts-year">
      <div className="sheet">
        <div className="margin">
          <h2 id={headingId} className="label">
            {year}
          </h2>
        </div>
        <ol className="body posts">
          {posts.map((post) => (
            <li key={post.id}>
              <p className="date">
                {post.iso ? (
                  <time dateTime={post.iso}>{post.day}</time>
                ) : (
                  post.day
                )}
              </p>
              <h3 className="ttl">
                <Link to={`${PATHS.writing}/${post.id}`} prefetch="intent">
                  {post.title}
                </Link>
                {post.draft ? <Badge className="ml-3">Draft</Badge> : null}
              </h3>
              {post.description ? (
                <p className="desc">{post.description}</p>
              ) : null}
              {post.readingTime ? (
                <p className="rt">{post.readingTime}</p>
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
