import { describe, expect, test } from "vite-plus/test";

import type { SummaryItem } from "@gs/summary";

import {
  estimateReadingMinutes,
  formatDayMonth,
  formatFullDate,
  formatReadingTime,
  getAdjacentPosts,
  getOriginalPublication,
  groupPostsByYear,
} from "../helpers";

const post = (id: string, date?: string, extra: Partial<SummaryItem> = {}) =>
  ({ id, title: `Title ${id}`, model: "blog", date, ...extra }) as SummaryItem;

describe("estimateReadingMinutes", () => {
  test("is at least one minute and ignores code", () => {
    expect(estimateReadingMinutes(undefined)).toBe(1);
    expect(estimateReadingMinutes("Short.")).toBe(1);
    const words = Array.from({ length: 450 }, () => "word").join(" ");
    expect(estimateReadingMinutes(words)).toBe(3);
    expect(
      estimateReadingMinutes(`${words}\n\n\`\`\`ts\n${words}\n\`\`\``),
    ).toBe(3);
  });

  test("link targets and markup do not count", () => {
    expect(
      estimateReadingMinutes(
        `## Heading\n\n[${"a ".repeat(10)}](https://example.com/${"x".repeat(2000)})`,
      ),
    ).toBe(1);
  });

  test("formats", () => {
    expect(formatReadingTime(4)).toBe("4 min read");
  });
});

describe("dates", () => {
  test("format in UTC", () => {
    expect(formatDayMonth("2017-05-18T00:00:00.000Z")).toBe("18 May");
    expect(formatFullDate("2017-05-18T23:59:00.000Z")).toBe("18 May 2017");
    expect(formatDayMonth(undefined)).toBe("");
    expect(formatFullDate("nonsense")).toBe("");
  });
});

describe("groupPostsByYear", () => {
  test("groups newest first and adds the reading time", () => {
    const years = groupPostsByYear(
      [
        post("old", "2017-05-18T00:00:00.000Z"),
        post("new-b", "2024-03-01T00:00:00.000Z"),
        post("new-a", "2024-11-20T00:00:00.000Z", { subtitle: "Sub" }),
      ],
      { "new-a": 5 },
    );

    expect(years.map((y) => [y.year, y.posts.map((p) => p.id)])).toEqual([
      ["2024", ["new-a", "new-b"]],
      ["2017", ["old"]],
    ]);
    expect(years[0]?.posts[0]).toMatchObject({
      day: "20 Nov",
      iso: "2024-11-20",
      description: "Sub",
      readingTime: "5 min read",
    });
    expect(years[0]?.posts[1]?.readingTime).toBeUndefined();
  });

  test("works with a single post and with none", () => {
    expect(groupPostsByYear([post("only", "2020-01-02")])).toHaveLength(1);
    expect(groupPostsByYear([])).toEqual([]);
  });
});

describe("getAdjacentPosts", () => {
  const items = [
    post("a", "2020-01-01"),
    post("b", "2021-01-01"),
    post("c", "2022-01-01"),
    post("draft", "2023-01-01", { draft: true }),
  ];

  test("newer and older neighbours, skipping drafts", () => {
    expect(getAdjacentPosts(items, "b")).toEqual({
      newer: { id: "c", title: "Title c" },
      older: { id: "a", title: "Title a" },
    });
    expect(getAdjacentPosts(items, "c").newer).toBeUndefined();
    expect(getAdjacentPosts(items, "a").older).toBeUndefined();
    expect(getAdjacentPosts(items, "missing")).toEqual({});
  });
});

describe("getOriginalPublication", () => {
  test("names a known publication", () => {
    expect(
      getOriginalPublication([
        { type: "blog", url: "https://medium.com/@x/post-123" },
      ]),
    ).toEqual({ name: "Medium", url: "https://medium.com/@x/post-123" });
  });

  test("uses the host for others and ignores this site and other links", () => {
    expect(
      getOriginalPublication([
        { type: "homepage", url: "https://example.com" },
        { type: "blog", url: "https://guptasiddhant.com/writing/x" },
        { type: "blog", url: "https://www.example.org/a" },
      ]),
    ).toEqual({ name: "example.org", url: "https://www.example.org/a" });
    expect(getOriginalPublication([])).toBeUndefined();
    expect(getOriginalPublication(undefined)).toBeUndefined();
  });
});
