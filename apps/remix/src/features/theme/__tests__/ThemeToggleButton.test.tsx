/** @vitest-environment jsdom */

import { cleanup, render } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, test } from "vite-plus/test";

import ThemeToggleButton from "../ThemeToggleButton";

afterEach(cleanup);

describe("ThemeToggleButton", () => {
  function renderToggle() {
    return render(
      <MemoryRouter initialEntries={["/work/fa-harmony?x=1"]}>
        <ThemeToggleButton />
      </MemoryRouter>,
    );
  }

  test("is a form that posts the theme to switch to, so it works without JS", () => {
    const { container } = renderToggle();

    const form = container.querySelector("form")!;
    expect(form.method).toBe("post");
    expect(form.getAttribute("action")).toBe("/theme.css");

    const buttons = Array.from(form.querySelectorAll("button"));
    expect(buttons.map((b) => [b.name, b.value, b.textContent])).toEqual([
      ["theme", "dark", "Switch to dark theme"],
      ["theme", "light", "Switch to light theme"],
    ]);
  });

  test("names the action instead of using aria-pressed, and hides the icons", () => {
    const { container } = renderToggle();

    expect(container.querySelector("[aria-pressed]")).toBeNull();
    for (const svg of container.querySelectorAll("svg")) {
      expect(svg.getAttribute("aria-hidden")).toBe("true");
    }
  });

  test("returns to the current page after a no-JS post", () => {
    const { container } = renderToggle();

    const origin = container.querySelector<HTMLInputElement>(
      'input[name="originPath"]',
    );
    expect(origin?.value).toBe("/work/fa-harmony?x=1");
  });
});
