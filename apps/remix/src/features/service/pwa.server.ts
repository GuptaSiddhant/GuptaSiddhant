import { createCookie, redirect } from "react-router";
import { parseCookie } from "@gs/service/cookie.server";

export const pwaCookie = createCookie("__gs_pwa");

/**
 * Whether the site runs as an installed app. `?pwa` and `?no-pwa` switch the
 * stored choice, which takes one redirect to save the cookie. Any other
 * request must not redirect: clients without cookies (crawlers, link previews)
 * would be sent to the same URL forever.
 */
export async function getPwaFromRequest(request: Request): Promise<boolean> {
  const parsedCookie = await parseCookie(request, pwaCookie);
  const { searchParams } = new URL(request.url);
  const currentPwa = Boolean(parsedCookie.pwa);
  const pwa = searchParams.has("pwa")
    ? true
    : searchParams.has("no-pwa")
      ? false
      : currentPwa;

  if (pwa !== currentPwa) {
    const url = new URL(request.url);
    url.searchParams.delete("pwa");
    url.searchParams.delete("no-pwa");

    throw redirect(url.pathname + url.search, {
      headers: {
        "Set-Cookie": await pwaCookie.serialize({ ...parsedCookie, pwa }),
      },
    });
  }

  return pwa;
}
