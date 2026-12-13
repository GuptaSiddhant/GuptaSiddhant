import { type CSSProperties, type ReactNode } from "react";

export interface Metric {
  value: ReactNode;
  label: string;
}

/**
 * Metric tiles (spec 4.16): a definition list whose visual order is value
 * first, label second, while the markup keeps the term before its description.
 */
export default function Metrics({
  items,
}: {
  items: Metric[];
}): JSX.Element | null {
  if (items.length === 0) return null;

  return (
    <dl className="metrics">
      {items.map(({ value, label }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd className="v">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Fact bar: Role, Timeline, Context, Links (spec 2.3). */
export function FactBar({
  items,
}: {
  items: { label: string; value: ReactNode }[];
}): JSX.Element | null {
  const facts = items.filter(({ value }) => Boolean(value));
  if (facts.length === 0) return null;

  return (
    <dl
      className="factbar"
      style={{ "--cols": Math.min(facts.length, 4) } as CSSProperties}
    >
      {facts.map(({ label, value }) => (
        <div key={label}>
          <dt className="label">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
