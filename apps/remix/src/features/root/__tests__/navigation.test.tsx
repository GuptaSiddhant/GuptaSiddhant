/** @vitest-environment jsdom */

import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, test, vi } from "vite-plus/test";

import Navigation, { isCurrentPath } from "../Navigation";

vi.mock("../useRootData", () => ({
  default: () => ({ showWritingInNav: false }),
}));
vi.mock("@gs/search/SearchButton", () => ({
  default: () => <button type="button">Search</button>,
}));
vi.mock("@gs/theme/ThemeToggleButton", () => ({
  default: () => <button type="button">Switch to dark theme</button>,
}));

afterEach(cleanup);

describe("isCurrentPath", () => {
  test("matches the page and its children, not look-alikes", () => {
    expect(isCurrentPath("/work", "/work")).toBe(true);
    expect(isCurrentPath("/work/fa-harmony", "/work")).toBe(true);
    expect(isCurrentPath("/workshop", "/work")).toBe(false);
    expect(isCurrentPath("/", "/work")).toBe(false);
  });
});

describe("Navigation", () => {
  function renderAt(path: string) {
    return render(
      <MemoryRouter initialEntries={[path]}>
        <Navigation />
      </MemoryRouter>,
    );
  }

  test("is a plain list of links in a labelled nav, with no menu button", () => {
    renderAt("/");

    const nav = screen.getByRole("navigation", { name: "Primary" });
    expect(
      Array.from(nav.querySelectorAll("li > a")).map((a) => a.textContent),
    ).toEqual(["Work", "Experience", "Contact"]);
    expect(screen.queryByRole("button", { name: /menu/i })).toBeNull();
    expect(nav.querySelector('[role="menu"], [role="menubar"]')).toBeNull();
    expect(nav.querySelector("[aria-expanded]")).toBeNull();
  });

  test("marks the section of the current page", () => {
    renderAt("/work/fa-harmony");

    expect(
      screen.getByRole("link", { name: "Work" }).getAttribute("aria-current"),
    ).toBe("page");
    expect(
      screen
        .getByRole("link", { name: "Experience" })
        .getAttribute("aria-current"),
    ).toBeNull();
  });

  test("keeps the search and theme controls outside the nav", () => {
    renderAt("/");

    const nav = screen.getByRole("navigation", { name: "Primary" });
    expect(nav.contains(screen.getByRole("button", { name: "Search" }))).toBe(
      false,
    );
    expect(
      screen.getByRole("button", { name: "Switch to dark theme" }),
    ).toBeTruthy();
  });
});
