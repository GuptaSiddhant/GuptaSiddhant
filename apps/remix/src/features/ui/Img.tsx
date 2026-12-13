import clsx from "clsx";
import {
  type ComponentPropsWithoutRef,
  type ForwardedRef,
  type ReactNode,
  forwardRef,
} from "react";

export type ImgProps = ComponentPropsWithoutRef<"img"> & {
  imgRef?: ForwardedRef<HTMLImageElement> | null;
  /** @deprecated Images no longer open in a new tab (no lightbox in v1). */
  link?: boolean;
  children?: ReactNode;
  figureClassName?: string;
};

/**
 * Image with caption (spec 4.11): `figure > img + figcaption`. The caption comes
 * from the `title` attribute (Markdown `![alt](src "caption")`) and is numbered
 * "FIG. n" by a CSS counter. `alt` describes the content; when the caption says
 * it all, use `alt=""`. Width and height should be passed to reserve space.
 */
export default function Img({
  link: _link,
  children,
  src,
  imgRef,
  figureClassName,
  title,
  ...props
}: ImgProps): JSX.Element | null {
  if (!src) {
    return null;
  }

  return (
    <figure className={clsx("fig", figureClassName)}>
      <img
        alt=""
        decoding="async"
        {...props}
        src={src}
        className={props.className}
        ref={imgRef}
      />
      {children}
      {title ? <figcaption>{title}</figcaption> : null}
    </figure>
  );
}

export const ImgWithRef = forwardRef<
  HTMLImageElement,
  ComponentPropsWithoutRef<"img">
>(function ImgWithRef(props, ref) {
  return <Img {...props} imgRef={ref} />;
});
