import clsx from "clsx";
import {
  type ComponentPropsWithoutRef,
  type ForwardedRef,
  forwardRef,
} from "react";
import {
  Copy as CopyIcon,
  Minimize as FullscreenExitIcon,
  Maximize as FullscreenEnterIcon,
} from "lucide-react";

import useCopy from "@gs/hooks/useCopy";

import type useFullscreen from "../hooks/useFullscreen";

export type ButtonProps = ComponentPropsWithoutRef<"button"> & {
  buttonRef?: ForwardedRef<HTMLButtonElement> | null;
};

export default function Button({
  className,
  buttonRef,
  ...props
}: ButtonProps): JSX.Element {
  return (
    <button
      type="button"
      {...props}
      ref={buttonRef}
      className={clsx(
        "flex items-center gap-2",
        "cursor-pointer rounded-sm",
        className,
      )}
    />
  );
}

Button.Primary = PrimaryButton;
Button.Secondary = SecondaryButton;

export const ButtonWithRef = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<"button">
>(function ButtonWithRef(props, ref) {
  return <Button {...props} buttonRef={ref} />;
});

export function PrimaryButton(props: ButtonProps): JSX.Element | null {
  return (
    <Button
      {...props}
      className={clsx(
        props.className,
        "flex h-10 items-center px-4 disabled:cursor-not-allowed disabled:opacity-50 ",
        "bg-accent-solid text-on-accent hocus:enabled:opacity-90",
      )}
    />
  );
}

export function SecondaryButton(props: ButtonProps): JSX.Element | null {
  return (
    <Button
      {...props}
      className={clsx(
        props.className,
        "flex h-10 items-center px-4 disabled:cursor-not-allowed disabled:opacity-50 ",
        "disabled:bg-disabled/10 bg-secondary hocus:enabled:bg-tertiary ",
        "disabled:text-disabled/50 text-secondary hocus:enabled:text-tertiary",
      )}
    />
  );
}

export const fabClassName = clsx(
  "bg-surface text-text-muted shadow-md border border-line hocus:text-text p-2 text-sm rounded-md z-popover fixed m-1",
);
export const fabBottomLeftClassName = clsx(
  fabClassName,
  "bottom-4 left-4 rounded-bl-xl",
);

export function FAB(props: ButtonProps): JSX.Element | null {
  return <Button {...props} className={clsx(props.className, fabClassName)} />;
}

export function CopyButton({
  children,
  className,
}: {
  children: string;
  className?: string;
}): JSX.Element | null {
  const [copied, copy, isAvailable] = useCopy(children);

  if (!children) {
    return null;
  }

  return isAvailable ? (
    <Button
      title={copied ? "Copied to clipboard" : "Click to copy"}
      aria-label={copied ? "Copied to clipboard" : "Copy to clipboard"}
      onClick={copy}
      className={clsx(className, "select-none")}
    >
      {copied ? "✅" : <CopyIcon size="1em" aria-hidden="true" />}
    </Button>
  ) : null;
}

export function FullscreenButton({
  isFullscreen,
  isFullscreenEnabled,
  toggleFullscreen,
}: ReturnType<typeof useFullscreen>): JSX.Element | null {
  if (!isFullscreenEnabled) {
    return null;
  }

  return (
    <Button
      title={isFullscreen ? "Exit fullscreen" : "Go fullscreen"}
      aria-label={isFullscreen ? "Exit fullscreen" : "Go fullscreen"}
      onClick={(e) => {
        e.preventDefault();
        toggleFullscreen();
      }}
    >
      {isFullscreen ? <FullscreenExitIcon /> : <FullscreenEnterIcon />}
    </Button>
  );
}
