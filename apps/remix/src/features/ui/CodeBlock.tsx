import clsx from "clsx";
import Highlight, { defaultProps } from "prism-react-renderer";
import { Children, type ComponentPropsWithoutRef } from "react";

import {
  type Language,
  getLanguageBadgeProperties,
  getLanguageFromClassName,
  isLanguageSupported,
} from "@gs/utils/code-lang";

import { CopyButton } from "./CopyButton";

// prism-react-renderer v1 is CommonJS (`exports.default`): Node ESM (SSR) gives
// the whole `exports` object as the default import, so unwrap it.
const HighlightComponent: typeof Highlight =
  (Highlight as unknown as { default?: typeof Highlight }).default ?? Highlight;

export interface CodeBlockProps {
  children: string;
  lang?: Language;
  className?: string;
  copyText?: string;
  /** Wrap long lines instead of scrolling (the terminal command uses it). */
  wrap?: boolean;
  codeClassName?: string;
  /** File name or language shown in the header; defaults to the language. */
  title?: string;
  hideBadge?: boolean;
  /** Position among the code blocks of a page; makes the labels unique. */
  index?: number;
}

/**
 * Code block (spec 4.10): a dark surface in both themes with a header (file
 * name or language, and a Copy button with visible text). The `pre` is a
 * focusable, labelled region so keyboard users can scroll it. Highlighting
 * runs on the server with four colours: text, comment, keyword, string.
 */
export default function CodeBlock({
  children,
  lang,
  className,
  copyText,
  wrap,
  codeClassName,
  title,
  hideBadge,
  index = 1,
}: CodeBlockProps) {
  const language = lang && isLanguageSupported(lang) ? lang : "bash";
  const { label = language } = getLanguageBadgeProperties(language) || {};
  const heading = title || label;
  const code = children.trim();

  return (
    <div className={clsx("codeblock", className)}>
      {hideBadge ? null : (
        <div className="cb-head">
          <span>{heading}</span>
          <CopyButton variant="text" className="cb-copy">
            {copyText || code}
          </CopyButton>
        </div>
      )}
      <HighlightComponent
        {...defaultProps}
        code={code}
        language={language}
        children={({ tokens, getLineProps, getTokenProps }) => (
          <pre
            // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Scrollable region must be keyboard reachable
            tabIndex={0}
            role="region"
            aria-label={`Code example${index > 1 ? ` ${index}` : ""}: ${heading}`}
            className={clsx(wrap && "wrap", codeClassName)}
          >
            <code>
              {tokens.map((line, i) => (
                <div key={i.toString()} {...getLineProps({ line, key: i })}>
                  {line.map((token, key) => {
                    const { style: _style, ...tokenProps } = getTokenProps({
                      token,
                      key,
                    });
                    return <span key={key.toString()} {...tokenProps} />;
                  })}
                </div>
              ))}
            </code>
          </pre>
        )}
      />
    </div>
  );
}

export function Pre({
  index,
  ...props
}: ComponentPropsWithoutRef<"pre"> & { index?: number }): JSX.Element {
  const { className, children } = (
    Children.toArray(props.children)[0] as {
      props: { className: string; children: string };
    }
  )?.props;

  const lang = getLanguageFromClassName(className);

  return (
    <CodeBlock lang={lang} index={index}>
      {children}
    </CodeBlock>
  );
}
