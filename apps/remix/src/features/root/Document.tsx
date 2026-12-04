import { Links, Meta } from "react-router";
import { LucideProvider } from "lucide-react";

import type { ThemeName } from "@gs/theme";

import SkipLink from "./SkipLink";

export interface DocumentProps {
  children: React.ReactNode;
  error?: boolean;
  /** Manual theme choice; omitted to follow `prefers-color-scheme`. */
  themeName?: ThemeName;
}

export default function Document({
  children,
  error,
  themeName,
}: DocumentProps): JSX.Element | null {
  return (
    <html lang="en" dir="ltr" data-theme={themeName}>
      <head>
        {error ? (
          <>
            <meta charSet="utf-8" />
            <meta
              name="viewport"
              content="width=device-width, initial-scale=1"
            />
          </>
        ) : (
          <Meta />
        )}
        <Links />
      </head>
      <body>
        <SkipLink />
        {/* Default icon size (override with the `size` prop). */}
        <LucideProvider size={24} strokeWidth={2}>
          {children}
        </LucideProvider>
      </body>
    </html>
  );
}
