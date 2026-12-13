import { ArrowUpRight } from "lucide-react";

/** Decorative arrow: the link text itself says where the link goes. */
export function ExternalLinkIcon(): JSX.Element {
  return (
    <ArrowUpRight
      aria-hidden="true"
      className="ml-0.5 inline-block align-text-bottom"
      size="1em"
    />
  );
}
