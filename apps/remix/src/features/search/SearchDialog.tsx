import { useFetcher } from "react-router";

import Dialog from "@gs/ui/Dialog";

import SearchInput from "./SearchInput";
import SearchOutput, { type SearchOutputData } from "./SearchOutput";
import { useCommands } from "./commands";
import useSearch from "./context";
import useSearchKeyDown from "./useSearchKeyDown";

/**
 * The search modal (spec 4.15). A native modal `<dialog>` named "Search":
 * focus moves into the input, Tab stays inside, Escape closes and focus goes
 * back to the control that opened it. Results are plain links in groups; the
 * result count is announced through one polite live region. It is not a
 * combobox: arrow keys move between links, Enter follows the focused one.
 */
export default function SearchDialog({
  dialogRef,
}: {
  dialogRef: React.RefObject<HTMLDialogElement | null>;
}): JSX.Element | null {
  const { isSearchOpen, closeSearch } = useSearch();

  const handleSearchKeyDown = useSearchKeyDown();
  const { data, Form, load, state, submit } = useFetcher<SearchOutputData>();
  const commands = useCommands();

  return (
    <Dialog
      id="search"
      label="Search"
      isOpen={isSearchOpen}
      dialogRef={dialogRef}
      closeDialog={closeSearch}
      className="search-dialog"
      onKeyDown={handleSearchKeyDown}
    >
      <SearchInput Form={Form} load={load} state={state} submit={submit} />
      <SearchOutput data={data} commands={commands} state={state} />
    </Dialog>
  );
}
