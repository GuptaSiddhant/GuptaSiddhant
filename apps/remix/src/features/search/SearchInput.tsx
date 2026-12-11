import { Search as SearchIcon } from "lucide-react";
import { useEffect, useTransition } from "react";
import { type FetcherWithComponents } from "react-router";

import { LoadingIcon } from "@gs/icons";

import { SearchOutputData } from "./SearchOutput";
import { isCommand } from "./commands";
import useSearch from "./context";

export default function SearchInput({
  Form,
  submit,
  state,
  load,
}: Pick<
  FetcherWithComponents<SearchOutputData>,
  "Form" | "submit" | "state" | "load"
>): JSX.Element | null {
  const { closeSearch, inputRef, isSearchOpen, inputValue, changeInputValue } =
    useSearch();
  const [isPending, startTransition] = useTransition();
  const isLoading = state === "submitting" || state === "loading" || isPending;

  // Opening the dialog loads the suggestions for an empty query.
  useEffect(() => {
    const input = inputRef.current;
    if (isCommand(input?.value)) {
      return;
    }

    if (isSearchOpen) {
      load("/search");
    }
  }, [isSearchOpen, load, inputRef]);

  return (
    <Form
      className="search-bar"
      method="GET"
      action="/search"
      role="search"
      aria-busy={isLoading}
      onSubmit={(event) => {
        // Enter in the field must not leave the page: it is a live filter.
        event.preventDefault();
      }}
      onChange={(e) => {
        const value = inputRef.current?.value || "";
        changeInputValue(value);
        if (isCommand(value)) {
          return;
        }

        startTransition(() => submit(e.currentTarget));
      }}
    >
      <label htmlFor="search-input" className="visually-hidden">
        Search
      </label>
      <span className="search-icon" aria-hidden="true">
        {isLoading ? (
          <LoadingIcon className="animate-spin" />
        ) : (
          <SearchIcon className="icon" />
        )}
      </span>
      <input
        id="search-input"
        name="query"
        type="search"
        className="search-input"
        placeholder="Search work, experience, writing"
        ref={inputRef}
        autoComplete="off"
        enterKeyHint="search"
        defaultValue={inputValue}
      />
      <button
        type="button"
        className="btn btn-secondary search-close"
        onClick={closeSearch}
      >
        Close
      </button>
    </Form>
  );
}
