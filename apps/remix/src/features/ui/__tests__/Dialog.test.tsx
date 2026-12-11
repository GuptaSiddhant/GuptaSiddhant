/** @vitest-environment jsdom */

import {
  act,
  cleanup,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, test } from "vite-plus/test";

import Dialog, { useDialog } from "../Dialog";

// jsdom has no modal <dialog> support; model open/close.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function close() {
    this.removeAttribute("open");
  };
});

afterEach(cleanup);

function Harness(): JSX.Element {
  const { dialogRef, isOpen, openDialog, closeDialog } = useDialog();

  return (
    <>
      <button type="button" onClick={(e) => openDialog(e.currentTarget)}>
        Open
      </button>
      <Dialog
        label="Example"
        isOpen={isOpen}
        closeDialog={closeDialog}
        dialogRef={dialogRef}
      >
        <button type="button" onClick={closeDialog}>
          Close
        </button>
      </Dialog>
    </>
  );
}

describe("Dialog", () => {
  test("is a named modal dialog", () => {
    render(<Harness />);

    act(() => screen.getByRole("button", { name: "Open" }).click());

    const dialog = screen.getByRole("dialog", { name: "Example" });
    expect(dialog.tagName).toBe("DIALOG");
    expect(dialog.hasAttribute("open")).toBe(true);
  });

  test("returns focus to the trigger on close, also when it was not focused", () => {
    render(<Harness />);
    const trigger = screen.getByRole("button", { name: "Open" });
    // Safari does not focus a button on click: focus stays on the body.
    expect(document.activeElement).toBe(document.body);

    act(() => trigger.click());
    act(() => screen.getByRole("button", { name: "Close" }).click());

    expect(document.activeElement).toBe(trigger);
  });

  test("Escape closes it", () => {
    render(<Harness />);
    const trigger = screen.getByRole("button", { name: "Open" });
    act(() => trigger.click());

    const dialog = screen.getByRole("dialog", { name: "Example" });
    act(() => {
      dialog.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
      );
    });

    expect(dialog.hasAttribute("open")).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });
});

describe("useDialog", () => {
  test("starts closed", () => {
    const { result } = renderHook(() => useDialog());
    expect(result.current.isOpen).toBe(false);
  });
});
