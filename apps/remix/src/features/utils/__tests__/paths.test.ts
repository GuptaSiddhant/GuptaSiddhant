import { describe, expect, test } from "vite-plus/test";

import {
  getCanonicalUrl,
  getItemPath,
  getLegacyRedirect,
  normalizeLinkUrl,
} from "../paths";

const redirect = (path: string) =>
  getLegacyRedirect(new URL(path, "https://guptasiddhant.com"));

describe("getLegacyRedirect", () => {
  test.each([
    ["/projects", "/work"],
    ["/projects/", "/work"],
    ["/projects/klarna", "/work/klarna"],
    ["/projects/klarna/", "/work/klarna"],
    ["/blog", "/writing"],
    ["/blog/passport-concept", "/writing/passport-concept"],
    ["/about", "/experience"],
    ["/about/", "/experience"],
    ["/about/accenture", "/experience#accenture"],
    ["/about/career/accenture", "/experience#accenture"],
    ["/career", "/experience"],
    ["/career/accenture", "/experience#accenture"],
    ["/education", "/experience"],
    ["/education/aalto-ms-hcid", "/experience#aalto-ms-hcid"],
  ])("%s -> %s", (from, to) => {
    expect(redirect(from)).toBe(to);
  });

  test("preserves the query string", () => {
    expect(redirect("/projects?tag=react&view=list")).toBe(
      "/work?tag=react&view=list",
    );
    expect(redirect("/blog/post?utm_source=x")).toBe(
      "/writing/post?utm_source=x",
    );
    expect(redirect("/about?category=career")).toBe(
      "/experience?category=career",
    );
    expect(redirect("/career/accenture?x=1")).toBe("/experience?x=1#accenture");
  });

  test.each(["/", "/work", "/experience", "/writing/x", "/resume", "/admin"])(
    "leaves %s alone",
    (path) => {
      expect(redirect(path)).toBeUndefined();
    },
  );

  test("does not match look-alike prefixes", () => {
    expect(redirect("/projects-archive")).toBeUndefined();
    expect(redirect("/blogger")).toBeUndefined();
    expect(redirect("/aboutus")).toBeUndefined();
  });
});

describe("getItemPath", () => {
  test("maps models to the new structure", () => {
    expect(getItemPath("projects", "klarna")).toBe("/work/klarna");
    expect(getItemPath("blog", "post")).toBe("/writing/post");
    expect(getItemPath("career", "accenture")).toBe("/experience#accenture");
    expect(getItemPath("education", "aalto")).toBe("/experience#aalto");
  });
});

describe("normalizeLinkUrl", () => {
  test("rewrites stored legacy link URLs", () => {
    expect(normalizeLinkUrl("/projects/arcadia/")).toBe("/work/arcadia");
    expect(normalizeLinkUrl("/blog/post/")).toBe("/writing/post");
    expect(normalizeLinkUrl("/career/accenture/")).toBe(
      "/experience#accenture",
    );
  });

  test("keeps current, external and empty URLs", () => {
    expect(normalizeLinkUrl("/work/arcadia")).toBe("/work/arcadia");
    expect(normalizeLinkUrl("https://example.com/projects/x")).toBe(
      "https://example.com/projects/x",
    );
    expect(normalizeLinkUrl(undefined)).toBeUndefined();
  });
});

describe("getCanonicalUrl", () => {
  test("drops query, fragment and trailing slash", () => {
    expect(getCanonicalUrl("https://x.com/work/a/?tag=b#c")).toBe(
      "https://x.com/work/a",
    );
    expect(getCanonicalUrl("https://x.com/")).toBe("https://x.com/");
    expect(getCanonicalUrl("nope")).toBeUndefined();
    expect(getCanonicalUrl()).toBeUndefined();
  });
});
