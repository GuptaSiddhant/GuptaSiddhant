import type { ModelStyling } from "@gs/models/helpers/types";
import Badge from "@gs/ui/Badge";

import type { SummaryItem } from "./types";

/**
 * Marks drafts (only visible when signed in). "Featured" badges are gone:
 * curation is expressed by position.
 */
export default function SummarySticker({
  draft,
}: SummaryItem & { styling?: ModelStyling }): JSX.Element | null {
  return draft ? <Badge>Draft</Badge> : null;
}
