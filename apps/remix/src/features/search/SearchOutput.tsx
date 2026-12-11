import { useEffect, useMemo } from "react";

import type { SummaryItem } from "@gs/summary";

import { CommandItem, SearchResultGroup } from "./SearchResult";
import type { Command } from "./commands";
import { isCommand } from "./commands";
import useSearch from "./context";

export interface SearchOutputData {
  projects?: SummaryItem[];
  blog?: SummaryItem[];
  career?: SummaryItem[];
  education?: SummaryItem[];
}

const GROUPS: { key: keyof SearchOutputData; label: string }[] = [
  { key: "projects", label: "Work" },
  { key: "career", label: "Experience" },
  { key: "blog", label: "Writing" },
  { key: "education", label: "Education" },
];

function countResults(data?: SearchOutputData): number {
  if (!data || typeof data !== "object") {
    return 0;
  }

  return Object.values(data).reduce(
    (total, items) => total + (Array.isArray(items) ? items.length : 0),
    0,
  );
}

/** What the live region says; empty while loading or before any query. */
export function getStatusMessage({
  query,
  count,
  isLoading,
}: {
  query: string;
  count: number;
  isLoading: boolean;
}): string {
  const trimmed = query.trim();
  if (isLoading || !trimmed || isCommand(trimmed)) {
    return "";
  }

  return count === 0
    ? `No results for “${trimmed}”`
    : `${count} ${count === 1 ? "result" : "results"}`;
}

export default function SearchOutput({
  data,
  commands,
  state,
}: {
  data?: SearchOutputData;
  commands: Command[];
  state: "idle" | "loading" | "submitting";
}): JSX.Element | null {
  const { resultsRef, inputValue, statusMessage, setStatusMessage } =
    useSearch();
  const cmdMode = isCommand(inputValue);
  const count = useMemo(() => countResults(data), [data]);
  const isLoading = state !== "idle";

  // One persistent region, so each change is announced (WCAG 4.1.3).
  useEffect(() => {
    setStatusMessage(getStatusMessage({ query: inputValue, count, isLoading }));
  }, [inputValue, count, isLoading, setStatusMessage]);

  return (
    <>
      <div role="status" className="visually-hidden">
        {statusMessage}
      </div>

      <div
        ref={resultsRef}
        className="search-results"
        aria-busy={isLoading || undefined}
      >
        {cmdMode ? (
          <ul>
            {commands.map((command) => (
              <li key={command.id}>
                <CommandItem {...command} />
              </li>
            ))}
          </ul>
        ) : count === 0 ? (
          <p className="search-empty">
            {inputValue.trim()
              ? `No results for “${inputValue.trim()}”`
              : "Type to search work, experience and writing."}
          </p>
        ) : (
          GROUPS.map(({ key, label }) => (
            <SearchResultGroup key={key} label={label} items={data?.[key]} />
          ))
        )}
      </div>
    </>
  );
}
