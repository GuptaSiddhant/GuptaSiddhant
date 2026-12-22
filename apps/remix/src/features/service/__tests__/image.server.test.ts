import sharp from "sharp";
import { describe, expect, test } from "vite-plus/test";

import {
  type AssetTransformationOptions,
  assetTransformationOptions,
  generateAssetTransformations,
} from "@gs/utils/asset-transformer";

import { parseImageParams, resizeImage } from "../image.server";

const parse = (options: AssetTransformationOptions) =>
  parseImageParams(new URLSearchParams(generateAssetTransformations(options)))!;

async function resize(
  source: { width: number; height: number },
  options: AssetTransformationOptions,
) {
  const input = await sharp({
    create: { ...source, channels: 3, background: "#336699" },
  })
    .png()
    .toBuffer();
  const { format, width, height } = await sharp(
    await resizeImage(input, parse(options)),
  ).metadata();

  return { format, width, height };
}

describe("parseImageParams", () => {
  test("asks for the original without parameters", () => {
    expect(parseImageParams(new URLSearchParams())).toBeUndefined();
    expect(parseImageParams(new URLSearchParams("v=2"))).toBeUndefined();
  });

  test("derives the missing side from the aspect ratio", () => {
    expect(parse({ width: 1200, aspectRatio: 2 })).toMatchObject({
      width: 1200,
      height: 600,
      fit: "cover",
    });
    expect(parse(assetTransformationOptions.ICON)).toMatchObject({
      width: 100,
      height: 100,
      fit: "inside",
    });
  });

  test("clamps hostile values and ignores junk", () => {
    expect(
      parseImageParams(new URLSearchParams("w=999999&dpr=50&q=1000")),
    ).toMatchObject({ width: 2400, quality: 90 });
    expect(
      parseImageParams(new URLSearchParams("w=abc&h=-5&q=NaN")),
    ).toMatchObject({ width: undefined, height: undefined, quality: 75 });
  });
});

describe("resizeImage", () => {
  test("crops to the ratio and encodes WebP", async () => {
    expect(
      await resize(
        { width: 1600, height: 1200 },
        { width: 768, aspectRatio: 2 },
      ),
    ).toEqual({ format: "webp", width: 768, height: 384 });
  });

  test("keeps the ratio of the source when only a width is given", async () => {
    expect(await resize({ width: 1600, height: 1200 }, { width: 480 })).toEqual(
      { format: "webp", width: 480, height: 360 },
    );
  });

  test("never enlarges, but still crops small images", async () => {
    expect(
      await resize({ width: 63, height: 63 }, { width: 1200, aspectRatio: 2 }),
    ).toEqual({ format: "webp", width: 63, height: 32 });
  });

  test("fits icons inside the box without cropping", async () => {
    expect(
      await resize(
        { width: 400, height: 200 },
        assetTransformationOptions.ICON,
      ),
    ).toEqual({ format: "webp", width: 100, height: 50 });
  });
});
