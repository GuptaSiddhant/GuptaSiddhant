import clsx from "clsx";

import type { BaseProps } from "@gs/types";

export default function Section({
  children,
  className,
  elementRef,
  ...props
}: BaseProps): JSX.Element {
  return (
    <section
      {...props}
      className={clsx(
        "relative",
        "w-full scroll-mt-header-height py-12 lg:py-20",
        "flex flex-col gap-10",
        className,
      )}
      ref={elementRef}
    >
      {children}
    </section>
  );
}

Section.Prose = SectionProse;

/** Reading measure (68ch), left-aligned on the page grid. */
export const proseWidth = clsx("w-full max-w-(--measure)");

function SectionProse({ className, ...props }: BaseProps): JSX.Element {
  return <Section {...props} className={clsx(proseWidth, className)} />;
}

export const proseReaderClassName = clsx("prose max-w-full!");
