import clsx from "clsx";
import { type ReactNode } from "react";

export interface TestimonialProps {
  children: ReactNode;
  name: string;
  /** Role and company. */
  role?: string;
  year?: string | number;
  /** Where the recommendation lives ("More recommendations on LinkedIn"). */
  source?: { href: string; label: string };
  /** `feature`: large pull quote. `card`: one of three on the experience page. */
  variant?: "feature" | "card";
  className?: string;
}

/**
 * Recommendation (spec 4.12): a quote with its source. No avatars, ratings or
 * carousel. Excerpts may be shortened with "[…]" but never reworded.
 */
export default function Testimonial({
  children,
  name,
  role,
  year,
  source,
  variant = "feature",
  className,
}: TestimonialProps): JSX.Element {
  return (
    <figure
      className={clsx("quote", variant === "card" && "quote-card", className)}
    >
      <blockquote>
        <p>{children}</p>
      </blockquote>
      <figcaption>
        <b>{name}</b>
        {role ? <span className="role">, {role}</span> : null}
        {year ? <span className="role"> · {year}</span> : null}
        {source ? (
          <>
            {" · "}
            <a className="link" href={source.href}>
              {source.label}
            </a>
          </>
        ) : null}
      </figcaption>
    </figure>
  );
}
