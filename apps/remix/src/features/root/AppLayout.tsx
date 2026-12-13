import { ArrowUp } from "lucide-react";
import { type ReactNode, useCallback, useEffect, useRef } from "react";

import { useLocation } from "react-router";

import useScroll from "@gs/hooks/useScroll";
import useSetHeaderHeight from "@gs/hooks/useSetHeaderHeight";
import Navigation from "@gs/root/Navigation";
import Search from "@gs/search";
import { Toaster } from "@gs/toaster";
import { FAB } from "@gs/ui/Button";
import CtaBand from "@gs/ui/CtaBand";
import { PATHS } from "@gs/utils/paths";

import Footer from "./Footer";
import Logo from "./Logo";
import ProgressBar from "./ProgressBar";
import Shortcuts from "./Shortcuts";
import useRootData from "./useRootData";

export interface AppLayoutProps {
  children: ReactNode;
}

/** Pages that close with the footer only (no CTA band). */
const NO_CTA_PATHS = [
  "/admin",
  "/login",
  "/logout",
  "/graphiql",
  "/resume",
  PATHS.contact,
];

/**
 * The page shell. Landmarks: `header` (brand and primary `nav`), `main#main`
 * (the skip link target), the CTA band and `footer`. On client navigation
 * focus moves to `main`, so keyboard and screen reader users start at the top
 * of the new page.
 */
export default function AppLayout({ children }: AppLayoutProps): JSX.Element {
  const headerRef = useSetHeaderHeight();
  const mainRef = useRef<HTMLElement>(null);
  const { isOffsetCrossed: scrollButtonVisible } = useScroll();
  const { pathname, hash } = useLocation();
  const { about } = useRootData();
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (hash) return;

    // Let the new route move focus itself (hero headings do); otherwise main.
    const frame = requestAnimationFrame(() => {
      const main = mainRef.current;
      if (main && !main.contains(document.activeElement)) {
        main.focus({ preventScroll: true });
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [pathname, hash]);

  const handleScrollToTop = useCallback(() => {
    window?.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const showCta = !NO_CTA_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );

  return (
    <Toaster>
      <Search>
        <div className="flex min-h-dvh flex-col">
          <header data-header ref={headerRef} className="site-header">
            <div className="page-container bar">
              <Logo />
              <Navigation />
            </div>
          </header>

          <main
            id="main"
            ref={mainRef}
            tabIndex={-1}
            className="page-container flex flex-1 flex-col py-8 outline-hidden"
          >
            {children}
          </main>

          {showCta ? (
            <CtaBand
              heading="Hiring for a lead or architect role?"
              // TODO(owner): confirm "work across the Nordics" (spec 5.2).
              text="I’m based in Helsinki and work across the Nordics. Email is the fastest way to reach me."
              email={about?.link?.email?.replace(/^mailto:/, "")}
              linkedin={about?.link?.linkedin}
            />
          ) : null}
          <Footer />
        </div>

        {scrollButtonVisible ? (
          <FAB
            className="right-4 bottom-4"
            onClick={handleScrollToTop}
            aria-label="Scroll to top"
            title="Scroll to top"
          >
            <ArrowUp className="icon" aria-hidden="true" />
          </FAB>
        ) : null}

        <ProgressBar />
        <Shortcuts />
      </Search>
    </Toaster>
  );
}
