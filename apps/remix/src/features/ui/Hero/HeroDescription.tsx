import clsx from "clsx";
import { type ReactNode } from "react";

import { Paragraph } from "@gs/ui/Text";

export interface HeroDescriptionProps {
  description?: string;
  children?: ReactNode;
}

export default function HeroDescription({
  description,
  children,
}: HeroDescriptionProps): JSX.Element | null {
  return (
    <div className={clsx("flex w-full max-w-[46rem] flex-col gap-4")}>
      {description ? <Paragraph>{description}</Paragraph> : null}
      {children}
    </div>
  );
}
