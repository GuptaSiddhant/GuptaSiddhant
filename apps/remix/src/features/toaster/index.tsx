import clsx from "clsx";
import { type ReactNode, createContext, useContext } from "react";
import { CircleX as ClearIcon } from "lucide-react";

import invariant from "@gs/utils/invariant";

import type { ToastProps } from "./Toast";
import Toast from "./Toast";
import useToasts from "./useToasts";

export interface ToasterContextValue {
  addToast: (toast: ToastProps) => string;
  dismissToast: (toast?: string | ToastProps) => void;
}

const ToasterContext = createContext<ToasterContextValue | undefined>(
  undefined,
);

export default function useToaster(): ToasterContextValue {
  const context = useContext(ToasterContext);
  invariant(context, "useToast must be used within a Toaster.");

  return context;
}

export function Toaster({
  children,
}: {
  children: ReactNode;
}): JSX.Element | null {
  const { toasts, addToast, dismissToast, dismissAllToasts } = useToasts();

  return (
    <ToasterContext.Provider value={{ addToast, dismissToast }}>
      {children}

      <div
        id="toaster"
        role="region"
        aria-label="Notifications"
        className={clsx(
          "fixed bottom-4 right-4 z-toast flex w-max flex-col gap-2",
          "w-[calc(100vw-2rem)] sm:w-80",
        )}
      >
        {toasts.map((toast) => (
          <Toast key={toast.id} {...toast} />
        ))}

        {toasts.length > 1 ? (
          <button
            type="button"
            onClick={dismissAllToasts}
            className="btn btn-secondary absolute right-0 -top-12 animate-appear-btt bg-surface"
          >
            <ClearIcon className="icon" aria-hidden="true" />
            Dismiss all
          </button>
        ) : null}
      </div>
    </ToasterContext.Provider>
  );
}

export { ToastProps };
