import { redirect } from "react-router";

import { getLegacyRedirect } from "./paths";

/**
 * Permanent (301) redirect from a URL of the previous site structure to its
 * new location, keeping the query string. Used by the thin legacy routes
 * (`/projects/*`, `/blog/*`, `/about/*`, `/career/*`, `/education/*`).
 */
export function redirectLegacy(request: Request): Response {
  const target = getLegacyRedirect(new URL(request.url));

  if (!target) {
    throw new Response(null, { status: 404, statusText: "Not Found" });
  }

  return redirect(target, 301);
}
