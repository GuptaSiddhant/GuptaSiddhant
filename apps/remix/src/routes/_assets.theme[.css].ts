import { type ActionFunctionArgs, redirect } from "react-router";

import { parseCookie } from "@gs/service/cookie.server";
import { ThemeName, isThemeName } from "@gs/theme";
import { themeCookie } from "@gs/theme/cookie.server";
import { getSafeRedirectPath } from "@gs/theme/redirect";

/**
 * Stores the manual theme choice. Colours are plain CSS tokens now, so there is
 * no generated stylesheet any more; the route name is kept for the toggle.
 *
 * `theme` is `light`, `dark`, `system` (clear the choice) or `toggle`. Without
 * JavaScript `toggle` cannot know the OS setting, so it flips an explicit
 * choice and otherwise switches to dark.
 */
export async function action({ request }: ActionFunctionArgs) {
  const parsedCookie = await parseCookie(request, themeCookie);
  const formData = await request.formData();

  const redirectTo = getSafeRedirectPath(
    formData.get("originPath")?.toString(),
  );
  const requested = formData.get("theme")?.toString();

  if (requested === "toggle") {
    parsedCookie.theme =
      parsedCookie.theme === ThemeName.Dark ? ThemeName.Light : ThemeName.Dark;
  } else if (requested === "system") {
    delete parsedCookie.theme;
  } else if (isThemeName(requested)) {
    parsedCookie.theme = requested;
  }

  return redirect(redirectTo, {
    headers: { "Set-Cookie": await themeCookie.serialize(parsedCookie) },
  });
}

export function loader() {
  return new Response("Not found", { status: 404 });
}
