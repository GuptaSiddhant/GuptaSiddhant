import {
  type LoaderFunctionArgs,
  type MiddlewareFunction,
  redirect,
} from "react-router";

import { ONE_DAY_IN_S } from "@gs/constants";
import { parseImageParams, resizeImage } from "@gs/service/image.server";
import { appLogger } from "@gs/service/logger.server";
import { isPublicAssetPath } from "@gs/service/public-asset";
import Storage from "@gs/service/storage.server";
import { getErrorMessage } from "@gs/utils/error";
import invariant from "@gs/utils/invariant";

const REDIRECT_EXTS = ["mp4", "webm", "ogg", "mp3", "wav", "flac", "json"];
/** Resized on request; served as stored when the URL has no parameters. */
const RESIZE_EXTS = ["png", "jpg", "jpeg", "webp", "avif"];
/** Always served as stored. */
const ORIGINAL_EXTS = ["gif", "svg", "heif", "heic", "jp2", "pdf"];

/**
 * Resizing happens once per URL: the CDN keeps the result for a day and then
 * serves it while refreshing, so a replaced image shows up within about a day.
 */
const ASSET_HEADERS = {
  "Cache-Control": `public, max-age=${ONE_DAY_IN_S}, s-maxage=${ONE_DAY_IN_S}, stale-while-revalidate=${30 * ONE_DAY_IN_S}`,
  "X-Content-Type-Options": "nosniff",
};

/**
 * Assets are answered here, before any loader runs: the root loader would add
 * database reads and cookies, and cookies stop the CDN from caching.
 */
export const middleware: MiddlewareFunction<Response>[] = [
  async ({ params, request }, next) => {
    const path = params["*"];
    if (!path) return next();

    try {
      const response =
        (await redirectLoader(path)) ??
        (isPublicAssetPath(path)
          ? await assetLoader(path, new URL(request.url).searchParams)
          : undefined);
      if (response) return response;
    } catch (e) {
      appLogger.error(getErrorMessage(e));
    }

    return next();
  },
];

export function loader({ params }: LoaderFunctionArgs) {
  appLogger.error(`Error 404 Path not found - ${params["*"]}`);

  throw new Response(null, { status: 404, statusText: "Not Found" });
}

/**
 * Having a default export makes this a UI route, so an unknown URL renders the
 * root error boundary (full shell, `<title>`, `<h1>`) instead of an empty 404
 * body.
 */
export default function CatchAll(): null {
  return null;
}

export function CatchBoundary() {}

async function redirectLoader(path: string): Promise<Response | undefined> {
  const editPath = "/edit";
  if (path.includes(editPath)) {
    const { pathname } = new URL(path);
    const pathnameWithoutEdit = pathname.replace(editPath, "");

    return redirect(`/admin/editor${pathnameWithoutEdit}`);
  }
}

async function assetLoader(
  path: string,
  searchParams: URLSearchParams,
): Promise<Response | undefined> {
  const ext = path.split(".").pop()?.toLowerCase() ?? "";

  // Large or streamed files: the browser fetches them from the bucket.
  if (REDIRECT_EXTS.includes(ext)) {
    const url = await Storage.queryAssetPublicUrl(path);
    invariant(url, `could not get url for asset: '${path}'`);

    return redirect(url);
  }

  if (RESIZE_EXTS.includes(ext) || ORIGINAL_EXTS.includes(ext)) {
    const file = await Storage.downloadAsset(path);
    const box = RESIZE_EXTS.includes(ext)
      ? parseImageParams(searchParams)
      : undefined;

    if (!box) {
      return new Response(file, {
        headers: {
          ...ASSET_HEADERS,
          "Content-Type": getContentType(file, ext),
        },
      });
    }

    const image = await resizeImage(
      new Uint8Array(await file.arrayBuffer()),
      box,
    );

    return new Response(image, {
      headers: { ...ASSET_HEADERS, "Content-Type": "image/webp" },
    });
  }
}

function getContentType(file: File, ext: string): string {
  if (file.type) return file.type;
  if (ext === "pdf") return "application/pdf";
  if (ext === "svg") return "image/svg+xml";

  return `image/${ext === "jpg" ? "jpeg" : ext}`;
}
