import { Mail } from "lucide-react";

import { GithubIcon, LinkedinIcon } from "@gs/icons/BrandIcons";

import { getExternalLinks } from "./useNavigationLinks";
import useRootData from "./useRootData";

const icons: Record<string, JSX.Element> = {
  GitHub: <GithubIcon size="1.25em" />,
  LinkedIn: <LinkedinIcon size="1.25em" />,
  Contact: <Mail size="1.25em" aria-hidden="true" />,
};

/** Site footer: contact and social links plus the copyright line. */
export default function Footer(): JSX.Element {
  const { about } = useRootData();
  const links = getExternalLinks(about?.link);
  const name = about?.name || "Gupta Siddhant";

  return (
    <footer className="mt-auto border-t border-line bg-canvas">
      <div className="mx-auto flex w-full max-w-(--content-width) flex-col gap-4 px-(--gutter) py-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-text-muted">
          &copy; {new Date().getFullYear()} <span translate="no">{name}</span>.
          All rights reserved.
        </p>

        {links.length > 0 ? (
          <nav aria-label="Contact and social">
            <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {links.map(({ id, to, children }) => (
                <li key={id}>
                  <a
                    href={to?.toString()}
                    {...(id === "Contact"
                      ? {}
                      : { target: "_blank", rel: "noreferrer noopener" })}
                    className="inline-flex items-center gap-2 py-2 text-sm font-medium text-text-muted underline-offset-4 hover:text-text hover:underline"
                  >
                    {icons[id]}
                    <span>{children}</span>
                    {id === "Contact" ? null : (
                      <span className="visually-hidden">
                        (opens in a new tab)
                      </span>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>
    </footer>
  );
}
