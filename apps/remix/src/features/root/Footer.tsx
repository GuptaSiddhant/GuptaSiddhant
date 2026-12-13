import { ArrowUpRight } from "lucide-react";
import { type ReactNode } from "react";

import { Link } from "react-router";

import { SITE_ROLE } from "@gs/constants";
import TerminalChip from "@gs/ui/TerminalChip";

import {
  getExternalLinks,
  internalNavigationLinks,
} from "./useNavigationLinks";
import useRootData from "./useRootData";

function FooterLink({
  to,
  external,
  children,
}: {
  to: string;
  external?: boolean;
  children: ReactNode;
}): JSX.Element {
  if (external) {
    // External links open in the same tab and carry a decorative arrow.
    return (
      <a href={to}>
        {children}
        <ArrowUpRight className="icon" aria-hidden="true" />
      </a>
    );
  }

  return to.startsWith("mailto:") || to.endsWith(".pdf") ? (
    <a href={to}>{children}</a>
  ) : (
    <Link to={to} prefetch="intent">
      {children}
    </Link>
  );
}

/**
 * Site footer (spec 4.3): identity with the terminal command, a "Site" nav, an
 * "Elsewhere" nav and a colophon. Columns are headed by `h2` set as labels.
 */
export default function Footer(): JSX.Element {
  const { about } = useRootData();
  const name = about?.name || "Siddhant Gupta";
  const external = getExternalLinks(about?.link);
  const command = about?.terminalResume?.copyText;

  return (
    <footer className="site-footer">
      <div className="page-container">
        <div className="footer-grid">
          <div className="ident">
            <strong translate="no">{name}</strong>
            <span>{SITE_ROLE} · Helsinki, Finland</span>
            {command ? <TerminalChip command={command} /> : null}
          </div>

          <nav aria-label="Site">
            <h2 className="label">Site</h2>
            <ul>
              {internalNavigationLinks.map(({ id, to, children }) => (
                <li key={id}>
                  <FooterLink to={String(to)}>{children}</FooterLink>
                </li>
              ))}
              <li>
                <FooterLink to="/resume.pdf">Résumé (PDF)</FooterLink>
              </li>
            </ul>
          </nav>

          <nav aria-label="Elsewhere">
            <h2 className="label">Elsewhere</h2>
            <ul>
              {external.map(({ id, to, children }) => (
                <li key={id}>
                  <FooterLink
                    to={String(to)}
                    external={!String(to).startsWith("mailto:")}
                  >
                    {children}
                  </FooterLink>
                </li>
              ))}
              <li>
                <FooterLink to="/feed.xml">RSS</FooterLink>
              </li>
            </ul>
          </nav>
        </div>

        <p className="colophon">
          <span>
            &copy; {new Date().getFullYear()} <span translate="no">{name}</span>
          </span>
          <span>
            Set in Geist &amp; Source Serif 4 · Built with React Router
          </span>
        </p>
      </div>
    </footer>
  );
}
