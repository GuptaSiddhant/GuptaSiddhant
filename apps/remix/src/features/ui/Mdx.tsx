import MdxToJsx from "markdown-to-jsx";
import React, {
  type ComponentPropsWithoutRef,
  type ElementType,
  Fragment,
  memo,
} from "react";

import { generateAssetTransformedUrl } from "@gs/utils/asset-transformer";
import { generateHeadingId } from "@gs/utils/mdx";

import { Pre } from "./CodeBlock";
import Img from "./Img";
import { AnchorLink } from "./Link";
import { H2, H3, H4, H5, H6, type HeadingProps, Paragraph } from "./Text";

export interface MdxProps {
  mdx?: string;
  wrapper?: ElementType | null;
  lazyLoadImages?: boolean;
  /** Known pixel sizes of images by `src`; others get a 16:10 placeholder. */
  imageSizes?: Record<string, { width: number; height: number }>;
  /** Code blocks that come before this content on the page. */
  codeBlockOffset?: number;
}

const IMAGE_WIDTHS = [480, 768, 1200, 1600] as const;
const DEFAULT_IMAGE_SIZE = { width: 1200, height: 750 } as const;
const IMAGE_SIZES_ATTRIBUTE =
  "(min-width: 1296px) 790px, (min-width: 1024px) calc((100vw - 6rem) * .66), (min-width: 768px) calc(100vw - 4rem), calc(100vw - 2.5rem)";

/** `likeadish/a.jpg` and `/likeadish/a.jpg` are stored assets; URLs are not. */
function toAssetPath(src: string): string | undefined {
  if (/^([a-z][a-z\d+.-]*:|\/\/|data:)/i.test(src)) return undefined;

  return src.startsWith("/") ? src : `/${src}`;
}

/**
 * Body image: stored assets get a responsive `srcset`, and every image has a
 * width and height so the space is reserved (the figure scales them with CSS).
 */
function MdxImage({
  imageSizes,
  lazy,
  ...props
}: ComponentPropsWithoutRef<"img"> & {
  imageSizes?: MdxProps["imageSizes"];
  lazy: boolean;
}): JSX.Element | null {
  const { src } = props;
  if (!src) return null;

  const assetPath = toAssetPath(src);
  const size = imageSizes?.[src] ?? DEFAULT_IMAGE_SIZE;

  return (
    <Img
      {...props}
      src={
        assetPath
          ? generateAssetTransformedUrl(assetPath, { width: 1200 })
          : src
      }
      srcSet={
        assetPath
          ? IMAGE_WIDTHS.map(
              (width) =>
                `${generateAssetTransformedUrl(assetPath, { width })} ${width}w`,
            ).join(", ")
          : undefined
      }
      sizes={assetPath ? IMAGE_SIZES_ATTRIBUTE : undefined}
      width={props.width ?? size.width}
      height={props.height ?? size.height}
      loading={lazy ? "lazy" : undefined}
    />
  );
}

const Mdx = memo(function MarkdownComponent({
  mdx,
  wrapper = Fragment,
  lazyLoadImages = true,
  imageSizes,
  codeBlockOffset = 0,
}: MdxProps): JSX.Element | null {
  if (!mdx) {
    return null;
  }

  // Rendered in document order, so each code block gets the next number.
  let codeBlocks = codeBlockOffset;

  return (
    <MdxToJsx
      children={mdx}
      options={{
        wrapper,
        overrides: {
          // No h1 in content: the page owns it, so "#" is demoted to h2.
          h1: headingGenerator(H2),
          h2: headingGenerator(H2),
          h3: headingGenerator(H3),
          h4: headingGenerator(H4),
          h5: headingGenerator(H5),
          h6: headingGenerator(H6),
          img: (props) => (
            <MdxImage
              {...props}
              imageSizes={imageSizes}
              lazy={lazyLoadImages}
            />
          ),
          // Wide tables scroll inside a focusable region (1.4.10).
          table: ({ children }: { children?: React.ReactNode }) => (
            <div
              className="table-scroll"
              role="region"
              aria-label="Table"
              // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Keyboard users need to scroll it
              tabIndex={0}
            >
              <table>{children}</table>
            </div>
          ),
          pre: (props: ComponentPropsWithoutRef<"pre">) => (
            <Pre {...props} index={++codeBlocks} />
          ),
          p: Paragraph,
          a: AnchorLink,
        },
      }}
    />
  );
});

export default Mdx;

// Helpers

function headingGenerator(Component: (props: HeadingProps) => JSX.Element) {
  return function Heading(props: { children: React.ReactNode }) {
    return <Component {...props} link id={generateHeadingId(props.children)} />;
  };
}
