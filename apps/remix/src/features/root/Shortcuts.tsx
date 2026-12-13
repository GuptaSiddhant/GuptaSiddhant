import useEventListener from "@gs/hooks/useEventListener";
import useShortcutsCallback from "@gs/hooks/useShortcutsCallback";
import useNavigationLinks from "@gs/root/useNavigationLinks";

/**
 * Cmd/Ctrl+K opens search, and nothing else. Single-key shortcuts conflict
 * with WCAG 2.1.4 and were never discoverable, so they are gone.
 */
export default function Shortcuts(): JSX.Element | null {
  const shortcuts = useNavigationLinks();
  const callback = useShortcutsCallback(shortcuts);
  useEventListener("keydown", callback);

  return null;
}
