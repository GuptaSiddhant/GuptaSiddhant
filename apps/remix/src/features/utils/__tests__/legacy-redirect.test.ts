import { describe, expect, test } from "vite-plus/test";

import { redirectLegacy } from "../legacy-redirect.server";

const get = (path: string) =>
  redirectLegacy(new Request(`https://guptasiddhant.com${path}`));

describe("redirectLegacy", () => {
  test.each([
    ["/projects", "/work"],
    ["/projects/klarna?utm=1", "/work/klarna?utm=1"],
    ["/blog/passport-concept", "/writing/passport-concept"],
    ["/blog?tag=design", "/writing?tag=design"],
    ["/about", "/experience"],
    ["/about/#career", "/experience"],
    ["/career/accenture", "/experience#accenture"],
    ["/education/aalto-ms-hcid", "/experience#aalto-ms-hcid"],
  ])("%s is a 301 to %s", (from, to) => {
    const response = get(from);

    expect(response.status).toBe(301);
    expect(response.headers.get("Location")).toBe(to);
  });

  test("throws a 404 for a URL that is not legacy", () => {
    try {
      get("/work");
      expect.unreachable();
    } catch (error) {
      expect((error as Response).status).toBe(404);
    }
  });
});
