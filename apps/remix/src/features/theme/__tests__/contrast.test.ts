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
    expect(resolveColor(tokens, "--color-canvas", "light")).toBe("#fafafa");
    expect(resolveColor(tokens, "--color-canvas", "dark")).toBe("#09090b");
  });

  const results = checkContrast(tokens);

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
