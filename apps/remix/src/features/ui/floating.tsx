import {
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";

import useSafeLayoutEffect from "@gs/hooks/useSafeLayoutEffect";
import useStableCallback from "@gs/hooks/useStableCallback";

const PANEL_GAP = 4;
const VIEWPORT_MARGIN = 8;

export type DismissReason = "escape" | "outside";

/**
 * Keeps a floating panel anchored to its trigger button. Opens below the
 * trigger unless there is not enough room and more space is above it.
 */
export function useFloatingPosition(
  isOpen: boolean,
  anchorRef: RefObject<HTMLElement | null>,
  panelRef: RefObject<HTMLElement | null>,
): CSSProperties {
  const [style, setStyle] = useState<CSSProperties>({ top: 0, left: 0 });

  useSafeLayoutEffect(() => {
    if (!isOpen) {
      return;
    }

    const update = () => {
      const anchor = anchorRef.current;
      const panel = panelRef.current;
      if (!anchor || !panel) {
        return;
      }

      const rect = anchor.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const viewportWidth = document.documentElement.clientWidth;
      const spaceBelow = viewportHeight - rect.bottom;
      const spaceAbove = rect.top;
      const openUpwards =
        spaceBelow < panel.offsetHeight + PANEL_GAP && spaceAbove > spaceBelow;
      const maxLeft = viewportWidth - panel.offsetWidth - VIEWPORT_MARGIN;
      const left = Math.max(VIEWPORT_MARGIN, Math.min(rect.left, maxLeft));

      setStyle(
        openUpwards
          ? { left, bottom: viewportHeight - rect.top + PANEL_GAP }
          : { left, top: rect.bottom + PANEL_GAP },
      );
    };

    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);

    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [isOpen, anchorRef, panelRef]);

  return style;
}

/**
 * Calls `onDismiss` on Escape (anywhere in the document) or on a press outside
 * both the trigger and the panel. Uses `pointerdown` so touch taps count.
 */
export function useDismiss(
  isOpen: boolean,
  anchorRef: RefObject<HTMLElement | null>,
  panelRef: RefObject<HTMLElement | null>,
  onDismiss: (reason: DismissReason) => void,
): void {
  const handleDismiss = useStableCallback(onDismiss);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleDismiss("escape");
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        anchorRef.current?.contains(target) ||
        panelRef.current?.contains(target)
      ) {
        return;
      }
      handleDismiss("outside");
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [isOpen, anchorRef, panelRef, handleDismiss]);
}

const noopSubscribe = () => () => {};

/** False during SSR and the first hydration pass, true once in the browser. */
function useIsMounted(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

interface FloatingPanelProps {
  id?: string;
  hidden: boolean;
  className?: string;
  style?: CSSProperties;
  panelRef: RefObject<HTMLDivElement | null>;
  onKeyDown?: (event: ReactKeyboardEvent<HTMLDivElement>) => void;
  children?: ReactNode;
}

/**
 * Renders the panel into `document.body` after hydration so it is not clipped
 * by transformed or overflow-hidden ancestors. SSR renders it in place.
 */
export function FloatingPanel({
  id,
  hidden,
  className,
  style,
  panelRef,
  onKeyDown,
  children,
}: FloatingPanelProps): JSX.Element {
  const isMounted = useIsMounted();

  const panel = (
    <div
      ref={panelRef}
      id={id}
      hidden={hidden}
      className={className}
      style={style}
      onKeyDown={onKeyDown}
    >
      {children}
    </div>
  );

  return isMounted ? createPortal(panel, document.body) : panel;
}
