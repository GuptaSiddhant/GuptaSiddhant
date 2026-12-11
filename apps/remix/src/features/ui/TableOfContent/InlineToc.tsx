import { Link, useLocation } from "react-router";

import type { TocItem } from "./types";

/**
 * Numbered list of sections (spec 4.16). The current section is marked with
 * `aria-current="true"` (and shown with text weight, colour and an accent
 * counter, not colour alone). Nested levels are indented, not nested in
 * `summary` elements, so nothing interactive lives inside a `summary`.
 */
export default function TocList({
  toc,
  activeId,
  onNavigate,
}: {
  toc: TocItem[];
  activeId?: string;
  onNavigate?: () => void;
}): JSX.Element {
  const { search } = useLocation();
  const lowestLevel = Math.min(...toc.map(({ level }) => level));

  return (
    <ol>
      {toc.map(({ id, text, level }) => {
        const isActive = activeId?.toLowerCase() === id.toLowerCase();

        return (
          <li key={id} style={{ marginLeft: (level - lowestLevel) * 12 }}>
            <Link
              replace
              to={{ hash: id, search }}
              onClick={onNavigate}
              aria-current={isActive ? "true" : undefined}
            >
              {text}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
