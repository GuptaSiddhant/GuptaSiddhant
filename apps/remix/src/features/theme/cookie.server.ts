import { createCookie } from "react-router";

import { parseCookie } from "@gs/service/cookie.server";
import { type ThemeName, isThemeName } from "@gs/theme";

export const themeCookie = createCookie("__gs_theme", {
  path: "/",
  sameSite: "lax",
  maxAge: 60 * 60 * 24 * 365,
});

/** The visitor's manual choice, or `undefined` to follow the OS setting. */
export async function getThemeFromRequest(
  request: Request,
): Promise<ThemeName | undefined> {
  const parsedCookie = await parseCookie(request, themeCookie);

  return isThemeName(parsedCookie.theme) ? parsedCookie.theme : undefined;
}
