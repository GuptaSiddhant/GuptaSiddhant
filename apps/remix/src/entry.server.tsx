import { PassThrough } from "node:stream";
import { renderToPipeableStream } from "react-dom/server";

import { type EntryContext, ServerRouter } from "react-router";
import { createReadableStreamFromReadable } from "@react-router/node";

import { initFirebase } from "@gs/firebase/init.server";
import { appLogger } from "@gs/service/logger.server";
import { getErrorMessage } from "@gs/utils/error";

globalThis.__IS_SERVER__ = typeof window === "undefined";
globalThis.__IS_DEV__ = process.env.NODE_ENV === "development";
const ABORT_DELAY = 5_000;

initFirebase();

export default function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  routerContext: EntryContext,
) {
  appLogger.logRequest(request);

  return new Promise((resolve, reject) => {
    let didError = false;

    const { pipe, abort } = renderToPipeableStream(
      <ServerRouter context={routerContext} url={request.url} />,
      {
        onShellReady: () => {
          const body = new PassThrough();

          responseHeaders.set("Content-Type", "text/html; charset=utf-8");
          responseHeaders.set("x-powered-by", "React Router");

          if (process.env.NODE_ENV !== "production") {
            responseHeaders.set("Cache-Control", "no-store");
          } else {
            responseHeaders.set("Cache-Control", "3600");
            responseHeaders.set("stale-while-revalidate", "86400");
          }

          resolve(
            new Response(createReadableStreamFromReadable(body), {
              headers: responseHeaders,
              status: didError ? 500 : responseStatusCode,
            }),
          );

          pipe(body);
        },

        onShellError: reject,

        onError: (error) => {
          didError = true;
          appLogger.error(getErrorMessage(error));
        },
      },
    );

    setTimeout(abort, ABORT_DELAY);
  });
}

// Logged with console.error so runtime errors show up in Vercel logs.
export function handleError(
  error: unknown,
  { request }: { request: Request },
): void {
  if (request.signal.aborted) return;
  const err = error instanceof Error ? error : new Error(String(error));
  console.error(
    `[handleError] ${request.method} ${request.url}: ${err.message}\n${err.stack ?? ""}`,
  );
  if (err.cause) console.error("[handleError] cause:", err.cause);
  appLogger.error(getErrorMessage(err));
}

declare global {
  // oxlint-disable-next-line no-var -- Global declaration
  var __IS_SERVER__: boolean;
  // oxlint-disable-next-line no-var -- Global declaration
  var __IS_DEV__: boolean;
}
