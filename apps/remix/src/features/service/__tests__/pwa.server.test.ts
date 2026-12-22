import { describe, expect, test } from "vite-plus/test";

import { getPwaFromRequest, pwaCookie } from "../pwa.server";

const request = (path: string, cookie?: string) =>
  new Request(`https://example.com${path}`, {
    headers: cookie ? { Cookie: cookie } : {},
  });

const getRedirect = (req: Request) =>
  getPwaFromRequest(req).then(
    () => undefined,
    (response: Response) => response,
  );

describe("getPwaFromRequest", () => {
  test("never redirects a visitor without cookies", async () => {
    expect(await getPwaFromRequest(request("/"))).toBe(false);
    expect(await getPwaFromRequest(request("/work?tag=react"))).toBe(false);
    expect(await getPwaFromRequest(request("/?no-pwa"))).toBe(false);
  });

  test("?pwa stores the choice and redirects once, without the parameter", async () => {
    const response = await getRedirect(request("/work?pwa&tag=react"));
    expect(response?.status).toBe(302);
    expect(response?.headers.get("Location")).toBe("/work?tag=react");

    const cookie = response!.headers.get("Set-Cookie")!.split(";")[0];
    expect(await getPwaFromRequest(request("/work", cookie))).toBe(true);
    expect(await getPwaFromRequest(request("/work?pwa", cookie))).toBe(true);
  });

  test("?no-pwa clears a stored choice", async () => {
    const cookie = (await pwaCookie.serialize({ pwa: true })).split(";")[0];
    const response = await getRedirect(request("/?no-pwa", cookie));
    expect(response?.headers.get("Location")).toBe("/");

    const cleared = response!.headers.get("Set-Cookie")!.split(";")[0];
    expect(await getPwaFromRequest(request("/", cleared))).toBe(false);
  });
});
