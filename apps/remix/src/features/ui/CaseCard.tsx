import clsx from "clsx";
import { ArrowRight } from "lucide-react";
import { type ReactNode } from "react";

import { Link } from "react-router";

import { generateAssetTransformedUrl } from "@gs/utils/asset-transformer";

export interface CaseCardFact {
  label: string;
  value: ReactNode;
}

export interface CaseCardProps {
  title: string;
  to: string;
  /** Position in the list, shown in the accent colour ("01"). */
  index?: number;
  /** Mono meta line: association, years, type. */
  meta?: ReactNode[];
  summary?: string;
  facts?: CaseCardFact[];
  /** Cover image URL. Without one the figure shows the title as a panel. */
  cover?: string;
  /** `row`: text and figure side by side from 768px. `stacked`: for grids. */
  layout?: "row" | "stacked";
  /** Level of the title; the card is a sub-section of its page. */
  headingLevel?: 2 | 3;
  /** Load the cover eagerly (first card above the fold). */
  priority?: boolean;
  /** Visual call to action; it is not a second link. */
  cta?: string;
  className?: string;
}

const COVER_WIDTHS = [480, 768, 1200] as const;
const COVER_RATIO = 16 / 10;

function coverSrcSet(cover: string): string {
  return COVER_WIDTHS.map(
    (width) =>
      `${generateAssetTransformedUrl(cover, { width, aspectRatio: COVER_RATIO })} ${width}w`,
  ).join(", ");
}

/**
 * Case-study card (spec 4.5). The title is the only link and is stretched over
 * the whole card, so the accessible name is exactly the visible title. The
 * cover is decorative (`alt=""`) because the title sits next to it.
 */
export default function CaseCard({
  title,
  to,
  index,
  meta = [],
  summary,
  facts = [],
  cover,
  layout = "row",
  headingLevel = 3,
  priority,
  cta = "Read case study",
  className,
}: CaseCardProps): JSX.Element {
  const Heading = `h${headingLevel}` as const;
  const metaItems = meta.filter(Boolean);
  const visibleFacts = facts.filter(({ value }) => Boolean(value));

  return (
    <article
      className={clsx(
        "case",
        layout === "stacked" && "case-stacked",
        className,
      )}
    >
      <figure className="cover">
        {cover ? (
          <img
            src={generateAssetTransformedUrl(cover, {
              width: 768,
              aspectRatio: COVER_RATIO,
            })}
            srcSet={coverSrcSet(cover)}
            sizes={
              layout === "stacked"
                ? "(min-width: 1024px) 380px, (min-width: 768px) 45vw, 100vw"
                : "(min-width: 1024px) 420px, (min-width: 768px) 45vw, 100vw"
            }
            alt=""
            width={768}
            height={480}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            fetchPriority={priority ? "high" : undefined}
          />
        ) : (
          <div className="cover-fallback">{title}</div>
        )}
      </figure>

      <div>
        {metaItems.length > 0 || index !== undefined ? (
          <p className="meta label">
            {index !== undefined ? (
              <b className="idx">{String(index).padStart(2, "0")}</b>
            ) : null}
            {metaItems.map((item, i) => (
              <span key={i.toString()}>{item}</span>
            ))}
          </p>
        ) : null}

        <Heading>
          <Link to={to} prefetch="intent">
            {title}
          </Link>
        </Heading>

        {summary ? <p className="sum">{summary}</p> : null}

        {visibleFacts.length > 0 ? (
          <dl className="facts">
            {visibleFacts.map(({ label, value }) => (
              <div key={label} className="contents">
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        ) : null}

        <span className="go" aria-hidden="true">
          {cta}
          <ArrowRight className="icon" />
        </span>
      </div>
    </article>
  );
}
