import { useRef } from "react";

import { Link, useNavigate } from "react-router";

import useLongPress from "@gs/hooks/useLongPress";

import useRootData from "./useRootData";

/** The site name; it is also the link home. */
export default function Logo(): JSX.Element | null {
  const ref = useRef<HTMLAnchorElement>(null);
  const navigate = useNavigate();
  const { about } = useRootData();
  useLongPress(ref, () => navigate("/admin"));

  return (
    <Link
      to="/"
      className="select-none overflow-hidden text-ellipsis whitespace-nowrap font-display text-lg font-bold tracking-tight text-text"
      translate="no"
      ref={ref}
    >
      {about?.name || "Gupta Siddhant"}
    </Link>
  );
}
