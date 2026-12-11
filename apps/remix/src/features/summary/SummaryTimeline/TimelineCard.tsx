import type { LinkObject } from "@gs/types";
import TimelineItem, { type TimelineItemLink } from "@gs/ui/TimelineItem";
import { formatDate } from "@gs/utils/format";

import useRootContext from "@gs/root/RootContext";

import type { SummaryItem } from "../types";

const linkLabels: Record<string, string> = {
  homepage: "Website",
  linkedin: "LinkedIn",
  github: "GitHub",
  npm: "npm",
  prototype: "Prototype",
};

/** Links as visible text (never icon-only), skipping ones without a URL. */
function getLinks(links: LinkObject[] = []): TimelineItemLink[] {
  return links
    .filter(({ url }) => Boolean(url))
    .map(({ type, url, title }) => ({
      href: url,
      label: title || linkLabels[type as string] || String(type),
    }));
}

/** A career, education or project entry of the timeline. */
export default function TimelineCard({
  item,
}: {
  item: SummaryItem;
}): JSX.Element {
  const { locale } = useRootContext();
  const { id, title, subtitle, date, links, duration, linkUrl, draft } = item;

  return (
    <TimelineItem
      id={id}
      headingLevel={2}
      when={duration || formatDate(date || new Date(), { locale })}
      current={Boolean(duration && /present|now/i.test(duration))}
      title={draft ? `${title} (draft)` : title}
      to={String(linkUrl || id)}
      org={subtitle}
      links={getLinks(links)}
    />
  );
}
