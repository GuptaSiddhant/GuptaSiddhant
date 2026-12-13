import { Check, Copy } from "lucide-react";

import useCopy from "@gs/hooks/useCopy";

export interface CopyButtonProps {
  /** The text that is copied. */
  children: string;
  className?: string;
  /** `text` shows "Copy" / "Copied" beside the icon; `icon` is icon-only. */
  variant?: "text" | "icon";
  /** Accessible name of an icon-only button. */
  label?: string;
  /** Visible text of a `text` button before copying (default "Copy"). */
  copyLabel?: string;
}

const RESET_AFTER_MS = 2000;

/**
 * Copies text to the clipboard. After copying, the icon swaps to a check for
 * 2 seconds and a polite status region announces "Copied" (WCAG 4.1.3).
 * Renders nothing where the clipboard is unavailable.
 */
export function CopyButton({
  children,
  className,
  variant = "icon",
  label = "Copy to clipboard",
  copyLabel = "Copy",
}: CopyButtonProps): JSX.Element | null {
  const [copied, copy, isAvailable] = useCopy(children, RESET_AFTER_MS);

  if (!children || !isAvailable) {
    return null;
  }

  const Icon = copied ? Check : Copy;

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className={className}
        aria-label={variant === "icon" ? label : undefined}
      >
        <Icon className="icon" aria-hidden="true" />
        {variant === "text" ? (
          <span>{copied ? "Copied" : copyLabel}</span>
        ) : null}
      </button>
      <span role="status" className="visually-hidden">
        {copied ? "Copied" : ""}
      </span>
    </>
  );
}
