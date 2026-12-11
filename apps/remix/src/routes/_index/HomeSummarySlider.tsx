import SummarySlider from "@gs/summary/SummarySlider";
import type { MaybePromise } from "@gs/types";
import { Caption, H2 } from "@gs/ui/Text";
import { InternalLink } from "@gs/ui/Link";
import type { SummaryItem } from "@gs/summary";

export interface HomeSummarySliderProps {
  caption: string;
  children: React.ReactNode;
  id: string;
  linkText?: string;
  items: MaybePromise<SummaryItem[]>;
  showCardSubtitle?: boolean;
}

/** A home page section: eyebrow, heading, link to all, and a grid of cards. */
export default function HomeSummarySlider({
  id,
  items,
  caption,
  children,
  linkText,
  showCardSubtitle,
}: HomeSummarySliderProps) {
  return (
    <SummarySlider id={id} items={items} showCardSubtitle={showCardSubtitle}>
      <Caption>{caption}</Caption>
      <H2 className="!p-0">{children}</H2>
      {linkText ? (
        <InternalLink to={`/${id}/`} className="link-arrow">
          {linkText}
        </InternalLink>
      ) : null}
    </SummarySlider>
  );
}
