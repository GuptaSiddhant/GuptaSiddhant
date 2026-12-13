import { type AboutInfo } from "@gs/models/about-info.model";
import { useSearch } from "@gs/search";
import type { ThemeName } from "@gs/theme";
import type { NavigationLinkProps } from "@gs/types";

import type { NavigationRemoteConfig } from "./service.server";

export interface UseNavigationLinksProps {
  about: AboutInfo;
  navigationRemoteConfig: NavigationRemoteConfig;
  isAuthenticated: boolean;
  /** Manual theme choice; `undefined` follows the OS preference. */
  themeName?: ThemeName;
  /**
   * Writing joins the primary navigation only when there are at least
   * three posts from the last 24 months (derived in the root loader).
   */
  showWritingInNav?: boolean;
}

/*
 * TODO(phase-2): the design renames the routes (/projects -> /work,
 * /about -> /experience, /blog -> /writing, plus a /contact page). Phase 1 only
 * changes the labels and keeps the current hrefs.
 */
const workLink: NavigationLinkProps = {
  id: "work",
  to: "/projects",
  children: "Work",
};
const experienceLink: NavigationLinkProps = {
  id: "experience",
  to: "/about",
  children: "Experience",
};
const writingLink: NavigationLinkProps = {
  id: "writing",
  to: "/blog",
  children: "Writing",
};
/** TODO(phase-2): link to /contact. Until then it jumps to the CTA band. */
const contactLink: NavigationLinkProps = {
  id: "contact",
  to: "#contact",
  children: "Contact",
};

/** Every page of the site (used for the web manifest shortcuts and footer). */
export const internalNavigationLinks: NavigationLinkProps[] = [
  workLink,
  experienceLink,
  writingLink,
];

/** Primary navigation: Work, Experience, [Writing], Contact. */
export function getPrimaryNavigationLinks(
  showWriting = false,
): NavigationLinkProps[] {
  return [
    workLink,
    experienceLink,
    ...(showWriting ? [writingLink] : []),
    contactLink,
  ];
}

/** Contact and social links (shown in the footer). */
export function getExternalLinks(
  link: Partial<AboutInfo["link"]> = {},
): NavigationLinkProps[] {
  const { email, github, linkedin } = link ?? {};
  const links: NavigationLinkProps[] = [];

  if (github) {
    links.push({ id: "GitHub", to: github, children: "GitHub" });
  }

  if (linkedin) {
    links.push({ id: "LinkedIn", to: linkedin, children: "LinkedIn" });
  }

  if (email) {
    links.push({
      id: "Contact",
      to: email.includes("mailto") ? email : `mailto:${email}`,
      children: "Email",
    });
  }

  return links;
}

/**
 * The only keyboard shortcut is Cmd/Ctrl+K for search. It uses a modifier, so
 * it does not conflict with WCAG 2.1.4 (character key shortcuts).
 */
export default function useNavigationLinks(): NavigationLinkProps[] {
  const { toggleSearchOpen } = useSearch();

  return [
    {
      id: "Search",
      onClick: toggleSearchOpen,
      children: "Search",
      shortcut: ["Meta", "K"],
    },
    {
      id: "SearchCtrl",
      onClick: toggleSearchOpen,
      children: "Search",
      shortcut: ["Ctrl", "K"],
    },
  ];
}
