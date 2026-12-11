import clsx from "clsx";
import {
  type ReactNode,
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { CircleX as CloseIcon } from "lucide-react";

import useAnimationFrame from "@gs/hooks/useAnimationFrame";
import invariant from "@gs/utils/invariant";

import useToaster from ".";

const ToastContext = createContext<ToastProps | undefined>(undefined);

export interface ToastProps {
  id: string;
  title: string;
  icon?: ReactNode;
  dismissed?: boolean;
  durationInMs?: number;
  persistent?: boolean;
  className?: string;
  children?: ReactNode;
  variant?: ToastVariant;
}

type ToastVariant = "success" | "error" | "info";

export default function Toast(toast: ToastProps): JSX.Element {
  const {
    id,
    icon,
    title,
    dismissed,
    persistent = false,
    className,
    children,
    variant,
  } = toast;
  const [isHovering, setIsHovering] = useState(false);

  return (
    <ToastContext.Provider value={toast}>
      <div
        id={`toast-${id}`}
        role={variant === "error" ? "alert" : "status"}
        onFocus={() => setIsHovering(true)}
        onBlur={() => setIsHovering(false)}
        className={clsx(
          className,
          "relative w-full overflow-hidden rounded-md border bg-surface text-text shadow-2",
          dismissed ? "animate-disappear-ltr" : "animate-appear-rtl",
          getClassNameForToastVariant(variant),
        )}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        {children ?? (
          <div className={clsx("flex items-start gap-2 p-3")}>
            {icon}
            <span className="flex-1 text-base">{title}</span>
            <DismissToastButton />
          </div>
        )}

        {persistent ? null : <Progress isPaused={isHovering} />}
      </div>
    </ToastContext.Provider>
  );
}

Toast.DismissButton = DismissToastButton;

// Helpers

function useToast(): ToastProps {
  const context = useContext(ToastContext);
  invariant(context, "Toast must be wrapped in a ToastProvider");

  return context;
}

function getClassNameForToastVariant(
  variant?: ToastVariant,
  bg?: boolean,
): string {
  switch (variant) {
    case "success":
      return bg ? "bg-success-solid" : "border-success";
    case "error":
      return bg ? "bg-danger-solid" : "border-danger";
    case "info":
      return bg ? "bg-accent-solid" : "border-accent";
    default:
      return bg ? "bg-line-strong" : "border-line-strong";
  }
}

// Components

function DismissToastButton({
  children,
}: {
  children?: ReactNode;
}): JSX.Element {
  const { dismissToast } = useToaster();
  const { id } = useToast();

  return (
    <button
      type="button"
      className="btn btn-icon -m-2"
      onClick={() => dismissToast(id)}
    >
      {children || (
        <CloseIcon className="icon text-text-muted" aria-hidden="true" />
      )}
      <span className="sr-only">Dismiss toast</span>
    </button>
  );
}

function Progress({ isPaused = false }: { isPaused?: boolean }): JSX.Element {
  const { dismissToast } = useToaster();
  const { id, variant, durationInMs = 5000 } = useToast();
  const [remainingTimeInMs, setRemainingTimeInMs] = useState(durationInMs);

  useAnimationFrame(({ delta }) => {
    if (!isPaused) {
      setRemainingTimeInMs((p) => p - delta);
    }
  });

  useEffect(() => {
    if (remainingTimeInMs <= 0) {
      dismissToast(id);
    }
  }, [remainingTimeInMs, id, dismissToast]);

  return (
    <div
      className="absolute bottom-0 left-0 right-0 h-1 motion-reduce:hidden"
      aria-hidden="true"
    >
      <div
        className={getClassNameForToastVariant(variant, true)}
        style={{
          height: "100%",
          width: `${(remainingTimeInMs / durationInMs) * 100}%`,
        }}
      />
    </div>
  );
}
