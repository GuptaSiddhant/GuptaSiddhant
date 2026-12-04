/** @vitest-environment jsdom */

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { afterEach, beforeAll, describe, expect, test } from "vite-plus/test";

import Menu from "@gs/ui/Menu";

import SkipLink from "../SkipLink";
import {
  getExternalLinks,
  internalNavigationLinks,
} from "../useNavigationLinks";

afterEach(cleanup);

// jsdom does not implement CSS.escape, which React Aria uses for item lookups.
beforeAll(() => {
  const css = ((
    globalThis as { CSS?: { escape?: (v: string) => string } }
  ).CSS ??= {});
  css.escape ??= (value: string) => value.replace(/[^\w-]/g, "\\$&");
});

describe("SkipLink", () => {
  test("is a link to the main landmark", () => {
    render(<SkipLink />);

    const link = screen.getByRole("link", { name: "Skip to content" });
    expect(link.getAttribute("href")).toBe("#main");
  });
});

describe("navigation links", () => {
  test("primary navigation has no external or button entries", () => {
    expect(internalNavigationLinks.map((link) => link.to)).toEqual([
      "/about",
      "/projects",
      "/blog",
    ]);
  });

  test("builds contact and social links from the about info", () => {
    const links = getExternalLinks({
      github: "https://github.com/x",
      linkedin: "https://linkedin.com/in/x",
      email: "me@example.com",
    });

    expect(links.map((link) => [link.id, link.to])).toEqual([
      ["GitHub", "https://github.com/x"],
      ["LinkedIn", "https://linkedin.com/in/x"],
      ["Contact", "mailto:me@example.com"],
    ]);
  });

  test("omits links that are not set", () => {
    expect(getExternalLinks({})).toEqual([]);
    expect(getExternalLinks(undefined)).toEqual([]);
  });
});

describe("Menu (React Aria)", () => {
  test("opens from the trigger and exposes menu items", async () => {
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => (
          <Menu
            label="Table of contents"
            actions={[
              { id: "a", children: "First", to: "#first" },
              { id: "b", children: "Second", to: "#second" },
            ]}
          >
            Open
          </Menu>
        ),
      },
    ]);
    render(<Stub />);

    const trigger = await screen.findByRole("button", {
      name: "Table of contents",
    });
    expect(trigger.getAttribute("aria-haspopup")).toBe("true");

    fireEvent.click(trigger);

    const items = await screen.findAllByRole("menuitem");
    expect(items.map((item) => item.textContent)).toEqual(["First", "Second"]);
  });
});
