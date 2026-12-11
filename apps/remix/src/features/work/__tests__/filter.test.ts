import { describe, expect, test } from "vite-plus/test";

import {
  countWorkTypes,
  describeWorkResult,
  filterByWorkType,
  getWorkFilterOptions,
  getWorkType,
  parseWorkType,
} from "../filter";

const project = (id: string, tags: string[]) => ({ id, tags });

describe("getWorkType", () => {
  test("code or a programming tag means engineering, any case", () => {
    expect(getWorkType(["design", "code"])).toBe("engineering");
    expect(getWorkType(["React"])).toBe("engineering");
    expect(getWorkType(["typescript", "design"])).toBe("engineering");
    expect(getWorkType(["javascript"])).toBe("engineering");
    expect(getWorkType(["python"])).toBe("engineering");
    expect(getWorkType(["code", "C++"])).toBe("engineering");
    expect(getWorkType(["c++"])).toBe("engineering");
  });

  test("everything else, and no tags, is design", () => {
    expect(getWorkType(["branding", "sketch", "prototype"])).toBe("design");
    expect(getWorkType([])).toBe("design");
    expect(getWorkType()).toBe("design");
  });
});

describe("parseWorkType", () => {
  test("accepts the two types, ignoring case and spaces", () => {
    expect(parseWorkType("engineering")).toBe("engineering");
    expect(parseWorkType(" Design ")).toBe("design");
  });

  test("anything else means all", () => {
    expect(parseWorkType("all")).toBeUndefined();
    expect(parseWorkType("")).toBeUndefined();
    expect(parseWorkType(null)).toBeUndefined();
    expect(parseWorkType(undefined)).toBeUndefined();
    expect(parseWorkType("constructor")).toBeUndefined();
  });
});

describe("filterByWorkType and countWorkTypes", () => {
  const items = [
    project("a", ["react", "design"]),
    project("b", ["branding"]),
    project("c", ["code"]),
    project("d", []),
  ];

  test("keeps the items of the type, in order", () => {
    expect(filterByWorkType(items, "engineering").map((i) => i.id)).toEqual([
      "a",
      "c",
    ]);
    expect(filterByWorkType(items, "design").map((i) => i.id)).toEqual([
      "b",
      "d",
    ]);
  });

  test("no type returns a copy of everything", () => {
    const all = filterByWorkType(items);
    expect(all).toEqual(items);
    expect(all).not.toBe(items);
  });

  test("uses an existing type before the tags", () => {
    expect(
      filterByWorkType(
        [{ id: "x", type: "design" as const, tags: ["code"] }],
        "design",
      ),
    ).toHaveLength(1);
  });

  test("counts add up", () => {
    expect(countWorkTypes(items)).toEqual({
      all: 4,
      engineering: 2,
      design: 2,
    });
    expect(countWorkTypes([])).toEqual({ all: 0, engineering: 0, design: 0 });
  });
});

describe("getWorkFilterOptions", () => {
  const counts = { all: 13, engineering: 5, design: 8 };

  test("links to the base path and to ?type=", () => {
    expect(getWorkFilterOptions(counts, undefined, "/work")).toEqual([
      { label: "All", to: "/work", count: 13, current: true },
      {
        label: "Engineering",
        to: "/work?type=engineering",
        count: 5,
        current: false,
      },
      { label: "Design", to: "/work?type=design", count: 8, current: false },
    ]);
  });

  test("marks only the current type", () => {
    const options = getWorkFilterOptions(counts, "design", "/work");
    expect(options.filter((o) => o.current).map((o) => o.label)).toEqual([
      "Design",
    ]);
  });
});

describe("describeWorkResult", () => {
  test("announces the count and the type", () => {
    expect(describeWorkResult(5, "engineering")).toBe(
      "Showing 5 engineering projects",
    );
    expect(describeWorkResult(13)).toBe("Showing 13 projects");
    expect(describeWorkResult(1, "design")).toBe("Showing 1 design project");
    expect(describeWorkResult(0, "design")).toBe("Showing 0 design projects");
  });
});
