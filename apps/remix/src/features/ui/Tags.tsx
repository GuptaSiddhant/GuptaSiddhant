import clsx from "clsx";
import { type ComponentPropsWithoutRef } from "react";

import { type BaseProps } from "@gs//types";
import { capitalize } from "@gs/utils/format";

export default {
  List: TagList,
  Tag: Tag,
  Button: TagButton,
  Checkbox: TagCheckbox,
};

function TagList({
  tags,
  className,
  TagComponent = ({ tag }) => <Tag>{tag}</Tag>,
  prefixElement,
  suffixElement,
  limitBy,
}: {
  tags: string[];
  className?: string;
  tagElement?: JSX.Element;
  TagComponent?: (props: { tag: string }) => JSX.Element;
  prefixElement?: JSX.Element;
  suffixElement?: JSX.Element;
  limitBy?: number;
}): JSX.Element {
  const limit = limitBy ?? tags.length;
  return (
    <fieldset
      className={clsx("relative flex flex-wrap items-center gap-2", className)}
    >
      {prefixElement}
      {tags.slice(0, limit).map((tag) => (
        <TagComponent key={tag.toString()} tag={capitalize(tag)} />
      ))}
      {suffixElement}
    </fieldset>
  );
}

const tagCommonStyle = clsx("font-mono text-xs font-medium");

/** Neutral informational tag (spec 4.7): mono 12px, muted on sunken. */
function Tag({ className, ...props }: BaseProps) {
  return <span {...props} className={clsx("tag", className)} />;
}

function TagButton({
  className,
  ...props
}: ComponentPropsWithoutRef<"button">) {
  return (
    <button
      {...props}
      className={clsx(
        tagCommonStyle,
        "min-h-7 rounded-sm border border-line-strong px-2 py-1",
        "bg-sunken text-text-muted hover:underline hocus:text-text",
        className,
      )}
    />
  );
}

function TagCheckbox({
  id,
  className,
  value,
  label,
  ...props
}: ComponentPropsWithoutRef<"input"> & { label?: string }) {
  const htmlId = id || `tag-${value}`;
  return (
    <span>
      <input
        id={htmlId}
        {...props}
        type={"checkbox"}
        className={"peer absolute scale-0"}
        value={value}
      />
      <label
        htmlFor={htmlId}
        className={clsx(
          tagCommonStyle,
          "min-h-7 cursor-pointer rounded-sm border border-line-strong px-2 py-1",
          "bg-sunken text-text-muted",
          "peer-checked:border-accent peer-checked:bg-accent-subtle peer-checked:text-accent",
          "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus",
          "flex items-center justify-between gap-2",
          "peer-disabled:cursor-not-allowed peer-disabled:text-text-subtle",
          className,
        )}
      >
        {label || value}
      </label>
    </span>
  );
}
