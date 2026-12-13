import { KeyboardKey } from "@gs/hooks/useShortcutsCallback";
import useStableCallback from "@gs/hooks/useStableCallback";

import useSearch from "./context";

const inputTagNames = ["input", "textarea", "select"];
const alphanumerics = "abcdefghijklmnopqrstuvwxyz0123456789".split("");

export default function useSearchKeyDown() {
  const { inputRef, resultsRef, closeSearch } = useSearch();

  return useStableCallback((event: React.KeyboardEvent<HTMLDialogElement>) => {
    const activeElement = window.document.activeElement as HTMLElement | null;

    // Cmd/Ctrl+K toggles. The global handler ignores keys typed in a field,
    // and the search field is one, so close from here.
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      return closeSearch();
    }
    if (event.metaKey || event.ctrlKey || event.altKey) {
      return;
    }

    // Do not react to keydown events if an input field is focussed,
    // unless it is the search input field.
    if (
      activeElement &&
      inputTagNames.includes(activeElement.tagName.toLowerCase()) &&
      activeElement.id !== inputRef.current?.id
    ) {
      return;
    }

    // Typing while a result is focused goes back to the search field. Space is
    // left alone on buttons and links so it still activates them.
    if (
      [KeyboardKey.BACKSPACE, ...alphanumerics]
        .map((k) => k.toLowerCase())
        .includes(event.key.toLowerCase())
    ) {
      return inputRef.current?.focus();
    }

    // Results

    const results = resultsRef.current?.querySelectorAll("a[href], button");
    if (!results) {
      return;
    }

    const { activeIndex, focusElementAtIndex } = getResultHelpers(
      results,
      activeElement,
    );

    // If down arrow is pressed, focus the next result.
    if (event.key === KeyboardKey.ARROW_DOWN) {
      event.preventDefault();

      if (activeIndex === results.length - 1) {
        return focusElementAtIndex(0);
      }
      return focusElementAtIndex(activeIndex + 1);
    }

    // If up arrow is pressed, focus the next result.
    if (event.key === KeyboardKey.ARROW_UP) {
      event.preventDefault();

      if (activeIndex <= 0) {
        return focusElementAtIndex(results.length - 1);
      }
      return focusElementAtIndex(activeIndex - 1);
    }
  });
}

function getResultHelpers(
  results: NodeListOf<Element>,
  activeElement: HTMLElement | null,
) {
  return {
    activeIndex: [...results].findIndex((result) => result === activeElement),
    focusElementAtIndex: (index: number) =>
      (results.item(index) as HTMLElement).focus(),
  };
}
