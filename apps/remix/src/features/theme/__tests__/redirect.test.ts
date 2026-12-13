import { describe, expect, test } from "vite-plus/test";

import { getSafeRedirectPath } from "../redirect";

describe("getSafeRedirectPath", () => {
  test("keeps paths on this site, with query and hash", () => {
    expect(getSafeRedirectPath("/work/fa-harmony")).toBe("/work/fa-harmony");
    expect(getSafeRedirectPath("/work?filter=design#top")).toBe(
      "/work?filter=design#top",
    );
  });

  test("falls back to the home page for anything else", () => {
    for (const value of [
      undefined,
      null,
      "",
      "work",
      "https://evil.example",
      "//evil.example",
      "/\\evil.example",
      "/ok\r\nSet-Cookie: x=1",
    ]) {
      expect(getSafeRedirectPath(value)).toBe("/");
    }
  });
});
