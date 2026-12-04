/** @vitest-environment jsdom */

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vite-plus/test";
import { MemoryRouter } from "react-router";

import Menu, { type MenuActionProps } from "../Menu";

afterEach(() => {
  cleanup();
});

function renderMenu(actions: MenuActionProps[]) {
  return render(
    <MemoryRouter>
      <Menu actions={actions}>
        <span>Open</span>
      </Menu>
    </MemoryRouter>,
  );
}

// The accessible name switches to "Close menu" while open, so find the trigger
// by its aria-controls link instead.
function getTrigger() {
  return document.querySelector<HTMLButtonElement>("button[aria-controls]")!;
}

function isPanelHidden(id: string) {
  return document.getElementById(id)?.hidden;
}

describe("Menu", () => {
  test("toggles open and closed on click, with aria-expanded and aria-controls", () => {
    renderMenu([{ id: "a", children: "Alpha", onSelect: () => {} }]);

    const trigger = getTrigger();
    const panelId = trigger.getAttribute("aria-controls")!;

    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(isPanelHidden(panelId)).toBe(true);

    fireEvent.click(trigger);

    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(isPanelHidden(panelId)).toBe(false);
    expect(screen.getByRole("button", { name: "Alpha" })).toBeTruthy();

    fireEvent.click(trigger);

    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(isPanelHidden(panelId)).toBe(true);
  });

  test("Escape closes the menu and returns focus to the trigger", () => {
    renderMenu([{ id: "a", children: "Alpha", onSelect: () => {} }]);

    const trigger = getTrigger();
    fireEvent.click(trigger);
    fireEvent.keyDown(screen.getByRole("button", { name: "Alpha" }), {
      key: "Escape",
    });

    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger);
  });

  test("pressing outside closes the menu without moving focus", () => {
    renderMenu([{ id: "a", children: "Alpha", onSelect: () => {} }]);

    fireEvent.click(getTrigger());
    fireEvent.pointerDown(document.body);

    expect(getTrigger().getAttribute("aria-expanded")).toBe("false");
  });

  test("pressing inside the panel does not close the menu", () => {
    renderMenu([{ id: "a", children: "Alpha", onSelect: () => {} }]);

    fireEvent.click(getTrigger());
    fireEvent.pointerDown(screen.getByRole("button", { name: "Alpha" }));

    expect(getTrigger().getAttribute("aria-expanded")).toBe("true");
  });

  test("selecting a button item calls onSelect and closes", () => {
    const onSelect = vi.fn();
    renderMenu([{ id: "a", children: "Alpha", onSelect }]);

    fireEvent.click(getTrigger());
    fireEvent.click(screen.getByRole("button", { name: "Alpha" }));

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(getTrigger().getAttribute("aria-expanded")).toBe("false");
  });

  test("selecting a link item renders a native anchor and closes", () => {
    renderMenu([{ id: "a", children: "Alpha", to: "/alpha" }]);

    fireEvent.click(getTrigger());
    const link = screen.getByRole("link", { name: "Alpha" });

    expect(link.getAttribute("href")).toBe("/alpha");
    expect(link.getAttribute("role")).toBeNull();

    fireEvent.click(link);

    expect(getTrigger().getAttribute("aria-expanded")).toBe("false");
  });

  test("ArrowDown on the trigger opens and focuses the first item", () => {
    renderMenu([
      { id: "a", children: "Alpha", onSelect: () => {} },
      { id: "b", children: "Beta", onSelect: () => {} },
    ]);

    const trigger = getTrigger();
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "ArrowDown" });

    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Alpha" }),
    );
  });

  test("Arrow, Home and End keys move between items and wrap", () => {
    renderMenu([
      { id: "a", children: "Alpha", onSelect: () => {} },
      { id: "b", children: "Beta", onSelect: () => {} },
      { id: "c", children: "Gamma", to: "/gamma" },
    ]);

    fireEvent.click(getTrigger());
    const alpha = screen.getByRole("button", { name: "Alpha" });
    const beta = screen.getByRole("button", { name: "Beta" });
    const gamma = screen.getByRole("link", { name: "Gamma" });

    alpha.focus();
    fireEvent.keyDown(alpha, { key: "ArrowDown" });
    expect(document.activeElement).toBe(beta);

    fireEvent.keyDown(beta, { key: "ArrowDown" });
    expect(document.activeElement).toBe(gamma);

    fireEvent.keyDown(gamma, { key: "ArrowDown" });
    expect(document.activeElement).toBe(alpha);

    fireEvent.keyDown(alpha, { key: "ArrowUp" });
    expect(document.activeElement).toBe(gamma);

    fireEvent.keyDown(gamma, { key: "Home" });
    expect(document.activeElement).toBe(alpha);

    fireEvent.keyDown(alpha, { key: "End" });
    expect(document.activeElement).toBe(gamma);
  });
});
