import { createContext, useContext } from "react";

import { type ThemeName } from "@gs/theme";
import invariant from "@gs/utils/invariant";

interface RootContextValue {
  locale: string;
  /** Manual theme choice; `undefined` follows the OS preference. */
  themeName?: ThemeName;
}

export const RootContext = createContext<RootContextValue | undefined>(
  undefined,
);

export default function useRootContext(): RootContextValue {
  const context = useContext(RootContext);
  invariant(context, "useRootContext must be used within a RootContext");

  return context;
}
