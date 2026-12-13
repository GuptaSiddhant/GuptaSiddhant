import clsx from "clsx";
import { type ReactNode } from "react";

import { ArrowRight } from "lucide-react";
import { Link } from "react-router";

import Badge from "./Badge";

export interface TimelineItemLink {
  label: string;
  href: string;
}

export interface TimelineItemProps {
  /** Anchor id, so old URLs can link to an item. */
  id?: string;
  /** Pre-formatted dates ("Sep 2021 — Present"). */
  when: ReactNode;
  /** `datetime` of the start, wraps the dates in `<time>`. */
  start?: string;
  current?: boolean;
  title: string;
  /** Heading level of the title: 3 by default, 2 when the list is the page body. */
  headingLevel?: 2 | 3;
  /** Makes the title a link (stretched over the item). */
  to?: string;
  /** Company or school, plus location. */
  org?: ReactNode;
  bullets?: ReactNode[];
  /** Extra text links, always visible text (never icon-only). */
  links?: TimelineItemLink[];
  className?: string;
}

/**
 * One entry of a timeline (spec 4.6). Render inside `<ol className="timeline">`.
 * Dates are mono text in a column from 768px; the bullets are a real list.
 */
export default function TimelineItem({
  id,
  when,
  start,
  current,
  title,
  headingLevel = 3,
  to,
  org,
  bullets = [],
  links = [],
  className,
}: TimelineItemProps): JSX.Element {
  const Heading = `h${headingLevel}` as const;

  return (
    <li id={id} className={clsx("scroll-mt-24", className)}>
      <p className="when">
        {start ? <time dateTime={start}>{when}</time> : <span>{when}</span>}
        {current ? <Badge>Current</Badge> : null}
      </p>

      <div>
        <Heading>{to ? <Link to={to}>{title}</Link> : title}</Heading>
        {org ? <p className="org">{org}</p> : null}
        {bullets.length > 0 ? (
          <ul className="bullets">
            {bullets.map((bullet, index) => (
              <li key={index.toString()}>{bullet}</li>
            ))}
          </ul>
        ) : null}
        {links.length > 0 ? (
          <p className="links">
            {links.map(({ label, href }) =>
              href.startsWith("/") ? (
                <Link
                  key={href}
                  to={href}
                  prefetch="intent"
                  className="link-arrow"
                >
                  {label}
                  <ArrowRight className="icon" aria-hidden="true" />
                </Link>
              ) : (
                <a key={href} href={href} className="link">
                  {label}
                </a>
              ),
            )}
          </p>
        ) : null}
      </div>
    </li>
  );
}
