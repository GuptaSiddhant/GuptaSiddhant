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
 * Primary navigation (spec 4.2): a plain `nav > ul > li > a` list that is
 * always in the markup, so it works without JavaScript and needs no menu
 * button. From 768px it sits in the header row; below that it is the second
 * row of the header (brand and tools above, links below), so there is nothing
 * to open and nothing that can fail to open on touch. `aria-current` marks
 * the current section (so /work/:id marks Work).
 */
export default function Navigation(): JSX.Element {
  const { showWritingInNav } = useRootData();
  const links = getPrimaryNavigationLinks(showWritingInNav);

  return (
    <>
      <nav aria-label="Primary" className="primary-nav">
        <NavItems links={links} />
      </nav>

      <div className="header-tools">
        <SearchButton />
        <ThemeToggleButton />
      </div>
    </>
  );
}
