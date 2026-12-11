import { Moon, Sun } from "lucide-react";
import { useLocation } from "react-router";

import { ThemeName } from ".";

const THEME_ENDPOINT = "/theme.css";

/** The theme currently shown: the manual choice, else the OS preference. */
function getEffectiveTheme(): ThemeName {
  const explicit = document.documentElement.dataset.theme;
  if (explicit === ThemeName.Light || explicit === ThemeName.Dark) {
    return explicit;
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? ThemeName.Dark
    : ThemeName.Light;
}

/**
 * Switch theme immediately (no reload, no cross-fade) and remember the choice
 * in a cookie so the server renders `data-theme` on the next request.
 */
export function toggleTheme() {
  const root = document.documentElement;
  const next =
    getEffectiveTheme() === ThemeName.Dark ? ThemeName.Light : ThemeName.Dark;

  // Transitions are switched off for the frame in which the colours change.
  root.classList.add("theme-switching");
  root.dataset.theme = next;
  requestAnimationFrame(() =>
    requestAnimationFrame(() => root.classList.remove("theme-switching")),
  );

  const body = new FormData();
  body.set("theme", next);
  fetch(THEME_ENDPOINT, { method: "POST", body, redirect: "manual" }).catch(
    () => undefined,
  );
}

export function useToggleTheme() {
  return toggleTheme;
}

/**
 * A single icon button (spec 4.14), drawn as two submit buttons of which CSS
 * shows one. Both are in the server markup and `dark:` follows data-theme or
 * the OS, so the visible one always matches the page with or without
 * JavaScript, and there is no flash. Each button states its action in its
 * name ("Switch to dark theme") and posts the theme it switches to, so the
 * form works without JavaScript; with it the click flips the theme in place.
 * The icon shows the theme you will switch to.
 */
export default function ThemeToggleButton() {
  // Without JavaScript the POST redirects back to the page it came from.
  const { pathname, search } = useLocation();

  return (
    <form method="POST" action={THEME_ENDPOINT} className="flex-center">
      <input type="hidden" name="originPath" value={`${pathname}${search}`} />
      <span className="contents dark:hidden">
        <button
          type="submit"
          name="theme"
          value="dark"
          className="btn btn-icon"
          onClick={(event) => {
            event.preventDefault();
            toggleTheme();
          }}
        >
          <Moon className="icon" aria-hidden="true" />
          <span className="visually-hidden">Switch to dark theme</span>
        </button>
      </span>
      <span className="hidden dark:contents">
        <button
          type="submit"
          name="theme"
          value="light"
          className="btn btn-icon"
          onClick={(event) => {
            event.preventDefault();
            toggleTheme();
          }}
        >
          <Sun className="icon" aria-hidden="true" />
          <span className="visually-hidden">Switch to light theme</span>
        </button>
      </span>
    </form>
  );
}
