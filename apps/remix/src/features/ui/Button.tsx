import clsx from "clsx";
import {
  type ComponentPropsWithoutRef,
  type ForwardedRef,
  forwardRef,
} from "react";
import {
  Minimize as FullscreenExitIcon,
  Maximize as FullscreenEnterIcon,
} from "lucide-react";
import {
  Button as AriaButton,
  type ButtonProps as AriaButtonProps,
  Link as AriaLink,
  type LinkProps as AriaLinkProps,
} from "react-aria-components";

import type useFullscreen from "../hooks/useFullscreen";

export { CopyButton } from "./CopyButton";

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
    <Button {...props} className={clsx("btn btn-primary", props.className)} />
  );
}

export function SecondaryButton(props: ButtonProps): JSX.Element | null {
  return (
    <Button {...props} className={clsx("btn btn-secondary", props.className)} />
  );
}

export type ButtonVariant = "primary" | "secondary" | "ghost" | "icon";

const variantClassName: Record<ButtonVariant, string> = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  ghost: "btn-ghost",
  icon: "btn-icon",
};

/** Class names of a button; also used to dress a link as a button. */
export function buttonClassName(
  variant: ButtonVariant = "secondary",
  className?: string,
): string {
  return clsx("btn", variantClassName[variant], className);
}

export interface ActionButtonProps extends Omit<AriaButtonProps, "className"> {
  variant?: ButtonVariant;
  className?: string;
}

/**
 * Button (spec 4.8) built on React Aria: 44px target, press and focus handled
 * for mouse, keyboard and touch. Styled through `data-pressed` and
 * `data-disabled`.
 */
export function ActionButton({
  variant = "secondary",
  className,
  ...props
}: ActionButtonProps): JSX.Element {
  return (
    <AriaButton {...props} className={buttonClassName(variant, className)} />
  );
}

export interface ButtonLinkProps extends Omit<AriaLinkProps, "className"> {
  variant?: ButtonVariant;
  className?: string;
}

/** A link that looks like a button (navigation, downloads, mailto). */
export function ButtonLink({
  variant = "secondary",
  className,
  ...props
}: ButtonLinkProps): JSX.Element {
  return (
    <AriaLink {...props} className={buttonClassName(variant, className)} />
  );
}

export const fabClassName = clsx(
  "btn btn-secondary btn-icon fixed z-popover size-11 border-line-strong bg-surface p-0 shadow-2 text-text-muted hover:text-text",
);
export const fabBottomLeftClassName = clsx(fabClassName, "bottom-4 left-4");

export function FAB(props: ButtonProps): JSX.Element | null {
  return <Button {...props} className={clsx(props.className, fabClassName)} />;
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
