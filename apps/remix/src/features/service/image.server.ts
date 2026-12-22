import type { Metadata } from "sharp";

const MAX_SIZE = 2400;
const DEFAULT_QUALITY = 75;

export interface ImageBox {
  width?: number;
  height?: number;
  /** `cover` crops to the box, `inside` keeps the whole image. */
  fit: "cover" | "inside";
  quality: number;
}

/**
 * Reads the parameters written by `generateAssetTransformations` (w, h, ar,
 * dpr, c, q). Returns undefined when the request asks for no change, i.e. it
 * wants the original file. Out-of-range values are clamped.
 */
export function parseImageParams(
  params: URLSearchParams,
): ImageBox | undefined {
  if (!["f", "w", "h", "ar", "dpr", "c", "q"].some((key) => params.has(key))) {
    return undefined;
  }

  const dpr = clamp(readNumber(params, "dpr") ?? 1, 1, 3);
  const ratio = readNumber(params, "ar");
  const aspectRatio = ratio && clamp(ratio, 0.2, 5);
  let width = readNumber(params, "w");
  let height = readNumber(params, "h");
  if (aspectRatio) {
    if (width) height ??= width / aspectRatio;
    else if (height) width = height * aspectRatio;
  }

  const toSize = (value?: number) =>
    value && clamp(Math.round(value * dpr), 1, MAX_SIZE);
  const crop = params.get("c") ?? "fill";

  return {
    width: toSize(width),
    height: toSize(height),
    fit: ["fill", "crop", "thumb"].includes(crop) ? "cover" : "inside",
    quality: clamp(
      Math.round(readNumber(params, "q") ?? DEFAULT_QUALITY),
      20,
      90,
    ),
  };
}

/**
 * Shrinks a crop box that is larger than the source, keeping its shape, so
 * small images are cropped to the right ratio but never blown up.
 */
export function fitBoxToSource(
  box: ImageBox,
  source: { width: number; height: number },
): ImageBox {
  if (box.fit !== "cover" || !box.width || !box.height) return box;
  const scale = Math.min(
    1,
    source.width / box.width,
    source.height / box.height,
  );

  return {
    ...box,
    width: Math.max(1, Math.round(box.width * scale)),
    height: Math.max(1, Math.round(box.height * scale)),
  };
}

/** Resizes an image and encodes it as WebP, which every browser we support reads. */
export async function resizeImage(
  input: Uint8Array,
  box: ImageBox,
): Promise<Uint8Array<ArrayBuffer>> {
  // Loaded on demand: only image requests need the native module.
  const { default: sharp } = await import("sharp");
  const image = sharp(input).autoOrient();
  const { width, height, fit, quality } = fitBoxToSource(
    box,
    getOrientedSize(await image.metadata()),
  );
  const output = await image
    .resize({ width, height, fit, withoutEnlargement: true })
    .webp({ quality })
    .toBuffer();

  return new Uint8Array(output);
}

function getOrientedSize({ autoOrient }: Metadata) {
  return { width: autoOrient.width, height: autoOrient.height };
}

function readNumber(params: URLSearchParams, key: string): number | undefined {
  const value = Number(params.get(key));

  return Number.isFinite(value) && value > 0 ? value : undefined;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
