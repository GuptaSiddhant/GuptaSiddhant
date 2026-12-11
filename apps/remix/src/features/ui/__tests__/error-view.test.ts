import { describe, expect, test } from "vite-plus/test";

import { getErrorView } from "../error-view";

describe("getErrorView", () => {
  test("a 404 has the status as eyebrow and the spec heading", () => {
    expect(getErrorView(undefined, { status: 404 })).toMatchObject({
      status: 404,
      eyebrow: "404",
      title: "This page doesn’t exist.",
    });
  });

  test("a not-found heading can be replaced, other statuses use `title`", () => {
    expect(
      getErrorView(undefined, {
        status: 404,
        notFoundTitle: "This project doesn’t exist.",
        title: "Problem",
      }).title,
    ).toBe("This project doesn’t exist.");

    expect(
      getErrorView(new Error("boom"), { title: "Problem." }),
    ).toMatchObject({ status: 500, eyebrow: "Error", title: "Problem." });
  });

  test("an error is generic and carries its stack only as details", () => {
    const view = getErrorView(new Error("secret"));

    expect(view.title).toBe("Something went wrong.");
    expect(view.message).not.toContain("secret");
    expect(view.details).toContain("secret");
  });

  test("nothing thrown still renders", () => {
    expect(getErrorView(undefined)).toMatchObject({
      status: 500,
      eyebrow: "Error",
      details: undefined,
    });
  });
});
