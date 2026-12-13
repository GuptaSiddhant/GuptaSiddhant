import clsx from "clsx";
import { useRef, useState } from "react";

import useBlockNativeScroll from "../hooks/useBlockNativeScroll";
import useFocusTrap from "../hooks/useFocusTrap";
import useStableCallback from "../hooks/useStableCallback";

export interface DialogProps {
  isOpen: boolean;
  closeDialog: () => void;
  dialogRef: React.RefObject<HTMLDialogElement | null>;
  children: React.ReactNode;
  id?: string;
  /** The dialog's accessible name. */
  label: string;
  className?: string;
  onKeyDown?: (event: React.KeyboardEvent<HTMLDialogElement>) => void;
}

/**
 * A modal built on the native `<dialog>` opened with `showModal()`: the page
 * behind is inert, Tab stays inside, Escape closes, and `useDialog` returns
 * focus to the control that opened it. Styled by `.modal` (components.css).
 */
export default function Dialog({
  closeDialog,
  children,
  dialogRef,
  id,
  label,
  className,
  isOpen,
  onKeyDown,
}: DialogProps): JSX.Element | null {
  useBlockNativeScroll(!isOpen);

  const handleDialogClick = useStableCallback(
    (e: React.MouseEvent<HTMLDialogElement, MouseEvent>) => {
      // Only clicks on the backdrop land on the <dialog> itself.
      if (e.target !== e.currentTarget) {
        return;
      }

      const rect = e.currentTarget.getBoundingClientRect();
      const clickedInDialog =
        rect.top <= e.clientY &&
        e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX &&
        e.clientX <= rect.left + rect.width;

      if (!clickedInDialog) {
        e.preventDefault();
        closeDialog();
      }
    },
  );

  const handleKeyDown = useStableCallback(
    (e: React.KeyboardEvent<HTMLDialogElement>) => {
      if (e.key === "Escape" && isOpen) {
        e.preventDefault();
        return closeDialog();
      }
      onKeyDown?.(e);
    },
  );

  return (
    <dialog
      id={id}
      ref={dialogRef}
      aria-label={label}
      onClick={handleDialogClick}
      // Escape on a native modal fires `cancel` first; keep state in sync.
      onCancel={(e) => {
        e.preventDefault();
        closeDialog();
      }}
      className={clsx("modal", className)}
      onKeyDown={handleKeyDown}
    >
      {children}
    </dialog>
  );
}

export interface UseDialogOptions {
  initialOpen?: boolean;
  onDialogOpen?: () => void;
  onDialogClose?: () => void;
}

/** True when the element can take focus again (still in the page, shown). */
function isFocusable(element: HTMLElement | null): element is HTMLElement {
  return Boolean(element?.isConnected && (element.checkVisibility?.() ?? true));
}

export function useDialog(options: UseDialogOptions = {}) {
  const { initialOpen, onDialogClose, onDialogOpen } = options;

  const dialogRef = useFocusTrap<HTMLDialogElement>();
  const [isOpen, setIsOpen] = useState(Boolean(initialOpen));
  const triggerRef = useRef<HTMLElement | null>(null);

  /**
   * Opens the modal. `trigger` is the control to return focus to on close;
   * without it the focused element is used (Safari does not focus a button
   * on click, so callers pass their own button).
   */
  const openDialog = useStableCallback((trigger?: HTMLElement | null) => {
    if (dialogRef.current?.open) {
      return;
    }

    const active = document.activeElement as HTMLElement | null;
    triggerRef.current =
      trigger ?? (active && active !== document.body ? active : null);

    dialogRef.current?.showModal();
    setIsOpen(true);
    onDialogOpen?.();
  });

  const closeDialog = useStableCallback(() => {
    const trigger = triggerRef.current;
    triggerRef.current = null;

    dialogRef.current?.close();
    setIsOpen(false);
    onDialogClose?.();

    if (isFocusable(trigger)) {
      trigger.focus();
    }
  });

  const toggleDialogOpen = useStableCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    return dialog.open ? closeDialog() : openDialog();
  });

  return {
    dialogRef,
    closeDialog,
    isOpen,
    openDialog,
    toggleDialogOpen,
  };
}
