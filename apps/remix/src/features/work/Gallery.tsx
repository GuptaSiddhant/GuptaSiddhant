import clsx from "clsx";

import Img from "@gs/ui/Img";
import { generateAssetTransformedUrl } from "@gs/utils/asset-transformer";

import type { GalleryEntry } from "./model";

const WIDTHS = [480, 768, 1200] as const;
const DEFAULT_SIZE = { width: 1200, height: 750 } as const;

const SINGLE_SIZES =
  "(min-width: 1296px) 790px, (min-width: 1024px) calc((100vw - 6rem) * .66), (min-width: 768px) calc(100vw - 4rem), calc(100vw - 2.5rem)";
const DOUBLE_SIZES =
  "(min-width: 1296px) 385px, (min-width: 1024px) calc((100vw - 6rem) * .33), (min-width: 768px) calc((100vw - 5rem) / 2), calc(100vw - 2.5rem)";

/**
 * Figures with numbered captions (spec 2.3, 4.11): one column, two from 768px
 * when there are three or more. They are below the fold, so they are lazy;
 * width and height reserve the space. The stored description is the caption,
 * so the image itself is `alt=""` instead of saying the same twice.
 */
export default function Gallery({
  items,
}: {
  items: GalleryEntry[];
}): JSX.Element | null {
  if (items.length === 0) return null;
  const columns = items.length >= 3 ? 2 : 1;

  return (
    <div className={clsx("gallery", columns === 2 && "gallery-2")}>
      {items.map(({ url, alt, width, height }) => (
        <Img
          key={url}
          src={generateAssetTransformedUrl(url, { width: 1200 })}
          srcSet={WIDTHS.map(
            (w) => `${generateAssetTransformedUrl(url, { width: w })} ${w}w`,
          ).join(", ")}
          sizes={columns === 2 ? DOUBLE_SIZES : SINGLE_SIZES}
          alt=""
          title={alt || undefined}
          width={width ?? DEFAULT_SIZE.width}
          height={height ?? DEFAULT_SIZE.height}
          loading="lazy"
        />
      ))}
    </div>
  );
}
