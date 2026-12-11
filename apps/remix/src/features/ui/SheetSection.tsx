import { ArrowRight, ArrowUpRight } from "lucide-react";
import { type ReactNode, useId } from "react";

import { Link } from "react-router";

/**
 * A "sheet" section (spec 2): a mono label in the margin column (not a
 * heading) and the body in the other columns. `heading` names the section.
 */
export default function SheetSection({
  index,
  label,
  heading,
  hideHeading,
  more,
  children,
}: {
  index: string;
  label: string;
  heading: string;
  hideHeading?: boolean;
  /** `external` shows the ↗ icon for a link that leaves the site. */
  more?: { to: string; label: string; external?: boolean };
  children: ReactNode;
}): JSX.Element {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="section">
      <div className="sheet">
        <div className="margin">
          <span className="label">
            <b>{index}</b> — {label}
          </span>
        </div>
        <div className="body">
          {hideHeading ? (
            <h2 id={headingId} className="sr-only">
              {heading}
            </h2>
          ) : (
            <div className="section-head">
              <h2 id={headingId}>{heading}</h2>
              {more ? (
                <Link
                  to={more.to}
                  prefetch="intent"
                  className="link-arrow more"
                >
                  {more.label}
                  {more.external ? (
                    <ArrowUpRight className="icon ne" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="icon" aria-hidden="true" />
                  )}
                </Link>
              ) : null}
            </div>
          )}
          {children}
        </div>
      </div>
    </section>
  );
}
