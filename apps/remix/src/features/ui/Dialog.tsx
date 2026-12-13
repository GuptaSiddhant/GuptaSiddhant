import clsx from "clsx";
import { useState } from "react";

import useBlockNativeScroll from "../hooks/useBlockNativeScroll";
import useFocusTrap from "../hooks/useFocusTrap";
import useStableCallback from "../hooks/useStableCallback";

export interface DialogProps {
  isOpen: boolean;
  closeDialog: () => void;
  dialogRef: React.RefObject<HTMLDialogElement | null>;
  children: React.ReactNode;
  id?: string;
  className?: string;
  onKeyDown?: (event: React.KeyboardEvent<HTMLDialogElement>) => void;
}

export default function Dialog({
  closeDialog,
  children,
  dialogRef,
  id,
  className,
  isOpen,
  onKeyDown,
}: DialogProps): JSX.Element | null {
  useBlockNativeScroll(!isOpen);

  const handleDialogClick = useStableCallback(
    (e: React.MouseEvent<HTMLDialogElement, MouseEvent>) => {
      if (e.currentTarget.tagName !== "DIALOG") {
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
      onClick={handleDialogClick}
      className={clsx(
        className,
        "animate-enter shadow-2 backdrop:bg-[rgb(15_17_21/0.5)]",
        "w-[calc(100vw-1.5rem)] max-w-[40rem] rounded-lg border border-line-strong lg:mt-[12vh] lg:mb-auto",
        "bg-surface text-text",
        isOpen ? "block" : "hidden",
      )}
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

export function useDialog(options: UseDialogOptions = {}) {
  const { initialOpen, onDialogClose, onDialogOpen } = options;

  const dialogRef = useFocusTrap<HTMLDialogElement>();
  const [isOpen, setIsOpen] = useState(Boolean(initialOpen));

  const openDialog = useStableCallback(() => {
    if (dialogRef.current?.open) {
      return;
    }

    dialogRef.current?.showModal();
    setIsOpen(true);
    onDialogOpen?.();
  });

  const closeDialog = useStableCallback(() => {
    dialogRef.current?.close();
    setIsOpen(false);
    onDialogClose?.();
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
