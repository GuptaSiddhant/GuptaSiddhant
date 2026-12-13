import { Search as SearchIcon } from "lucide-react";
import { type FetcherWithComponents } from "react-router";
import { useEffect, useTransition } from "react";

import { CloseIcon, LoadingIcon } from "@gs/icons";
import Button from "@gs/ui/Button";
import Input from "@gs/ui/Input";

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

  useEffect(() => {
    const timeout = setTimeout(() => inputRef.current?.focus(), 1000);

    return () => clearTimeout(timeout);
  }, [inputRef]);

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
      className="relative flex w-full gap-2"
      method="GET"
      action="/search"
      onChange={(e) => {
        const value = inputRef.current?.value || "";
        changeInputValue(value);
        if (isCommand(value)) {
          return;
        }

        startTransition(() => submit(e.currentTarget));
      }}
    >
      <Input
        id="search-input"
        name="query"
        labelClassName="flex-1"
        className="h-14 w-full border border-line-strong pl-11 text-lg"
        type="search"
        aria-label="Search"
        placeholder="Search work, experience, writing"
        inputRef={inputRef}
        autoComplete="off"
        enterKeyHint="search"
        defaultValue={inputValue}
      />

      <label
        role={"presentation"}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-text-subtle flex-center"
        htmlFor="search-input"
        title="Search"
      >
        {isLoading ? (
          <LoadingIcon className="animate-spin" />
        ) : (
          <SearchIcon aria-hidden="true" />
        )}
      </label>

      <Button.Secondary
        title="Close search"
        onClick={closeSearch}
        className="!px-2"
      >
        <CloseIcon />
        <span className="sr-only">Close</span>
      </Button.Secondary>
    </Form>
  );
}
