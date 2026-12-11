import { Link } from "react-router";

import Tag from "@gs/ui/Tags";

import { WORK_TYPE_LABELS } from "./filter";
import type { ArchiveEntry } from "./model";

/**
 * Archive of earlier projects (spec 2.2): one row per project with years,
 * title, a one-line description, association and type. The title is the only
 * link and is stretched over the row; the row shows the focus ring.
 */
export default function ArchiveList({
  items,
}: {
  items: ArchiveEntry[];
}): JSX.Element | null {
  if (items.length === 0) return null;

  return (
    <ul className="archive">
      {items.map(({ id, title, to, years, summary, organisation, type }) => (
        <li key={id}>
          <span className="yr">{years}</span>
          <span className="ttl">
            <Link to={to} prefetch="intent">
              {title}
            </Link>
          </span>
          {summary ? <span className="desc">{summary}</span> : null}
          {organisation ? <span className="for">{organisation}</span> : null}
          <Tag.Tag className="kind">{WORK_TYPE_LABELS[type]}</Tag.Tag>
        </li>
      ))}
    </ul>
  );
}
