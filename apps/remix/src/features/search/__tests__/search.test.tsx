/** @vitest-environment jsdom */

import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, test, vi } from "vite-plus/test";

import { getStatusMessage } from "../SearchOutput";
import { CommandItem, SearchResultGroup } from "../SearchResult";
import { SearchContext, type SearchContextValue } from "../context";

afterEach(cleanup);

function renderWithSearch(ui: JSX.Element, closeSearch = vi.fn()) {
  const value = { closeSearch } as unknown as SearchContextValue;

  return render(
    <MemoryRouter>
      <SearchContext.Provider value={value}>{ui}</SearchContext.Provider>
    </MemoryRouter>,
  );
}

describe("getStatusMessage", () => {
  test("announces the count for a query", () => {
    const base = { query: "react", isLoading: false };
    expect(getStatusMessage({ ...base, count: 3 })).toBe("3 results");
    expect(getStatusMessage({ ...base, count: 1 })).toBe("1 result");
    expect(getStatusMessage({ ...base, count: 0 })).toBe(
      "No results for “react”",
    );
  });

  test("stays quiet while loading, for an empty query and for commands", () => {
    expect(
      getStatusMessage({ query: "react", count: 3, isLoading: true }),
    ).toBe("");
    expect(getStatusMessage({ query: "  ", count: 3, isLoading: false })).toBe(
      "",
    );
    expect(getStatusMessage({ query: ">th", count: 1, isLoading: false })).toBe(
      "",
    );
  });
});

describe("SearchResultGroup", () => {
  test("is a labelled group of links with local paths and a year", () => {
    renderWithSearch(
      <SearchResultGroup
        label="Work"
        items={[
          {
            id: "fa-harmony",
            title: "FA Harmony",
            subtitle: "Design system",
            date: "2022-09-20",
            linkUrl: "http://localhost:3000/work/fa-harmony",
          },
        ]}
      />,
    );

    expect(screen.getByRole("heading", { name: "Work" })).toBeTruthy();
    const link = screen.getByRole("link", {
      name: "FA Harmony Design system · 2022",
    });
    expect(link.getAttribute("href")).toBe("/work/fa-harmony");
  });

  test("renders nothing for an empty group", () => {
    const { container } = renderWithSearch(
      <SearchResultGroup label="Work" items={[]} />,
    );
    expect(container.textContent).toBe("");
  });

  test("closes the dialog when a result is followed", () => {
    const closeSearch = vi.fn();
    renderWithSearch(
      <SearchResultGroup label="Work" items={[{ id: "a", title: "A" }]} />,
      closeSearch,
    );

    screen.getByRole("link", { name: "A" }).click();
    expect(closeSearch).toHaveBeenCalled();
  });
});

describe("CommandItem", () => {
  test("is a button that closes the dialog, then runs the command", () => {
    const closeSearch = vi.fn();
    const onClick = vi.fn();
    renderWithSearch(
      <CommandItem id="theme" title="Toggle theme" onClick={onClick} />,
      closeSearch,
    );

    screen.getByRole("button", { name: "Toggle theme" }).click();
    expect(closeSearch).toHaveBeenCalled();
    expect(onClick).toHaveBeenCalled();
  });
});
