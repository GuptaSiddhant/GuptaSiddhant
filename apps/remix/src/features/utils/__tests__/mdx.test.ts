import { describe, expect, test } from "vite-plus/test";

import { createElement } from "react";

import {
  extractTocFromMdx,
  generateHeadingId,
  getTextContent,
  transformContentToMdx,
} from "../mdx";

describe.concurrent("generateHeadingId", () => {
  test("should extract kebab-case id from string", () => {
    expect(generateHeadingId("Hello World")).toBe("hello-world");
  });

  test("should extract kebab-case id from number", () => {
    expect(generateHeadingId(10)).toBe("10");
  });

  test("should ignore React elements and stray punctuation in children", () => {
    const Changing = () => null;
    const children = [
      "I bring designs to life on screen, ",
      createElement(Changing, { texts: ["a", "b"] }),
      "",
    ];

    expect(generateHeadingId(children)).toBe(
      "i-bring-designs-to-life-on-screen",
    );
  });

  test("should never produce [object Object] or commas", () => {
    const id = generateHeadingId([
      "Hello, ",
      createElement("strong", null, "big"),
      " world!",
    ]);

    expect(id).toBe("hello-big-world");
    expect(id).not.toMatch(/object|,/);
  });
});

describe.concurrent("getTextContent", () => {
  test("collects text recursively from nested elements", () => {
    const node = createElement(
      "p",
      null,
      "Hi ",
      createElement("em", null, "there ", createElement("b", null, "you")),
    );

    expect(getTextContent(node)).toBe("Hi there you");
  });

  test("ignores null, undefined and boolean children", () => {
    expect(getTextContent([null, undefined, false, "a", true, 1])).toBe("a1");
  });
});

describe.concurrent("transformContentToMdx", () => {
  test("returns same string if it is not wrapped in quotes", () => {
    expect(transformContentToMdx()).toBeUndefined();
    expect(transformContentToMdx("hello-world")).toBe("hello-world");
  });

  test("returns parsed string if it is wrapped in quotes", () => {
    expect(transformContentToMdx('"hello-world"')).toBe("hello-world");
  });

  test("return same input if json parsing fail", () => {
    expect(transformContentToMdx('"hello-world')).toBe('"hello-world');
  });
});

describe.concurrent("extractTocFromMdx", () => {
  test("return empty list when mdx string is not provided/undefined", () => {
    expect(extractTocFromMdx("no headings")).toEqual([]);
  });

  test("return empty list when mdx string contains no headings", () => {
    expect(extractTocFromMdx("no headings")).toEqual([]);
  });

  const mdxString = `
  # Heading 1
  Content under heading 1
  ## Heading 2-1
  Content under heading 2-1
  ### Heading 3-1
  Content under heading 3-1
  ## Heading 2-2
  Content under heading 2-2
  ### Heading 3-2
  Content under heading 3-2
  `;

  test("returns a list of parsed headings when mdx string contains headings", () => {
    expect(extractTocFromMdx(mdxString)).toMatchInlineSnapshot(`
      [
        {
          "children": [],
          "id": "heading-1",
          "level": 1,
          "text": "Heading 1",
        },
        {
          "children": [],
          "id": "heading-2-1",
          "level": 2,
          "text": "Heading 2-1",
        },
        {
          "children": [],
          "id": "heading-3-1",
          "level": 3,
          "text": "Heading 3-1",
        },
        {
          "children": [],
          "id": "heading-2-2",
          "level": 2,
          "text": "Heading 2-2",
        },
        {
          "children": [],
          "id": "heading-3-2",
          "level": 3,
          "text": "Heading 3-2",
        },
      ]
    `);
  });

  test("returns a list of parsed headings till a max level when mdx string contains headings", () => {
    expect(extractTocFromMdx(mdxString, 2)).toMatchInlineSnapshot(`
      [
        {
          "children": [],
          "id": "heading-1",
          "level": 1,
          "text": "Heading 1",
        },
        {
          "children": [],
          "id": "heading-2-1",
          "level": 2,
          "text": "Heading 2-1",
        },
        {
          "children": [],
          "id": "heading-2-2",
          "level": 2,
          "text": "Heading 2-2",
        },
      ]
    `);
  });
});
