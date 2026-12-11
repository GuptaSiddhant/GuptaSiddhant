import "@total-typescript/ts-reset";
import type { JSX as ReactJSX } from "react";

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      CACHE_TTL: string;
    }
  }

  // React 19 removed the global `JSX` namespace; keep `JSX.Element` working.
  namespace JSX {
    type Element = ReactJSX.Element;
    type ElementType = ReactJSX.ElementType;
    type IntrinsicElements = ReactJSX.IntrinsicElements;
  }
}
