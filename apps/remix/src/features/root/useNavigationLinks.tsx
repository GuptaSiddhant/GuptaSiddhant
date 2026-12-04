import { type AboutInfo } from "@gs/models/about-info.model";
import { useSearch } from "@gs/search";
import type { ThemeName } from "@gs/theme";
import type { NavigationLinkProps } from "@gs/types";

import type { NavigationRemoteConfig } from "./service.server";
import useRootData from "./useRootData";

export interface UseNavigationLinksProps {
  about: AboutInfo;
  navigationRemoteConfig: NavigationRemoteConfig;
  isAuthenticated: boolean;
  /** Manual theme choice; `undefined` follows the OS preference. */
  themeName?: ThemeName;
}

/** Primary navigation (pages of the site). */
export const internalNavigationLinks: NavigationLinkProps[] = [
  { id: "about", to: "/about", children: "About", shortcut: ["Shift", "A"] },
  {
    id: "projects",
    to: "/projects",
    children: "Projects",
    shortcut: ["Shift", "P"],
  },
  { id: "blog", to: "/blog", children: "Blog", shortcut: ["Shift", "B"] },
];

/** Contact and social links (shown in the footer). */
export function getExternalLinks(
  link: Partial<AboutInfo["link"]> = {},
): NavigationLinkProps[] {
  const { email, github, linkedin } = link ?? {};
  const links: NavigationLinkProps[] = [];

  if (github) {
    links.push({
      id: "GitHub",
      to: github,
      children: "GitHub",
      shortcut: ["Shift", "G"],
    });
  }

  if (linkedin) {
    links.push({
      id: "LinkedIn",
      to: linkedin,
      children: "LinkedIn",
      shortcut: ["Shift", "L"],
    });
  }

  if (email) {
    links.push({
      id: "Contact",
      to: email.includes("mailto") ? email : `mailto:${email}`,
      children: "Email",
      shortcut: ["Shift", "C"],
    });
  }

  return links;
}

/** Everything that has a keyboard shortcut, in one list. */
export default function useNavigationLinks(): NavigationLinkProps[] {
  const { toggleSearchOpen } = useSearch();
  const { about } = useRootData();

  return [
    ...internalNavigationLinks,
    ...getExternalLinks(about?.link),
    {
      id: "Search",
      onClick: toggleSearchOpen,
      children: "Search",
      shortcut: ["Meta", "K"],
    },
  ];
}
