import Badge from "@gs/ui/Badge";
import CaseCard from "@gs/ui/CaseCard";
import { ModelName } from "@gs/models";

import type { SummaryItem } from "./types";

const ctaByModel: Partial<Record<ModelName, string>> = {
  [ModelName.Blog]: "Read post",
  [ModelName.Projects]: "View project",
  [ModelName.Career]: "View role",
  [ModelName.Education]: "View details",
};

/** Years of an item as a short string: its duration, else the year. */
export function getItemWhen(item: SummaryItem): string | undefined {
  if (item.duration) return item.duration;
  const year = item.date ? new Date(item.date).getFullYear() : Number.NaN;

  return Number.isNaN(year) ? undefined : String(year);
}

/**
 * A summary item (project, post, role, course) as a card: cover, years, title
 * as the one link, a short line and a call to action.
 */
export default function SummaryCard({
  item,
  headingLevel = 3,
  priority,
}: {
  item: SummaryItem;
  headingLevel?: 2 | 3;
  priority?: boolean;
}): JSX.Element {
  const { id, title, subtitle, description, cover, linkUrl, draft, model } =
    item;

  return (
    <CaseCard
      layout="stacked"
      title={title}
      to={String(linkUrl ?? id)}
      meta={[
        getItemWhen(item),
        draft ? <Badge key="draft">Draft</Badge> : null,
      ]}
      summary={subtitle || description}
      cover={cover}
      headingLevel={headingLevel}
      priority={priority}
      cta={ctaByModel[model] ?? "Read more"}
    />
  );
}
