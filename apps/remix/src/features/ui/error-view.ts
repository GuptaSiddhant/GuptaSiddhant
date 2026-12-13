import { isRouteErrorResponse } from "react-router";

export interface ErrorViewOptions {
  /** Status for a page that renders without a route error (a catch-all). */
  status?: number;
  /** Heading for errors other than "not found". */
  title?: string;
  /** Heading for a 404 instead of "This page doesn’t exist.". */
  notFoundTitle?: string;
  /** Explanation instead of the default for the status. */
  message?: string;
}

export interface ErrorView {
  /** HTTP status of the error; 500 for anything that is not a response. */
  status: number;
  /** Mono eyebrow: "404", "Error 500". */
  eyebrow: string;
  title: string;
  message: string;
  /** Stack or response body, for development only. */
  details?: string;
}

const NOT_FOUND_MESSAGE =
  "The link may be old, or the page may have moved in the redesign. Try one of these instead.";
const GENERIC_MESSAGE = "Try again in a moment, or go to one of these pages.";

const TITLES: Record<number, string> = {
  400: "That request didn’t work.",
  401: "You need to sign in to see this page.",
  403: "You can’t open this page.",
  405: "That action isn’t supported.",
};

/**
 * The text of an error page (spec 2.7): the status code, a plain heading and
 * one line of help. Stack traces and messages of thrown errors are returned as
 * `details` only so a caller can show them in development.
 */
export function getErrorView(
  error: unknown,
  options: ErrorViewOptions = {},
): ErrorView {
  const status =
    options.status ?? (isRouteErrorResponse(error) ? error.status : 500);
  const isNotFound = status === 404;

  const title = isNotFound
    ? (options.notFoundTitle ?? "This page doesn’t exist.")
    : (options.title ??
      TITLES[status] ??
      (status >= 500 ? "Something went wrong." : "This page can’t be shown."));

  const message =
    options.message ?? (isNotFound ? NOT_FOUND_MESSAGE : GENERIC_MESSAGE);

  let details: string | undefined;
  if (isRouteErrorResponse(error)) {
    details =
      typeof error.data === "string"
        ? error.data
        : error.data
          ? JSON.stringify(error.data)
          : undefined;
  } else if (error instanceof Error) {
    details = error.stack ?? error.message;
  } else if (error) {
    details = String(error);
  }

  return {
    status,
    eyebrow:
      options.status || isRouteErrorResponse(error) ? String(status) : "Error",
    title,
    message,
    details,
  };
}
