import { type LinkDescriptor } from "react-router";

import geistFontUrl from "@gs/styles/fonts/geist-latin-wght.woff2?url";
import serifFontUrl from "@gs/styles/fonts/source-serif-4-latin-roman.woff2?url";
import tailwindStyles from "@gs/styles/tailwind.css?url";

/** One stylesheet: Tailwind v4 output including tokens, fonts and components. */
const stylesheets = [tailwindStyles];

const FirebaseStoragePreconnectLink: LinkDescriptor = {
  rel: "preconnect",
  href: "https://firebasestorage.googleapis.com",
};

/**
 * Only the two fonts that paint above the fold are preloaded: Geist (body, UI)
 * and the Source Serif 4 roman (headings). Mono and italic load on demand.
 * The URLs are fingerprinted by Vite, so they match the @font-face sources.
 */
const fontPreloadLinks: LinkDescriptor[] = [geistFontUrl, serifFontUrl].map(
  (href) => ({
    rel: "preload",
    href,
    type: "font/woff2",
    crossOrigin: "anonymous",
    as: "font",
  }),
);

export const faviconLinks: LinkDescriptor[] = [
  { rel: "favicon", href: "/favicon.ico" },
  { rel: "shortcut icon", href: "/favicon.ico" },
  {
    rel: "apple-touch-icon",
    sizes: "180x180",
    href: "/assets/apple-touch-icon.png",
  },
  {
    rel: "icon",
    type: "image/png",
    sizes: "32x32",
    href: "/assets/favicon-32x32.png",
  },
  {
    rel: "icon",
    type: "image/png",
    sizes: "16x16",
    href: "/assets/favicon-16x16.png",
  },
  {
    rel: "mask-icon",
    href: "/assets/safari-pinned-tab.svg",
    color: "#5bbad5",
  },
];

export default function links(): LinkDescriptor[] {
  return [
    FirebaseStoragePreconnectLink,
    ...fontPreloadLinks,
    { rel: "manifest", href: "/site.webmanifest" },
    ...faviconLinks,
    ...stylesheets.map((href) => ({ rel: "stylesheet", href })),
  ];
}
