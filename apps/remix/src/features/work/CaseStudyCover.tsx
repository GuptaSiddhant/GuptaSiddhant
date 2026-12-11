import { generateAssetTransformedUrl } from "@gs/utils/asset-transformer";

const WIDE_WIDTHS = [768, 1200, 1600] as const;
const NARROW_WIDTHS = [480, 768, 960] as const;
/** 16:8 from 768px, 4:3 below (spec 2.3). */
const WIDE_RATIO = 2;
const NARROW_RATIO = 4 / 3;

/**
 * The widths the cover can have: the content column (1200px at most) plus the
 * page gutters (spec 2: 20px, 32px, 48px).
 */
const SIZES =
  "(min-width: 1296px) 1200px, (min-width: 1024px) calc(100vw - 6rem), (min-width: 768px) calc(100vw - 4rem), calc(100vw - 2.5rem)";

function srcSet(
  url: string,
  widths: readonly number[],
  aspectRatio: number,
): string {
  return widths
    .map(
      (width) =>
        `${generateAssetTransformedUrl(url, { width, aspectRatio })} ${width}w`,
    )
    .join(", ");
}

/**
 * Cover of a case study: the likely LCP element, so it is eager with
 * `fetchpriority="high"` (the only image on the page that is). The box has a
 * fixed aspect ratio in CSS, so nothing shifts while it loads. A `picture`
 * serves a 4:3 crop below 768px and a 2:1 crop above.
 */
export default function CaseStudyCover({
  url,
  alt,
  width = 1200,
  height = 600,
}: {
  url: string;
  alt: string;
  width?: number;
  height?: number;
}): JSX.Element {
  return (
    <figure className="cs-cover">
      <picture>
        <source
          media="(max-width: 47.99rem)"
          srcSet={srcSet(url, NARROW_WIDTHS, NARROW_RATIO)}
          sizes={SIZES}
        />
        <img
          src={generateAssetTransformedUrl(url, {
            width: 1200,
            aspectRatio: WIDE_RATIO,
          })}
          srcSet={srcSet(url, WIDE_WIDTHS, WIDE_RATIO)}
          sizes={SIZES}
          alt={alt}
          width={width}
          height={height}
          loading="eager"
          decoding="async"
          fetchPriority="high"
        />
      </picture>
    </figure>
  );
}
