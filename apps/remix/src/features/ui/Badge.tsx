import clsx from "clsx";
import { type ComponentPropsWithoutRef } from "react";

/** Status badge (spec 4.7): accent on accent-subtle with a dot. One per view. */
export default function Badge({
  className,
  ...props
}: ComponentPropsWithoutRef<"span">): JSX.Element {
  return <span {...props} className={clsx("badge", className)} />;
}
