import clsx from "clsx";

import { CopyButton } from "./CopyButton";

export interface TerminalChipProps {
  command: string;
  className?: string;
}

/**
 * A dark, fixed-colour chip that shows a shell command with a copy button
 * (spec 4.4). The `$` prompt is decorative and not selectable.
 */
export default function TerminalChip({
  command,
  className,
}: TerminalChipProps) {
  return (
    <div className={clsx("terminal", className)}>
      <span className="prompt" aria-hidden="true">
        $
      </span>
      <code>{command}</code>
      <CopyButton label={`Copy command: ${command}`}>{command}</CopyButton>
    </div>
  );
}
