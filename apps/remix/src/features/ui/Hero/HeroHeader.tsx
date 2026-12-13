import clsx from "clsx";
import { type ReactElement, type ReactNode, useEffect, useRef } from "react";
import { ArrowLeft as BackIcon } from "lucide-react";

import { Link } from "react-router";

import { Caption, H1, SubHeading } from "@gs/ui/Text";

/** Page headers read best at about 46rem; the lede is capped at 44rem. */
const headerWidth = "w-full max-w-[46rem]";

export interface HeroHeaderProps {
  title: string;
  subtitle?: string;
  caption?: HeroHeaderCaptionType;
  children?: ReactNode;
}

export default function HeroHeader({
  caption,
  title,
  subtitle,
  children,
}: HeroHeaderProps): JSX.Element | null {
  const headingLinkRef = useRef<HTMLAnchorElement>(null);
  useEffect(() => headingLinkRef.current?.focus(), []);

  return (
    <header className={clsx("flex flex-col items-start gap-4", headerWidth)}>
      <HeroHeaderCaption caption={caption}>{children}</HeroHeaderCaption>
      <div className="flex flex-col gap-4">
        <Link
          to="#"
          ref={headingLinkRef}
          className="text-text no-underline outline-hidden"
        >
          <H1>{title}</H1>
        </Link>
        {subtitle ? <SubHeading>{subtitle}</SubHeading> : null}
      </div>
    </header>
  );
}

export type HeroHeaderCaptionType =
  | string
  | {
      label: string;
      to?: string;
      className?: string;
      icon?: HeroHeaderCaptionIconType;
    };

export function HeroHeaderCaption({
  caption,
  children,
}: {
  caption?: HeroHeaderCaptionType;
  children?: ReactNode;
}) {
  if (!caption) {
    return null;
  }

  if (typeof caption === "string") {
    return (
      <div className="flex w-full items-center justify-between gap-4">
        <Caption>{caption}</Caption>
        <div className="flex w-max items-center justify-end gap-4">
          {children}
        </div>
      </div>
    );
  }

  const isBack = caption.icon === "back";
  const className = clsx(
    caption.className,
    isBack ? "crumb" : "inline-flex items-center text-text-subtle no-underline",
  );

  const captionElement = caption.to ? (
    <Link to={caption.to} className={className}>
      {isBack ? <BackIcon className="icon" aria-hidden="true" /> : null}
      {isBack ? caption.label : <Caption>{caption.label}</Caption>}
    </Link>
  ) : (
    <Caption className={caption.className}>{caption.label}</Caption>
  );

  if (!children) {
    return captionElement;
  }

  return (
    <div className="flex w-full items-center justify-between">
      {captionElement}
      <div className="flex w-max items-center justify-end gap-4">
        {children}
      </div>
    </div>
  );
}

export type HeroHeaderCaptionIconType =
  | ReactElement
  | "back"
  | "hash"
  | "error";
