/** First focusable element on every page; jumps past the header to `#main`. */
export default function SkipLink(): JSX.Element {
  return (
    <a href="#main" className="skip-link">
      Skip to content
    </a>
  );
}
