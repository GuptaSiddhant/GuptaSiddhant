import clsx from "clsx";
import { RiCloseCircleLine as CloseIcon } from "@remixicon/react";
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import { Link, useLocation } from "react-router";

import type { To } from "@gs/types";

import {
  FloatingPanel,
  type DismissReason,
  useDismiss,
  useFloatingPosition,
} from "./floating";

export interface MenuProps {
  className?: string;
  children?: React.ReactNode;
  actions: MenuActionProps[];
  header?: React.ReactNode;
  footer?: React.ReactNode;
}

export type MenuActionProps = {
  id: string;
  children: React.ReactNode;
} & (
  | { to: To }
  | { onSelect: (event: ReactMouseEvent<HTMLButtonElement>) => void }
);

const ITEM_SELECTOR = "a[href], button:not([disabled])";

const actionClassName = clsx(
  "block w-full cursor-pointer select-none px-4 py-2 text-left text-secondary outline-none",
  "hover:bg-blue-200 focus-visible:bg-blue-200 dark:hover:bg-blue-800 dark:focus-visible:bg-blue-800",
  "hover:text-primary focus-visible:text-primary",
);

function getItems(root: HTMLElement | null): HTMLElement[] {
  return root
    ? Array.from(root.querySelectorAll<HTMLElement>(ITEM_SELECTOR))
    : [];
}

/**
 * Disclosure-style menu: a button toggles a positioned list of links and
 * buttons. Escape, outside press, route change and selection close it.
 */
export default function Menu({
  className,
  children,
  actions,
  header,
  footer,
}: MenuProps): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  const anchorRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const pendingFocusRef = useRef<"first" | "last" | null>(null);
  const position = useFloatingPosition(isOpen, anchorRef, panelRef);

  // Close on any navigation, including hash links and back/forward.
  const { key: locationKey } = useLocation();
  const [lastLocationKey, setLastLocationKey] = useState(locationKey);
  if (lastLocationKey !== locationKey) {
    setLastLocationKey(locationKey);
    setIsOpen(false);
  }

  const close = useCallback((restoreFocus: boolean) => {
    setIsOpen(false);
    if (restoreFocus) {
      anchorRef.current?.focus();
    }
  }, []);

  useDismiss(isOpen, anchorRef, panelRef, (reason: DismissReason) =>
    close(reason === "escape"),
  );

  useEffect(() => {
    const edge = pendingFocusRef.current;
    if (!isOpen || !edge) {
      return;
    }

    pendingFocusRef.current = null;
    const items = getItems(panelRef.current);
    (edge === "first" ? items[0] : items[items.length - 1])?.focus();
  }, [isOpen]);

  const handleButtonKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
  ) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
      return;
    }

    event.preventDefault();
    const edge = event.key === "ArrowDown" ? "first" : "last";

    if (isOpen) {
      const items = getItems(panelRef.current);
      (edge === "first" ? items[0] : items[items.length - 1])?.focus();
    } else {
      pendingFocusRef.current = edge;
      setIsOpen(true);
    }
  };

  const handlePanelKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Tab") {
      // Leave the menu: close without trapping focus, and let Tab continue
      // from the trigger.
      close(true);
      return;
    }

    const items = getItems(panelRef.current);
    const index = items.indexOf(document.activeElement as HTMLElement);
    let next: HTMLElement | undefined;

    switch (event.key) {
      case "ArrowDown":
        next = items[(index + 1) % items.length];
        break;
      case "ArrowUp":
        next = items[index <= 0 ? items.length - 1 : index - 1];
        break;
      case "Home":
        next = items[0];
        break;
      case "End":
        next = items[items.length - 1];
        break;
      default:
        return;
    }

    event.preventDefault();
    next?.focus();
  };

  return (
    <>
      <button
        ref={anchorRef}
        type="button"
        className={className}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((open) => !open)}
        onKeyDown={handleButtonKeyDown}
      >
        {isOpen ? <CloseIcon aria-label="Close menu" /> : children}
      </button>

      <FloatingPanel
        id={panelId}
        panelRef={panelRef}
        hidden={!isOpen}
        style={position}
        onKeyDown={handlePanelKeyDown}
        className={clsx(
          "rounded border border-solid border-gray-500 bg-primary dark:bg-tertiary",
          "fixed z-popover block max-h-screen-main overflow-y-auto shadow-lg outline-none [&[hidden]]:hidden",
        )}
      >
        {header}

        <ul className="whitespace-nowrap py-2">
          {actions.map((action) => (
            <li key={action.id}>
              {"to" in action ? (
                <Link
                  to={action.to}
                  replace
                  className={actionClassName}
                  onClick={() => close(true)}
                >
                  {action.children}
                </Link>
              ) : (
                <button
                  type="button"
                  className={actionClassName}
                  onClick={(event) => {
                    action.onSelect(event);
                    close(true);
                  }}
                >
                  {action.children}
                </button>
              )}
            </li>
          ))}
        </ul>

        {footer}
      </FloatingPanel>
    </>
  );
}
