import clsx from "clsx";

import type { BaseProps } from "@gs/types";
import Section from "@gs/ui/Section";

import SummaryCard from "./SummaryCard";
import type { SummaryItem } from "./types";

export interface SummaryGridProps extends BaseProps {
  items: SummaryItem[];
  /** Heading level of the card titles (2 below a page h1). */
  headingLevel?: 2 | 3;
}

/** Responsive grid of cards: one column on phones, more as space allows. */
export default function SummaryGrid(
  props: SummaryGridProps,
): JSX.Element | null {
  const { items, className, headingLevel = 2, ...rest } = props;
  if (items.length === 0) {
    return null;
  }

  return (
    <Section {...rest} className={clsx(className, "pt-6")}>
      <ul className="case-grid">
        {items.map((item, index) => (
          <li key={item.id} className="flex">
            <SummaryCard
              item={item}
              headingLevel={headingLevel}
              priority={index < 2}
            />
          </li>
        ))}
      </ul>
    </Section>
  );
}
