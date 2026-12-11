import clsx from "clsx";
import { Children, type ComponentPropsWithoutRef } from "react";

import type { BaseProps } from "@gs/types";
import { generateHeadingId, getTextContent } from "@gs/utils/mdx";

const commonHeadingClassName = clsx("!m-0");

export interface HeadingProps extends BaseProps {
  link?: boolean;
  headingRef?: React.Ref<HTMLHeadingElement>;
}

export function H1(props: HeadingProps) {
  return (
    <HeadingWrapper {...props} headingClassName={clsx("text-h1")} as="h1" />
  );
}

export function H2({ ...props }: HeadingProps) {
  return (
    <HeadingWrapper
      {...props}
      headingClassName={clsx("text-h2 pt-12 pb-6")}
      as="h2"
    />
  );
}

export function H3(props: HeadingProps) {
  return (
    <HeadingWrapper
      {...props}
      headingClassName={clsx("text-h3 pt-8 pb-4 font-semibold font-sans")}
      as="h3"
    />
  );
}

export function H4(props: HeadingProps) {
  return (
    <HeadingWrapper
      {...props}
      headingClassName={clsx(
        "text-lg leading-snug pt-6 pb-2 font-semibold font-sans",
      )}
      as="h4"
    />
  );
}

export function H5(props: HeadingProps) {
  return (
    <HeadingWrapper
      {...props}
      headingClassName={clsx(
        "text-base leading-snug py-2 font-semibold font-sans",
      )}
      as="h5"
    />
  );
}

export function H6(props: HeadingProps) {
  return (
    <HeadingWrapper
      {...props}
      headingClassName={clsx(
        "text-base leading-snug py-1 font-semibold font-sans",
      )}
      as="h6"
    />
  );
}

/** Mono eyebrow label above a heading (spec 3.3, `label`). */
export function Caption({ className, ...props }: BaseProps): JSX.Element {
  return <span {...props} className={clsx("label", className)} />;
}

export function SubHeading(props: HeadingProps) {
  return (
    <p
      {...props}
      className={clsx("text-lede text-text-muted", commonHeadingClassName)}
    />
  );
}

export function Paragraph({
  children,
  ...props
}: ComponentPropsWithoutRef<"p">): JSX.Element {
  const exceptionTypeNames = ["img", "pre", "figure"];

  if (Children.count(children) === 1) {
    // oxlint-disable-next-line typescript/no-explicit-any -- Complex
    const onlyChild: any = Children.toArray(children)[0];
    const typeName: string = onlyChild?.type?.name;

    if (exceptionTypeNames.includes(String(typeName).toLowerCase())) {
      return <>{children}</>;
    }
  }

  return <p {...props}>{children}</p>;
}

function HeadingWrapper({
  id,
  children,
  className,
  as: Component = "h1",
  link = false,
  headingClassName,
  headingRef,
  ...props
}: ComponentPropsWithoutRef<"h1"> & {
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  link?: boolean;
  headingClassName?: string;
  headingRef?: React.Ref<HTMLHeadingElement>;
}): JSX.Element | null {
  const uid = id || generateHeadingId(children);

  return (
    <Component
      {...props}
      ref={headingRef}
      id={uid}
      className={clsx(
        headingClassName,
        commonHeadingClassName,
        className,
        link && "scroll-mt-8",
      )}
    >
      {children}
      {link ? (
        // The heading text is not a link; a "#" appears on hover and focus.
        <a
          href={`#${uid}`}
          className="heading-anchor"
          aria-label={`Link to section: ${getTextContent(children) || uid}`}
        >
          #
        </a>
      ) : null}
    </Component>
  );
}
