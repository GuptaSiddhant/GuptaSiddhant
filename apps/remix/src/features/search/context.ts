import { createContext, useContext } from "react";

import invariant from "@gs/utils/invariant";

export interface SearchContextValue {
  isSearchOpen: boolean;
  inputValue: string;
  changeInputValue: (value: string) => void;
  toggleSearchOpen: () => void;
  /** `trigger` is the control that gets focus back when the dialog closes. */
  openSearch: (trigger?: HTMLElement | null) => void;
  closeSearch: () => void;
  openSearchWithInput: (input: string) => void;
  /** Result count message for the polite live region. */
  statusMessage: string;
  setStatusMessage: (message: string) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
  resultsRef: React.RefObject<HTMLDivElement | null>;
}

export const SearchContext = createContext<SearchContextValue | undefined>(
  undefined,
);

export default function useSearch(): SearchContextValue {
  const context = useContext(SearchContext);
  invariant(context, "useSearch must be used within a Search Provider.");

  return context;
}
