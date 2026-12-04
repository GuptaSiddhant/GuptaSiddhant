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

/** Switch theme immediately (no reload) and remember the choice in a cookie. */
export function toggleTheme() {
  const next =
    getEffectiveTheme() === ThemeName.Dark ? ThemeName.Light : ThemeName.Dark;
  document.documentElement.dataset.theme = next;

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
 * Works without JavaScript (a form POST that sets the cookie) and is enhanced
 * to flip the theme in place. The icon is picked by CSS, so server and client
 * markup always match.
 */
export default function ThemeToggleButton() {
  return (
    <form method="POST" action={THEME_ENDPOINT} className="flex-center">
      <input type="hidden" name="theme" value="toggle" />
      <button
        type="submit"
        aria-label="Toggle dark mode"
        title="Toggle dark mode"
        className="flex-center size-10 rounded-md text-text-muted hover:bg-surface-2 hover:text-text"
        onClick={(event) => {
          event.preventDefault();
          toggleTheme();
        }}
      >
        <Sun className="hidden dark:block" aria-hidden="true" />
        <Moon className="dark:hidden" aria-hidden="true" />
      </button>
    </form>
  );
}
