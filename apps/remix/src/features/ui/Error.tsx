import { Search } from "lucide-react";
import { useContext, useId } from "react";

import { Link } from "react-router";

import { SearchContext } from "@gs/search/context";
import { PATHS } from "@gs/utils/paths";

import CodeBlock from "./CodeBlock";
import { type ErrorViewOptions, getErrorView } from "./error-view";

export interface ErrorSectionProps extends ErrorViewOptions {
  error?: unknown;
  children?: React.ReactNode;
}

const HELP_LINKS = [
  { to: PATHS.work, label: "Work" },
  { to: PATHS.experience, label: "Experience" },
  { to: PATHS.home, label: "Home" },
] as const;

/**
 * Error page content (spec 2.7), rendered inside the normal shell. Left
 * aligned, no illustration: the status, a heading, one line of help, three
 * links and a search button. The HTTP status of the response comes from the
 * route error itself, not from this component. Stack traces only render in
 * development.
 */
export function ErrorSection({
  error,
  children,
  ...options
}: ErrorSectionProps): JSX.Element {
  const { eyebrow, title, message, details } = getErrorView(error, options);
  const search = useContext(SearchContext);
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="page-head error-page">
      <p className="label">{eyebrow}</p>
      <h1 id={titleId}>{title}</h1>
      <p className="lede">{message}</p>

      <ul className="help-links">
        {HELP_LINKS.map(({ to, label }) => (
          <li key={to}>
            <Link to={to} className="link-arrow">
              {label}
            </Link>
          </li>
        ))}
        {search ? (
          <li>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={(event) => search.openSearch(event.currentTarget)}
            >
              <Search className="icon" aria-hidden="true" />
              Search the site
            </button>
          </li>
        ) : null}
      </ul>

      {children}

      {__IS_DEV__ && details ? (
        <CodeBlock lang="bash">{details}</CodeBlock>
      ) : null}
    </section>
  );
}

export default ErrorSection;
