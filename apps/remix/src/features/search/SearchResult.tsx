import { useId } from "react";
import { Link, useNavigate } from "react-router";

import Button from "@gs/ui/Button";

import type { Command } from "./commands";
import useSearch from "./context";

export interface SearchResultItemProps {
  id: string;
  title: string;
  subtitle?: string;
  date?: string;
  linkUrl?: string;
}

export interface SearchResultGroupProps {
  label: string;
  items?: SearchResultItemProps[];
}

export function SearchResultGroup({
  label,
  items = [],
}: SearchResultGroupProps): JSX.Element | null {
  const headingId = useId();

  if (items.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby={headingId} className="search-group">
      <h2 id={headingId} className="label">
        {label}
      </h2>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <SearchResultItem {...item} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Same-origin path (and hash) of a result, whatever origin the API used. */
function toLocalPath(linkUrl: string | undefined, id: string): string {
  const url = new URL(linkUrl || id, "https://guptasiddhant.com");

  return `${url.pathname}${url.search}${url.hash}`;
}

function getYear(date?: string): string | undefined {
  const year = date?.slice(0, 4);

  return year && /^\d{4}$/.test(year) ? year : undefined;
}

export function SearchResultItem({
  id,
  title,
  subtitle,
  date,
  linkUrl,
}: SearchResultItemProps): JSX.Element | null {
  const to = toLocalPath(linkUrl, id);
  const { closeSearch } = useSearch();
  const navigate = useNavigate();
  const meta = [subtitle, getYear(date)].filter(Boolean).join(" · ");

  const handleKeyDown = (e: React.KeyboardEvent<HTMLAnchorElement>) => {
    // Editor shortcut for the owner; modifier-based, so allowed (WCAG 2.1.4).
    if (e.ctrlKey && (e.key === "e" || e.key === "E")) {
      e.preventDefault();
      closeSearch();
      navigate(`${to}/edit`);
    }
  };

  return (
    <Link
      to={to}
      id={`search-result-${id}`}
      onClick={closeSearch}
      onKeyDown={handleKeyDown}
      className="search-result"
    >
      <span className="title">{title}</span>
      {meta ? <span className="meta">{meta}</span> : null}
    </Link>
  );
}

export function CommandItem(command: Command): JSX.Element | null {
  const { id, title, onClick } = command;
  const { closeSearch } = useSearch();

  const handleClick = () => {
    closeSearch();
    onClick();
  };

  return (
    <Button
      data-testid={id}
      type="button"
      onClick={handleClick}
      className="search-result"
    >
      <span className="title">{title}</span>
    </Button>
  );
}
