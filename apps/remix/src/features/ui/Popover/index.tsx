import clsx from "clsx";
import { createContext, useContext, useEffect, useRef, useState } from "react";

import useFocusTrap from "@gs/hooks/useFocusTrap";
import useStableCallback from "@gs/hooks/useStableCallback";
import invariant from "@gs/utils/invariant";

import {
  FloatingPanel,
  type DismissReason,
  useDismiss,
  useFloatingPosition,
} from "../floating";

interface PopoverContextValue<T extends HTMLElement> {
  isOpen: boolean;
  closePopover: () => void;
  initialFocusRef: React.RefObject<T>;
}

// oxlint-disable-next-line typescript/no-explicit-any -- Defined in usePopoverContext
const PopoverContext = createContext<PopoverContextValue<any> | undefined>(
  undefined,
);

export interface PopoverProps {
  children:
    | React.ReactNode
    | ((props: {
        isOpen: boolean;
        closePopover: () => void;
      }) => React.ReactNode);
  className?: string;
  title?: string;
  content: React.ReactNode;
}

const popoverClassName = clsx(
  "rounded border border-solid border-gray-500 bg-primary dark:bg-tertiary",
  "block overflow-y-auto shadow-lg outline-none",
  "fixed z-popover max-h-screen-main [&[hidden]]:hidden",
);

export default function Popover({
  children,
  content,
  className,
  title,
}: PopoverProps): JSX.Element | null {
  const {
    isOpen,
    closePopover,
    toggleIsPopoverOpen,
    targetButtonRef,
    initialFocusRef,
    popoverRef,
  } = usePopover();
  const position = useFloatingPosition(isOpen, targetButtonRef, popoverRef);

  return (
    <>
      <button
        ref={targetButtonRef}
        type="button"
        className={clsx("gap-2 flex-center", className)}
        title={title}
        onClick={toggleIsPopoverOpen}
      >
        {typeof children === "function"
          ? children({ isOpen, closePopover })
          : children}
      </button>
      <FloatingPanel
        panelRef={popoverRef}
        hidden={!isOpen}
        style={position}
        className={popoverClassName}
      >
        <PopoverContext.Provider
          value={{ closePopover, initialFocusRef, isOpen }}
        >
          {content}
        </PopoverContext.Provider>
      </FloatingPanel>
    </>
  );
}

function usePopover() {
  const [isOpen, setIsOpen] = useState(false);

  const popoverRef = useFocusTrap(!isOpen);
  const targetButtonRef = useRef<HTMLButtonElement>(null);
  const initialFocusRef = useRef<HTMLElement>(null);

  const toggleIsPopoverOpen = useStableCallback(() =>
    setIsOpen((open) => !open),
  );

  const closePopover = useStableCallback(() => {
    setIsOpen(false);
    targetButtonRef.current?.focus();
  });

  useEffect(() => {
    if (isOpen) {
      initialFocusRef.current?.focus();
    }
  }, [isOpen]);

  useDismiss(isOpen, targetButtonRef, popoverRef, (reason: DismissReason) => {
    if (reason === "escape") {
      closePopover();
    } else {
      setIsOpen(false);
    }
  });

  return {
    isOpen,
    closePopover,
    toggleIsPopoverOpen,
    popoverRef,
    targetButtonRef,
    initialFocusRef,
  };
}

export function usePopoverContext<
  T extends HTMLElement = HTMLButtonElement,
>(): PopoverContextValue<T> {
  const context = useContext(PopoverContext);
  invariant(context, "PopoverContext must be used within a Popover");

  return context;
}
