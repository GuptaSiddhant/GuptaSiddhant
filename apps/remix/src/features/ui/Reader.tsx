import clsx from "clsx";

import { proseReaderClassName } from "./Section";

export interface ReaderProps {
  id?: string;
  children?: React.ReactNode;
  className?: string;

  /** Table of contents. A closed disclosure below 1024px, sticky margin above. */
  leftColumn?: React.ReactNode;
  rightColumn?: React.ReactNode;
}

/**
 * Reading layout: a margin column (table of contents) beside the prose from
 * 1024px, a single column below. The prose measure is capped at 68ch.
 */
export default function Reader({
  children,
  id,
  className = proseReaderClassName,
  leftColumn,
  rightColumn,
}: ReaderProps): JSX.Element | null {
  if (!children) {
    return null;
  }

  return (
    <section
      id={id}
      className={clsx(
        "relative grid w-full grid-cols-1 gap-6 py-6",
        leftColumn ? "lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-x-12" : null,
      )}
    >
      {leftColumn ? (
        <div className="min-w-0 text-sm lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-auto">
          {leftColumn}
        </div>
      ) : null}

      <div className={clsx(className, "min-w-0")}>{children}</div>

      {rightColumn ? (
        <div className="min-w-0 text-sm">{rightColumn}</div>
      ) : null}
    </section>
  );
}
