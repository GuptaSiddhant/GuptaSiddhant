import { Scripts, ScrollRestoration, useRouteError } from "react-router";

import AriaRouterProvider from "@gs/root/AriaRouterProvider";
import { ErrorSection } from "@gs/ui/Error";
import { getErrorView } from "@gs/ui/error-view";
import { createMetaTitle } from "@gs/utils/meta";

import AppLayout from "./AppLayout";
import Document from "./Document";
import useRootData from "./useRootData";

/**
 * Errors (including 404) render inside the full shell: `<html lang>`, a
 * `<title>`, the header/nav, `<main>` with an `<h1>`, and the footer. The
 * HTTP status is the one of the route error (404 for an unknown URL, 500 for
 * a thrown error). Stack traces never render in production.
 */
export default function RootErrorBoundary() {
  const error = useRouteError();
  const { themeName } = useRootData();

  if (!error) return null;

  const { status, title } = getErrorView(error);
  const documentTitle =
    status === 404 ? "Page not found" : status >= 500 ? "Error" : title;

  return (
    <Document error themeName={themeName}>
      <title>{createMetaTitle(documentTitle)}</title>
      <AriaRouterProvider>
        <AppLayout>
          <ErrorSection error={error} />
          <ScrollRestoration />
          <Scripts />
        </AppLayout>
      </AriaRouterProvider>
    </Document>
  );
}
