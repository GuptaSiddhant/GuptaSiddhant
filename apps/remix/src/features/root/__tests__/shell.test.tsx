/** @vitest-environment jsdom */

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vite-plus/test";

import SkipLink from "../SkipLink";
import {
  getExternalLinks,
  getPrimaryNavigationLinks,
  internalNavigationLinks,
} from "../useNavigationLinks";

afterEach(cleanup);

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
      "/work",
      "/experience",
      "/writing",
    ]);
  });

  test("primary navigation shows Writing only when asked and ends with Contact", () => {
    const labels = (writing: boolean) =>
      getPrimaryNavigationLinks(writing).map((link) => link.children);
    expect(labels(false)).toEqual(["Work", "Experience", "Contact"]);
    expect(labels(true)).toEqual(["Work", "Experience", "Writing", "Contact"]);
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
