import { useRouteLoaderData } from "react-router";

import type { RootLoaderData } from ".";

/**
 * Root loader data that is safe to read anywhere, including inside the root
 * error boundary, where the loader may not have run (or may have failed).
 */
export default function useRootData(): Partial<RootLoaderData> {
  return (
    (useRouteLoaderData("root") as RootLoaderData | undefined | null) ?? {}
  );
}
