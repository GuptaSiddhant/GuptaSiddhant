import clsx from "clsx";

import { Link } from "react-router";

export interface FilterOption {
  label: string;
  to: string;
  count?: number;
  current?: boolean;
}

/**
 * Segmented control built from links (spec 4.16): it works without
 * JavaScript, and the current option is marked with `aria-current`.
 */
export default function Filter({
  label,
  options,
  className,
}: {
  /** Accessible name of the navigation, e.g. "Filter work". */
  label: string;
  options: FilterOption[];
  className?: string;
}): JSX.Element {
  return (
    <nav aria-label={label} className={clsx("filter", className)}>
      {options.map(({ label: text, to, count, current }) => (
        <Link
          key={to}
          to={to}
          preventScrollReset
          aria-current={current ? "true" : undefined}
        >
          {text}
          {count !== undefined ? <span className="count">{count}</span> : null}
        </Link>
      ))}
    </nav>
  );
}
