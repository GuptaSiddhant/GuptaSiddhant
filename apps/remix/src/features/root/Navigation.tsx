import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button, Dialog, DialogTrigger, Popover } from "react-aria-components";

import { NavLink, useLocation } from "react-router";

import SearchButton from "@gs/search/SearchButton";
import ThemeToggleButton from "@gs/theme/ThemeToggleButton";
import type { NavigationLinkProps } from "@gs/types";

import { getPrimaryNavigationLinks } from "./useNavigationLinks";
import useRootData from "./useRootData";

/** True when `to` is the current page or one of its children. */
export function isCurrentPath(pathname: string, to: string): boolean {
  return pathname === to || pathname.startsWith(`${to}/`);
}

function NavItems({
  links,
  onNavigate,
}: {
  links: NavigationLinkProps[];
  onNavigate?: () => void;
}): JSX.Element {
  const { pathname } = useLocation();

  return (
    <ul>
      {links.map(({ id, to, children }) => {
        const href = String(to);

        return (
          <li key={id}>
            {href.startsWith("#") ? (
              // In-page target (the CTA band at the end of every page).
              <a href={href} onClick={onNavigate}>
                {children}
              </a>
            ) : (
              <NavLink
                to={href}
                prefetch="intent"
                onClick={onNavigate}
                aria-current={
                  isCurrentPath(pathname, href) ? "page" : undefined
                }
              >
                {children}
              </NavLink>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Primary navigation (spec 4.2): a `nav > ul > li > a` list, `aria-current`
 * on the current section (so /projects/:id marks Work). From 768px it sits
 * in the header row. Below that the links move into a React Aria popover
 * opened by a menu button, which works with touch, keyboard and screen
 * readers; the button is the last of the header tools.
 */
export default function Navigation(): JSX.Element {
  const { showWritingInNav } = useRootData();
  const links = getPrimaryNavigationLinks(showWritingInNav);
  const [isOpen, setIsOpen] = useState(false);
  const { pathname } = useLocation();

  // Close on navigation, and when the viewport grows to the desktop layout.
  useEffect(() => setIsOpen(false), [pathname]);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 48rem)");
    const onChange = () => query.matches && setIsOpen(false);
    query.addEventListener("change", onChange);

    return () => query.removeEventListener("change", onChange);
  }, []);

  return (
    <>
      <nav aria-label="Main" className="primary-nav">
        <NavItems links={links} />
      </nav>

      <div className="header-tools">
        <SearchButton />
        <ThemeToggleButton />

        <DialogTrigger isOpen={isOpen} onOpenChange={setIsOpen}>
          <Button className="btn btn-icon menu-btn" aria-label="Menu">
            {isOpen ? (
              <X className="icon" aria-hidden="true" />
            ) : (
              <Menu className="icon" aria-hidden="true" />
            )}
          </Button>
          <Popover placement="bottom end" offset={4} className="menu-popover">
            <Dialog aria-label="Main menu" className="outline-hidden">
              <nav aria-label="Main">
                <NavItems links={links} onNavigate={() => setIsOpen(false)} />
              </nav>
            </Dialog>
          </Popover>
        </DialogTrigger>
      </div>
    </>
  );
}
