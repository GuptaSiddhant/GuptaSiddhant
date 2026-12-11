import clsx from "clsx";
import { Menu, X } from "lucide-react";
import { useEffect, useId, useState } from "react";

import { NavLink } from "react-router";

import { useSearch } from "@gs/search";
import SearchButton from "@gs/search/SearchButton";
import ThemeToggleButton from "@gs/theme/ThemeToggleButton";

import { internalNavigationLinks } from "./useNavigationLinks";

const iconButtonClassName =
  "flex-center size-10 rounded-md text-text-muted hover:bg-surface-2 hover:text-text";

/**
 * Primary navigation: a `<nav>` landmark with a plain list of links. Below the
 * `md` breakpoint the list collapses behind a disclosure button
 * (`aria-expanded` / `aria-controls`); the current page is `aria-current`.
 */
export default function Navigation(): JSX.Element {
  const listId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const { toggleSearchOpen } = useSearch();

  // Close on Escape.
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <div className="flex items-center gap-1">
      <nav aria-label="Main" className="md:order-first">
        <button
          type="button"
          className={clsx(iconButtonClassName, "md:hidden")}
          aria-expanded={isOpen}
          aria-controls={listId}
          aria-label="Menu"
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>

        <ul
          id={listId}
          className={clsx(
            "items-center gap-1",
            // Mobile: a panel under the header. Desktop: inline.
            "max-md:absolute max-md:inset-x-0 max-md:top-full max-md:flex-col max-md:items-stretch max-md:border-b max-md:bg-canvas max-md:p-[var(--gutter)] max-md:shadow-md",
            isOpen ? "max-md:flex" : "max-md:hidden",
            "md:flex",
          )}
        >
          {internalNavigationLinks.map(({ id, to, children }) => (
            <li key={id}>
              <NavLink
                to={to!}
                prefetch="intent"
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  clsx(
                    "block rounded-md px-3 py-2 text-base font-medium",
                    isActive
                      ? "bg-surface-2 text-text"
                      : "text-text-muted hover:bg-surface-2 hover:text-text",
                  )
                }
              >
                {children}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <button
        type="button"
        className={iconButtonClassName}
        aria-label="Search"
        onClick={toggleSearchOpen}
      >
        <SearchButton />
      </button>

      <ThemeToggleButton />
    </div>
  );
}
