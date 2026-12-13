import { CopyButton } from "./CopyButton";

export interface ShareTrayProps {
  url: string;
  title?: string;
  text?: string;
}

/**
 * Sharing is a plain "Copy link" button (spec 2.5): no tray of icon-only
 * third-party links.
 */
export default function ShareTray(props: ShareTrayProps): JSX.Element | null {
  if (!props.url) {
    return null;
  }

  return (
    <CopyButton
      variant="text"
      className="btn btn-secondary"
      copyLabel="Copy link"
    >
      {props.url}
    </CopyButton>
  );
}
