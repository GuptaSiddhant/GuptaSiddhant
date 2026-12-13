import { useRef } from "react";

import { Link, useNavigate } from "react-router";

import useLongPress from "@gs/hooks/useLongPress";

import useRootData from "./useRootData";

/** Two-letter monogram from the name ("Siddhant Gupta" -> "SG"). */
function getMonogram(name: string, shortName?: string): string {
  if (shortName && shortName.length <= 3) return shortName.toUpperCase();
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("");

  return initials.slice(0, 2).toUpperCase() || "SG";
}

/**
 * The site name, which is also the link home: a 28px monogram (decorative)
 * and the name in full. The link's accessible name is the visible text.
 */
export default function Logo(): JSX.Element | null {
  const ref = useRef<HTMLAnchorElement>(null);
  const navigate = useNavigate();
  const { about } = useRootData();
  useLongPress(ref, () => navigate("/admin"));

  const name = about?.name || "Siddhant Gupta";

  return (
    <Link to="/" className="brand select-none" translate="no" ref={ref}>
      <span className="mark" aria-hidden="true">
        {getMonogram(name, about?.shortName)}
      </span>
      <span className="name">{name}</span>
    </Link>
  );
}
