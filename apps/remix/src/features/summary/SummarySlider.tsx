import { Await } from "react-router";
import clsx from "clsx";
import { Suspense } from "react";

import type { BaseProps, MaybePromise } from "@gs/types";
import Section from "@gs/ui/Section";

import SummaryCard from "./SummaryCard";
import type { SummaryItem } from "./types";

export interface SummarySliderProps extends BaseProps {
  items: MaybePromise<SummaryItem[]>;
  children?: React.ReactNode;
  crossSell?: boolean;
  showCardSubtitle?: boolean;
}

/**
 * A titled strip of cards. It used to be a horizontal slider; the design cuts
 * carousels ("nothing moves unless the user acts"), so the cards sit in a grid.
 */
export default function SummarySlider({
  children,
  items,
  crossSell: _crossSell,
  showCardSubtitle: _showCardSubtitle,
  className,
  ...props
}: SummarySliderProps): JSX.Element | null {
  return (
    <Section {...props} className={clsx("border-t border-line", className)}>
      {children ? (
        <header className="flex w-full max-w-[46rem] flex-col items-start gap-3">
          {children}
        </header>
      ) : null}

      <Suspense fallback={<p className="text-text-subtle">Loading…</p>}>
        <Await
          resolve={items}
          errorElement={
            <p className="text-text-subtle">No items are available.</p>
          }
        >
          {(resolved) =>
            resolved.length === 0 ? null : (
              <ul className="case-grid">
                {resolved.map((item) => (
                  <li key={item.id} className="flex">
                    <SummaryCard item={item} headingLevel={3} />
                  </li>
                ))}
              </ul>
            )
          }
        </Await>
      </Suspense>
    </Section>
  );
}
