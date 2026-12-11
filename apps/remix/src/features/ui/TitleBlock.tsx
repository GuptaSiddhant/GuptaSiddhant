import clsx from "clsx";
import { type ReactNode } from "react";

import Badge from "./Badge";

export interface TitleBlockRow {
  label: string;
  value: ReactNode;
}

export interface TitleBlockProps {
  /** Accessible name and visible heading of the block. */
  label?: string;
  /** Status badge, e.g. "Accenture · Helsinki". One per view at most. */
  badge?: ReactNode;
  rows: TitleBlockRow[];
  footer?: ReactNode;
  className?: string;
}

/**
 * The hero "title block": like the title block of a drawing, it states role,
 * experience, focus and stack as a definition list (spec 4.4). Rows without a
 * value are skipped, so it renders with any data missing.
 */
export default function TitleBlock({
  label = "At a glance",
  badge,
  rows,
  footer,
  className,
}: TitleBlockProps): JSX.Element {
  const visibleRows = rows.filter(({ value }) => Boolean(value));

  return (
    <aside aria-label={label} className={clsx("title-block", className)}>
      <div className="tb-head">
        <span className="label" aria-hidden="true">
          {label}
        </span>
        {badge ? <Badge>{badge}</Badge> : null}
      </div>
      {visibleRows.length > 0 ? (
        <dl>
          {visibleRows.map(({ label: rowLabel, value }) => (
            <div key={rowLabel}>
              <dt>{rowLabel}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {footer ? <div className="tb-foot">{footer}</div> : null}
    </aside>
  );
}
