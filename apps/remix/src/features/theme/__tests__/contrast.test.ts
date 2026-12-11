import { describe, expect, it } from "vite-plus/test";

import {
  checkContrast,
  contrastRatio,
  readTokens,
  resolveColor,
} from "../contrast";

describe("contrastRatio", () => {
  it("matches the WCAG reference values", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 1);
    expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.48, 1);
  });
});

describe("design tokens", () => {
  const tokens = readTokens();

  it("resolves light-dark() and var() chains per scheme", () => {
    expect(resolveColor(tokens, "--color-canvas", "light")).toBe("#f7f7f3");
    expect(resolveColor(tokens, "--color-canvas", "dark")).toBe("#0f1115");
  });

  const results = checkContrast(tokens);

  it("matches the spec values for the key tokens", () => {
    const expected: [string, string, string][] = [
      ["--color-accent", "#1d3fcc", "#9aabff"],
      ["--color-text", "#15171c", "#ecedef"],
      ["--color-text-muted", "#474a52", "#b6bac3"],
      ["--color-text-subtle", "#5f626b", "#989ea9"],
      ["--color-line-strong", "#85857c", "#6e7481"],
      ["--color-band", "#15171c", "#171a20"],
    ];
    for (const [name, light, dark] of expected) {
      expect(resolveColor(tokens, name, "light")).toBe(light);
      expect(resolveColor(tokens, name, "dark")).toBe(dark);
    }
  });

  it("checks both themes", () => {
    expect(new Set(results.map((r) => r.scheme))).toEqual(
      new Set(["light", "dark"]),
    );
  });

  it.each(results)(
    "$scheme: $name meets WCAG AA ($min:1)",
    ({ ratio, min }) => {
      expect(ratio).toBeGreaterThanOrEqual(min);
    },
  );
});
