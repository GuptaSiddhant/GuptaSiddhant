import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "react-aria-components";

import { useSearch } from "@gs/search";

/** "⌘K" on Apple platforms, "Ctrl K" elsewhere (decided after hydration). */
function useShortcutHint(): string {
  const [hint, setHint] = useState("Ctrl K");
  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(window.navigator.platform)) setHint("⌘K");
  }, []);

  return hint;
}

/**
 * Search trigger in the header (spec 4.15): icon plus the word "Search" and a
 * shortcut hint from 768px, icon with visually hidden text below. The name is
 * the visible text; the hint is decorative and announced via aria-keyshortcuts.
 */
export default function SearchButton(): JSX.Element {
  const { isSearchOpen, openSearch, closeSearch } = useSearch();
  const hint = useShortcutHint();

  return (
    <Button
      className="btn btn-icon search-btn"
      onPress={(event) => {
        const trigger = (event.target as HTMLElement).closest("button");
        return isSearchOpen ? closeSearch() : openSearch(trigger);
      }}
      aria-haspopup="dialog"
      aria-keyshortcuts="Meta+K Control+K"
    >
      <Search className="icon" aria-hidden="true" />
      <span className="max-md:visually-hidden">Search</span>
      <kbd className="kbd" aria-hidden="true">
        {hint}
      </kbd>
    </Button>
  );
}
