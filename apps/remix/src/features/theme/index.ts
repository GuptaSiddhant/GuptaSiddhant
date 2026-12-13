/**
 * Theme handling.
 *
 * By default the site follows `prefers-color-scheme` (CSS only, no cookie).
 * A manual choice is stored in the `__gs_theme` cookie and rendered as
 * `<html data-theme="light|dark">`, which overrides the OS preference.
 * The colour tokens themselves live in `styles/tokens.css`.
 */
export enum ThemeName {
  Dark = "dark",
  Light = "light",
}

/** Used where a single fixed theme is needed (social image, manifest). */
export const DEFAULT_THEME = ThemeName.Dark;

/** Canvas / surface colours, mirrored from `styles/tokens.css` (tested). */
const themeColors = {
  [ThemeName.Light]: { canvas: "#f7f7f3", surface: "#ffffff", fg: "#15171c" },
  [ThemeName.Dark]: { canvas: "#0f1115", surface: "#171a20", fg: "#ecedef" },
} as const;

export function getThemeFromThemeName(themeName?: ThemeName) {
  const { canvas, surface, fg } =
    themeColors[
      themeName === ThemeName.Light ? ThemeName.Light : ThemeName.Dark
    ];

  return {
    text: { default: fg },
    bg: { default: canvas, primary: surface },
  };
}

export function isThemeName(value: unknown): value is ThemeName {
  return value === ThemeName.Dark || value === ThemeName.Light;
}
