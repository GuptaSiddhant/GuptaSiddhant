import { Moon, Sun } from "lucide-react";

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
 * A single icon button (spec 4.14). It works without JavaScript (a form POST
 * that sets the cookie) and is enhanced to flip the theme in place. The icon
 * shows the theme you will switch to, and the accessible name states the
 * action. Both are chosen by CSS (`dark:` follows data-theme or the OS), so
 * server and client markup always match and there is no flash.
 */
export default function ThemeToggleButton() {
  return (
    <form method="POST" action={THEME_ENDPOINT} className="flex-center">
      <input type="hidden" name="theme" value="toggle" />
      <button
        type="submit"
        className="btn btn-icon"
        onClick={(event) => {
          event.preventDefault();
          toggleTheme();
        }}
      >
        <Sun className="icon hidden dark:block" aria-hidden="true" />
        <Moon className="icon dark:hidden" aria-hidden="true" />
        <span className="visually-hidden dark:hidden">
          Switch to dark theme
        </span>
        <span className="visually-hidden hidden dark:block">
          Switch to light theme
        </span>
      </button>
    </form>
  );
}
