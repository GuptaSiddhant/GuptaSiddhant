import type { ReactNode } from "react";
import { RouterProvider } from "react-aria-components";
import { useHref, useNavigate } from "react-router";

/** Absolute URLs and non-path schemes (mailto:, tel:, https:, //host) must not
 * be resolved by React Router, which would prefix them with the current path. */
const EXTERNAL_HREF = /^([a-z][a-z\d+.-]*:|\/\/)/i;

export function isExternalHref(href: string): boolean {
  return EXTERNAL_HREF.test(href);
}

function useAriaHref(href: string): string {
  const resolved = useHref(href);
  return isExternalHref(href) ? href : resolved;
}

/** React Aria links and menu items navigate through React Router. */
export default function AriaRouterProvider({
  children,
}: {
  children: ReactNode;
}) {
  const navigate = useNavigate();
  return (
    <RouterProvider navigate={navigate} useHref={useAriaHref}>
      {children}
    </RouterProvider>
  );
}
