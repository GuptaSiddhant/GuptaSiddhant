import Disclosure from "../Disclosure";
import TocList from "./InlineToc";
import { useCurrentActiveId } from "./helpers";
import { TocItem } from "./types";

/**
 * "On this page". From 1024px a sticky list in the margin column; below, a
 * closed native disclosure placed before the first section (spec 4.16).
 */
export default function TableOfContent({ toc = [] }: { toc: TocItem[] }) {
  const activeId = useCurrentActiveId(toc);

  if (toc.length === 0) {
    return null;
  }

  return (
    <div className="toc">
      <Disclosure summary="On this page" className="lg:hidden">
        <nav aria-label="On this page">
          <TocList toc={toc} activeId={activeId} />
        </nav>
      </Disclosure>

      <nav aria-label="On this page" className="desktop">
        <span className="label">On this page</span>
        <TocList toc={toc} activeId={activeId} />
      </nav>
    </div>
  );
}

export type { TocItem };
