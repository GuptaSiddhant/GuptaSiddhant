import { type LoaderFunctionArgs } from "react-router";

import { redirectLegacy } from "@gs/utils/legacy-redirect.server";

/** Legacy URL: permanently redirected to the new structure (spec 1.2). */
export function loader({ request }: LoaderFunctionArgs) {
  return redirectLegacy(request);
}
