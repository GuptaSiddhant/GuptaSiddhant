import clsx from "clsx";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  Button,
  Dialog,
  DialogTrigger,
  Popover as AriaPopover,
} from "react-aria-components";

import useStableCallback from "@gs/hooks/useStableCallback";
import invariant from "@gs/utils/invariant";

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
  "rounded-md border border-line-strong bg-surface text-text shadow-lg",
  "z-popover max-h-screen-main overflow-y-auto outline-hidden",
);

/**
 * A button that opens a popover dialog (React Aria Components): focus is
 * moved in and restored, Escape and outside click close it, and the dialog is
 * announced to assistive technology.
 */
export default function Popover({
  children,
  content,
  className,
  title,
}: PopoverProps): JSX.Element | null {
  const [isOpen, setIsOpen] = useState(false);
  const initialFocusRef = useRef<HTMLElement>(null);
  const closePopover = useStableCallback(() => setIsOpen(false));

  useEffect(() => {
    if (isOpen) {
      initialFocusRef.current?.focus();
    }
  }, [isOpen]);

  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={setIsOpen}>
      <Button
        className={clsx("gap-2 flex-center", className)}
        aria-label={title}
      >
        {typeof children === "function"
          ? children({ isOpen, closePopover })
          : children}
      </Button>
      <AriaPopover className={popoverClassName}>
        <Dialog aria-label={title ?? "Dialog"} className="outline-hidden">
          <PopoverContext.Provider
            value={{ closePopover, initialFocusRef, isOpen }}
          >
            {content}
          </PopoverContext.Provider>
        </Dialog>
      </AriaPopover>
    </DialogTrigger>
  );
}

export function usePopoverContext<
  T extends HTMLElement = HTMLButtonElement,
>(): PopoverContextValue<T> {
  const context = useContext(PopoverContext);
  invariant(context, "PopoverContext must be used within a Popover");

  return context;
}
