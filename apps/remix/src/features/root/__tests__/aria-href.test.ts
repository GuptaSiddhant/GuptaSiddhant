import { describe, expect, it } from "vite-plus/test";

import { isExternalHref } from "../AriaRouterProvider";

describe("isExternalHref", () => {
  it.each([
    "mailto:me@example.com",
    "https://linkedin.com/in/x",
    "tel:+358",
    "//cdn.example.com/a",
  ])("treats %s as external", (href) =>
    expect(isExternalHref(href)).toBe(true),
  );
  it.each(["/projects", "#contact", "about", "./x", "/resume.pdf"])(
    "treats %s as internal",
    (href) => expect(isExternalHref(href)).toBe(false),
  );
});
