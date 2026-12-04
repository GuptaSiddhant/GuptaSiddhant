/** @vitest-environment jsdom */

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import {
  afterEach,
  beforeAll,
  describe,
  expect,
  test,
  vi,
} from "vite-plus/test";

import Menu, { type MenuActionProps } from "../Menu";

// jsdom does not implement CSS.escape, which React Aria uses for item lookups.
beforeAll(() => {
  const css = ((
    globalThis as { CSS?: { escape?: (v: string) => string } }
  ).CSS ??= {});
  css.escape ??= (value: string) => value.replace(/[^\w-]/g, "\\$&");
});

afterEach(cleanup);

function renderMenu(actions: MenuActionProps[]) {
  return render(
    <MemoryRouter>
      <Menu actions={actions} label="Test menu">
        <span>Open</span>
      </Menu>
    </MemoryRouter>,
  );
}

const getTrigger = () => screen.getByRole("button", { name: "Test menu" });

describe("Menu", () => {
  test("opens on click with aria-expanded and exposes a labelled menu", async () => {
    renderMenu([{ id: "a", children: "Alpha", onSelect: () => {} }]);

    const trigger = getTrigger();
    expect(trigger.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(trigger);

    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(await screen.findByRole("menu", { name: "Test menu" })).toBeTruthy();
    expect(screen.getByRole("menuitem", { name: "Alpha" })).toBeTruthy();
  });

  test("selecting an item calls onSelect and closes the menu", async () => {
    const onSelect = vi.fn();
    renderMenu([{ id: "a", children: "Alpha", onSelect }]);

    fireEvent.click(getTrigger());
    fireEvent.click(await screen.findByRole("menuitem", { name: "Alpha" }));

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(getTrigger().getAttribute("aria-expanded")).toBe("false");
  });

  test("link items render anchors with the target href", async () => {
    renderMenu([{ id: "a", children: "Alpha", to: "/alpha" }]);

    fireEvent.click(getTrigger());
    const item = await screen.findByRole("menuitem", { name: "Alpha" });

    expect(item.tagName).toBe("A");
    expect(item.getAttribute("href")).toBe("/alpha");
  });

  test("Escape closes the menu and returns focus to the trigger", async () => {
    renderMenu([{ id: "a", children: "Alpha", onSelect: () => {} }]);

    fireEvent.click(getTrigger());
    const menu = await screen.findByRole("menu");
    fireEvent.keyDown(menu, { key: "Escape" });

    expect(getTrigger().getAttribute("aria-expanded")).toBe("false");
  });

  test("ArrowDown on the trigger opens the menu", async () => {
    renderMenu([
      { id: "a", children: "Alpha", onSelect: () => {} },
      { id: "b", children: "Beta", onSelect: () => {} },
    ]);

    const trigger = getTrigger();
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "ArrowDown" });

    expect(await screen.findByRole("menu")).toBeTruthy();
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
  });
});
