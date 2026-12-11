import type { BaseProps } from "@gs/types";
import Reader from "@gs/ui/Reader";
import TableOfContent from "@gs/ui/TableOfContent";

import type { SummaryItem } from "../types";
import { createTimeline, createTocFromLifeline } from "./timeline-helpers";
import SummaryTimelineCard from "./TimelineCard";

export interface SummaryTimelineProps extends BaseProps {
  items: SummaryItem[];
}

/** Newest first, grouped by year; the years feed the table of contents. */
export default function SummaryTimeline(
  props: SummaryTimelineProps,
): JSX.Element | null {
  const { items, ...rest } = props;
  if (items.length === 0) {
    return null;
  }

  const timeline = createTimeline(items);
  const toc = createTocFromLifeline(timeline);

  return (
    <Reader
      {...rest}
      className="max-w-[46rem]"
      leftColumn={<TableOfContent toc={toc} />}
    >
      <ol className="timeline">
        {timeline.map((item) => {
          if ("model" in item) {
            return <SummaryTimelineCard key={item.id} item={item} />;
          }

          return (
            <li key={item.id} id={item.id} className="year scroll-mt-24">
              {item.children?.toString().padStart(4, "0")}
            </li>
          );
        })}
      </ol>
    </Reader>
  );
}
