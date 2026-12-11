import type { WebSite, WithContext } from "schema-dts";

import { SITE_DESCRIPTION, SITE_ROLE, SITE_TITLE } from "@gs/constants";
import { ThemeName, getThemeFromThemeName } from "@gs/theme";
import type { MetaArgs, MetaDescriptors } from "@gs/types";
import { trimTrailingSlash } from "@gs/utils/paths";

import type { RootLoaderData } from ".";

type RootMetaArgs = MetaArgs<() => RootLoaderData>;

const domainUrl = "https://guptasiddhant.com";
const thumbnailUrl =
  "https://guptasiddhant.com/assets/android-chrome-512x512.png";

export default function meta({
  loaderData: data,
  location,
}: RootMetaArgs): MetaDescriptors {
  const themeName = data?.themeName;
  const isPwa = data?.isPwa ?? false;
  const name = data?.about?.name ?? "Siddhant Gupta";
  const shortName = data?.about?.shortName ?? "GS";
  // The positioning is code-level (spec 1.1), not read from the database.
  const jobTitle = SITE_ROLE;
  const description = SITE_DESCRIPTION;
  const canonicalUrl = `${domainUrl}${trimTrailingSlash(location?.pathname ?? "/")}`;
  const sameAs = [
    data?.about?.link?.github,
    data?.about?.link?.linkedin,
  ].filter((url): url is string => Boolean(url));

  const themeColor = getThemeFromThemeName(themeName).bg.default;
  const lightColor = getThemeFromThemeName(ThemeName.Light).bg.default;
  const darkColor = getThemeFromThemeName(ThemeName.Dark).bg.default;
  // Follow the OS unless the visitor picked a theme manually.
  const themeColorMetas: MetaDescriptors = themeName
    ? [{ name: "theme-color", content: themeColor }]
    : [
        {
          name: "theme-color",
          content: lightColor,
          media: "(prefers-color-scheme: light)",
        },
        {
          name: "theme-color",
          content: darkColor,
          media: "(prefers-color-scheme: dark)",
        },
      ];
  const viewport = [
    "width=device-width",
    "initial-scale=1.0",
    "viewport-fit=cover",
    isPwa ? "maximum-scale=1.0" : "",
  ]
    .filter(Boolean)
    .join(",");

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    url: domainUrl,
    name,
    description,
    thumbnailUrl,
    creator: {
      "@type": "Person",
      name,
      gender: "male",
      jobTitle,
      ...(sameAs.length > 0 ? { sameAs } : {}),
    },
  } satisfies WithContext<WebSite>;

  return [
    { title: SITE_TITLE },
    { tagName: "link", rel: "canonical", href: canonicalUrl },
    { charset: "utf-8" },

    { name: "description", content: description },
    { name: "viewport", content: viewport },
    { name: "application-name", content: shortName },
    { name: "apple-mobile-web-app-title", content: shortName },
    ...themeColorMetas,
    { name: "msapplication-TileColor", content: themeColor },
    { name: "msapplication-config", content: "/assets/browserconfig.xml" },

    // Open graph
    { property: "og:title", content: SITE_TITLE },
    { property: "og:description", content: description },
    { property: "og:url", content: canonicalUrl },
    { property: "og:locale", content: "en_GB" },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: shortName },
    { property: "og:image", content: thumbnailUrl },

    // Twitter
    { name: "twitter:creator", content: "@guptasiddhant9" },
    { name: "twitter:card", content: "summary" },
    { name: "twitter:title", content: SITE_TITLE },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: thumbnailUrl },

    { "script:ld+json": structuredData },
  ];
}
