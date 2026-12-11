import { beforeAll, describe, expect, test, vi } from "vite-plus/test";

import { ModelName } from "@gs/models";

const index = {
  id: "projects",
  published: {
    id: "published",
    title: "Published",
    model: "projects",
    linkUrl: "/projects/published/",
    date: "2021-01-01T00:00:00.000Z",
  },
  draft: {
    id: "draft",
    title: "Draft",
    model: "projects",
    draft: true,
    linkUrl: "/projects/draft/",
    date: "2022-01-01T00:00:00.000Z",
  },
};

vi.mock("@gs/service/database.server", () => ({
  default: class {
    queryById = async () => index;
  },
}));

let query: typeof import("../service.server").querySummaryItemsByModelName;

beforeAll(async () => {
  // Drafts used to leak in every non-production run (`__IS_DEV__`).
  (globalThis as { __IS_DEV__?: boolean }).__IS_DEV__ = true;
  ({ querySummaryItemsByModelName: query } = await import("../service.server"));
});

describe("querySummaryItemsByModelName", () => {
  test("never returns drafts by default, even in development", async () => {
    const items = await query(ModelName.Projects);

    expect(items.map(({ id }) => id)).toEqual(["published"]);
  });

  test("returns drafts when asked (signed-in editors)", async () => {
    const items = await query(ModelName.Projects, true);

    expect(items.map(({ id }) => id)).toEqual(["draft", "published"]);
  });

  test("rewrites stored link URLs to the current structure", async () => {
    const [item] = await query(ModelName.Projects);

    expect(item?.linkUrl).toBe("/work/published");
  });
});
