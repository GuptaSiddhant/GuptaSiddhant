import { describe, expect, test } from "vite-plus/test";

import type { SummaryItem } from "@gs/summary";

import {
  excerptSentences,
  formatYearRange,
  selectFeaturedWork,
  splitOrganisation,
  toHeroStack,
  toStackLabels,
} from "../helpers";

const item = (id: string, extra: Partial<SummaryItem> = {}): SummaryItem =>
  ({ id, title: id, model: "projects", ...extra }) as SummaryItem;

describe("selectFeaturedWork", () => {
  test("preferred ids come first, in order, then featured, then the rest", () => {
    const items = [
      item("new"),
      item("klarna", { featured: true, draft: true }),
      item("react-table-ui"),
      item("fa-harmony"),
      item("old-featured", { featured: true }),
    ];

    expect(selectFeaturedWork(items, 4).map((i) => i.id)).toEqual([
      "fa-harmony",
      "react-table-ui",
      "old-featured",
      "new",
    ]);
  });

  test("never returns drafts", () => {
    const items = [
      item("fa-harmony", { draft: true }),
      item("asd", { draft: true }),
      item("ok"),
    ];

    expect(selectFeaturedWork(items).map((i) => i.id)).toEqual(["ok"]);
  });

  test("limits the result", () => {
    const items = ["a", "b", "c", "d", "e"].map((id) => item(id));
    expect(selectFeaturedWork(items, 2)).toHaveLength(2);
  });
});

describe("formatYearRange", () => {
  test("ranges, present and single years", () => {
    expect(formatYearRange("September 2021 - Present")).toBe("2021 — Present");
    expect(formatYearRange("January 2019 - December 2020")).toBe("2019 — 2020");
    expect(formatYearRange("January 2021 - June 2021")).toBe("2021");
  });

  test("falls back to the year of the date", () => {
    expect(formatYearRange(undefined, "2021-01-01T00:00:00.000Z")).toBe("2021");
    expect(formatYearRange(undefined, undefined)).toBe("");
  });
});

describe("splitOrganisation", () => {
  test("company and city", () => {
    expect(splitOrganisation("Accenture Nordics, Helsinki, Finland")).toEqual({
      company: "Accenture Nordics",
      city: "Helsinki",
    });
    expect(splitOrganisation(undefined)).toEqual({
      company: undefined,
      city: undefined,
    });
  });
});

describe("stacks", () => {
  test("toStackLabels keeps technologies only", () => {
    expect(
      toStackLabels(["react", "typescript", "design", "code", "react-native"]),
    ).toEqual(["React", "TypeScript", "React Native"]);
    expect(toStackLabels(undefined)).toEqual([]);
  });

  test("toHeroStack drops Figma and tidies Node.js", () => {
    expect(toHeroStack(["React", "Node.JS", "GraphQL", "Figma"])).toEqual([
      "React",
      "Node.js",
      "GraphQL",
    ]);
  });
});

describe("excerptSentences", () => {
  const text = "One is first. Two is second. Three is third. Four is last.";

  test("keeps the chosen sentences verbatim and marks the gap", () => {
    expect(excerptSentences(text, [0, 2])).toBe(
      "One is first. [...] Three is third.".replace("[...]", "[…]"),
    );
    expect(excerptSentences(text, [0, 1])).toBe("One is first. Two is second.");
  });

  test("returns the text when indices are out of range", () => {
    expect(excerptSentences(text, [9])).toBe(text);
  });
});
