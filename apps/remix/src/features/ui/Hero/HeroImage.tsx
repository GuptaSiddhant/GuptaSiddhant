import { generateAssetTransformedUrl } from "@gs/utils/asset-transformer";

export interface HeroImageProps {
  src?: string;
  icon?: string;
  alt?: string;
  caption?: string;
}

/**
 * Cover image at container width: 16:8 from 768px, 4:3 below (spec 2.3). It is
 * the likely LCP element of a detail page, so it loads eagerly with high
 * priority and has explicit dimensions. No blur-up: the figure sits on the
 * surface colour while the image arrives.
 */
export default function HeroImage({
  alt,
  caption,
  icon,
  src,
}: HeroImageProps): JSX.Element | null {
  if (!src) return null;

  const iconUrl = generateAssetTransformedUrl(icon, {
    aspectRatio: 1,
    height: 50,
    dpr: 2,
    resize: "fit",
  });

  return (
    <figure className="w-full">
      <div className="relative aspect-[4/3] overflow-hidden rounded-md border border-line bg-surface md:aspect-[16/8]">
        <img
          key={src}
          src={generateAssetTransformedUrl(src, { width: 1200 })}
          alt={alt || ""}
          width={1200}
          height={600}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          className="size-full object-cover"
        />
        {iconUrl ? (
          <img
            key={iconUrl}
            src={iconUrl}
            alt=""
            width={48}
            height={48}
            className="absolute top-4 left-4 h-12 w-auto rounded-sm bg-surface object-contain p-1"
          />
        ) : null}
      </div>
      {caption ? (
        <figcaption className="pt-3 text-sm text-text-subtle">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
