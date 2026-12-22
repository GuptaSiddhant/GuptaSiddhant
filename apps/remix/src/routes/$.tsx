import { type LoaderFunctionArgs, redirect } from "react-router";

import { ONE_DAY_IN_S } from "@gs/constants";
import { generateCloudinaryUrl } from "@gs/service/cloudinary";
import { appLogger } from "@gs/service/logger.server";
import { isPublicAssetPath } from "@gs/service/public-asset";
import Storage from "@gs/service/storage.server";
import { getErrorMessage } from "@gs/utils/error";
import invariant from "@gs/utils/invariant";

export async function loader({ params, request }: LoaderFunctionArgs) {
  const path = params["*"];
  const { searchParams } = new URL(request.url);

  let response: Response | void;

  try {
    invariant(path, "asset path is required");

    response = await redirectLoader(path);
    if (response) {
      return response;
    }

    invariant(isPublicAssetPath(path), `Error 404 Path not found - ${path}`);

    response = await assetLoader(path, Object.fromEntries(searchParams));
    if (response) {
      return response;
    }

    throw new Error(`Error 404 Path not found - ${path}`);
  } catch (e) {
    appLogger.error(getErrorMessage(e));

    throw new Response(null, { status: 404, statusText: "Not Found" });
  }
}

/**
 * Having a default export makes this a UI route, so an unknown URL renders the
 * root error boundary (full shell, `<title>`, `<h1>`) instead of an empty 404
 * body. Redirects and asset responses from the loader keep working.
 */
export default function CatchAll(): null {
  return null;
}

export function CatchBoundary() {}

async function redirectLoader(path: string): Promise<Response | void> {
  const editPath = "/edit";
  if (path.includes(editPath)) {
    const { pathname } = new URL(path);
    const pathnameWithoutEdit = pathname.replace(editPath, "");

    return redirect(`/admin/editor${pathnameWithoutEdit}`);
  }
}

async function assetLoader(
  path: string,
  params?: Record<string, string>,
): Promise<Response | void> {
  const assetOriginalExts = [
    "mp4",
    "webm",
    "ogg",
    "mp3",
    "wav",
    "flac",
    "json",
  ];
  const assetRedirectExts = [
    "png",
    "jpg",
    "jpeg",
    "gif",
    "webp",
    "avif",
    "heif",
    "heic",
    "jp2",
    "svg",
  ];
  const assetDownloadExts = ["pdf"];

  if (assetOriginalExts.some((ext) => path.endsWith(ext))) {
    const url = await Storage.queryAssetPublicUrl(path);
    invariant(url, `could not get url for asset: '${path}'`);

    return redirect(url);
  }

  if (assetRedirectExts.some((ext) => path.endsWith(ext))) {
    if (await Storage.queryAssetExists(path)) {
      return redirect(generateCloudinaryUrl(path, params), 301);
    }
  }

  if (assetDownloadExts.some((ext) => path.endsWith(ext))) {
    if (await Storage.queryAssetExists(path)) {
      const file = await Storage.downloadAsset(path);
      invariant(file, `could not get file for asset: '${path}'`);
      const ext = path.split(".").pop();

      return new Response(file, {
        status: 200,
        headers: {
          "Content-Type": `image/${ext}`,
          "Cache-Control": `max-age=${ONE_DAY_IN_S}`,
        },
      });
    }
  }
}
