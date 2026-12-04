import clsx from "clsx";
import {
  Button,
  Menu as AriaMenu,
  MenuItem,
  MenuTrigger,
  Popover,
} from "react-aria-components";
import { createPath } from "react-router";

import type { To } from "@gs/types";

export interface MenuProps {
  /** Classes for the trigger button. */
  className?: string;
  /** Trigger content (usually an icon). */
  children?: React.ReactNode;
  actions: MenuActionProps[];
  header?: React.ReactNode;
  footer?: React.ReactNode;
  /** Accessible name of the trigger and of the menu. */
  label?: string;
}

export type MenuActionProps = {
  id: string;
  children: React.ReactNode;
} & ({ to: To } | { onSelect: () => void });

const menuItemClassName = clsx(
  "block cursor-pointer px-4 py-2 text-text-muted outline-hidden",
  "data-[focused]:bg-surface-3 data-[focused]:text-text",
  "data-[focus-visible]:outline-(--focus-ring-width) data-[focus-visible]:-outline-offset-2 data-[focus-visible]:outline-focus",
);

/**
 * A menu button built on React Aria Components: keyboard (arrows, Home/End,
 * type-ahead, Escape), focus management and touch all come from the library.
 */
export default function Menu({
  className,
  children,
  actions,
  header,
  footer,
  label = "Menu",
}: MenuProps): JSX.Element | null {
  return (
    <MenuTrigger>
      <Button className={className} aria-label={label}>
        {children}
      </Button>
      <Popover
        placement="bottom end"
        className={clsx(
          "rounded-md border border-line-strong bg-surface text-text shadow-lg",
          "z-popover max-h-screen-main min-w-48 overflow-y-auto",
        )}
      >
        {header}

        <AriaMenu
          aria-label={label}
          className="py-2 whitespace-nowrap outline-hidden"
        >
          {actions.map((action) =>
            "to" in action ? (
              <MenuItem
                key={action.id}
                id={action.id}
                href={
                  typeof action.to === "string"
                    ? action.to
                    : createPath(action.to)
                }
                className={menuItemClassName}
              >
                {action.children}
              </MenuItem>
            ) : (
              <MenuItem
                key={action.id}
                id={action.id}
                onAction={action.onSelect}
                className={menuItemClassName}
              >
                {action.children}
              </MenuItem>
            ),
          )}
        </AriaMenu>

        {footer}
      </Popover>
    </MenuTrigger>
  );
}
