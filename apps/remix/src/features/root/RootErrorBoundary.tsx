import { RouterProvider } from "react-aria-components";
import {
  Scripts,
  ScrollRestoration,
  isRouteErrorResponse,
  useHref,
  useNavigate,
  useRouteError,
} from "react-router";

import CodeBlock from "@gs/ui/CodeBlock";
import { ErrorSection, getErrorResponseTitle } from "@gs/ui/Error";

import AppLayout from "./AppLayout";
import Document from "./Document";
import useRootData from "./useRootData";

/**
 * Errors (including 404) render inside the full shell: `<html lang>`, a
 * `<title>`, the header/nav, `<main>` with an `<h1>`, and the footer.
 */
export default function RootErrorBoundary() {
  const error = useRouteError();
  const navigate = useNavigate();
  const { themeName, about } = useRootData();

  if (!error) return null;

  let caption = "Unknown Error";
  let title: string | undefined;
  let message: string | undefined;
  let details: string | undefined;

  if (isRouteErrorResponse(error)) {
    caption = `Error ${error.status.toString()}`;
    title =
      error.status === 404 ? "Page not found" : getErrorResponseTitle(error);
    message =
      error.status === 404
        ? "Oops! Looks like you tried to visit a page that does not exist."
        : undefined;
    details = typeof error.data === "string" ? error.data : undefined;
  } else if (error instanceof Error) {
    caption = error.name;
    message = error.message;
    details = error.stack;
  } else {
    message = String(error);
  }

  const siteName = about?.name || "Gupta Siddhant";

  return (
    <Document error themeName={themeName}>
      <title>{`${caption}${title ? ` - ${title}` : ""} | ${siteName}`}</title>
      <RouterProvider navigate={navigate} useHref={useHref}>
        <AppLayout>
          <ErrorSection caption={caption} title={title} message={message}>
            {/* Stack traces never render in production. */}
            {__IS_DEV__ && details ? <CodeBlock>{details}</CodeBlock> : null}
          </ErrorSection>
          <ScrollRestoration />
          <Scripts />
        </AppLayout>
      </RouterProvider>
    </Document>
  );
}
