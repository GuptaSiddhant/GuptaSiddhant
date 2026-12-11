import { ArrowUp } from "lucide-react";
import { type ReactNode, useCallback } from "react";

import useScroll from "@gs/hooks/useScroll";
import useSetHeaderHeight from "@gs/hooks/useSetHeaderHeight";
import Navigation from "@gs/root/Navigation";
import Search from "@gs/search";
import { Toaster } from "@gs/toaster";
import { FAB } from "@gs/ui/Button";

import Footer from "./Footer";
import Logo from "./Logo";
import ProgressBar from "./ProgressBar";
import Shortcuts from "./Shortcuts";

export interface AppLayoutProps {
  children: ReactNode;
}

/**
 * The page shell. Landmarks: `header` (site name + `nav`), `main#main` (the
 * target of the skip link) and `footer` (contact, social, copyright).
 */
export default function AppLayout({ children }: AppLayoutProps): JSX.Element {
  const headerRef = useSetHeaderHeight();
  const { isOffsetCrossed: scrollButtonVisible } = useScroll();

  const handleScrollToTop = useCallback(() => {
    window?.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <Toaster>
      <Search>
        <div className="flex min-h-dvh flex-col">
          <header
            data-header
            ref={headerRef}
            className="sticky top-0 z-layout border-b border-line bg-canvas/90 backdrop-blur-sm supports-[not(backdrop-filter:blur(1px))]:bg-canvas"
          >
            <div className="relative mx-auto flex min-h-16 w-full max-w-(--content-width) items-center justify-between gap-4 px-(--gutter)">
              <Logo />
              <Navigation />
            </div>
          </header>

          <main
            id="main"
            tabIndex={-1}
            className="mx-auto flex w-full max-w-(--content-width) flex-1 flex-col py-8 outline-hidden"
          >
            {children}
          </main>

          <Footer />
        </div>

        {scrollButtonVisible ? (
          <FAB
            className="fixed right-4 bottom-4 z-layout"
            onClick={handleScrollToTop}
            aria-label="Scroll to top"
            title="Scroll to top"
          >
            <ArrowUp aria-hidden="true" />
          </FAB>
        ) : null}

        <ProgressBar />
        <Shortcuts />
      </Search>
    </Toaster>
  );
}
