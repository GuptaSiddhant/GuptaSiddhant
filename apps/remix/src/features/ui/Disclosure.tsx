import clsx from "clsx";
import { ChevronDown } from "lucide-react";
import { type ReactNode } from "react";

/**
 * Native `details` disclosure (spec 4.16), 44px tall. There is nothing
 * interactive inside `summary`; works without JavaScript.
 */
export default function Disclosure({
  summary,
  children,
  className,
  open,
}: {
  summary: ReactNode;
  children: ReactNode;
  className?: string;
  open?: boolean;
}): JSX.Element {
  return (
    <details className={clsx("disclosure", className)} open={open}>
      <summary>
        {summary}
        <ChevronDown className="icon" aria-hidden="true" />
      </summary>
      {children}
    </details>
  );
}
