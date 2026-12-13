import { ArrowUpRight, Download } from "lucide-react";
import { useId } from "react";
import { useLoaderData, useRouteError } from "react-router";

import { getAboutInfo } from "@gs/models/about.server";
import type { MetaArgs, MetaDescriptors } from "@gs/types";
import { ButtonLink, CopyButton } from "@gs/ui/Button";
import { ErrorSection } from "@gs/ui/Error";
import TerminalChip from "@gs/ui/TerminalChip";
import { createMetaTitle, extractMetaFromMetaMatches } from "@gs/utils/meta";

const DESCRIPTION =
  "How to reach Siddhant Gupta: email, LinkedIn and GitHub. Based in Helsinki, Finland.";

export async function loader() {
  const about = await getAboutInfo();

  return { about };
}

export function meta({ matches }: MetaArgs<typeof loader>): MetaDescriptors {
  const rootMeta = extractMetaFromMetaMatches(matches, {
    exclude: ["title", "description", "og:description", "twitter:description"],
  });

  return [
    { title: createMetaTitle("Contact") },
    { name: "description", content: DESCRIPTION },
    { property: "og:description", content: DESCRIPTION },
    { name: "twitter:description", content: DESCRIPTION },
    ...rootMeta,
  ];
}

/** "https://linkedin.com/in/guptasiddhant9" -> "guptasiddhant9" */
function handle(url?: string): string {
  return (url ?? "").replace(/\/+$/, "").split("/").pop() ?? "";
}

/**
 * Contact (spec 2.6): a short page, no form. The same content is the CTA band
 * on every other page, so this page has no band of its own.
 */
export default function Contact(): JSX.Element {
  const { about } = useLoaderData<typeof loader>();
  const headingId = useId();
  const { email: rawEmail, linkedin, github } = about.link ?? {};
  const email = rawEmail?.replace(/^mailto:/, "");
  const command = about.terminalResume?.copyText;

  return (
    <section aria-labelledby={headingId} className="page-head contact">
      <p className="label">Contact</p>
      <h1 id={headingId}>Let’s talk.</h1>
      <p className="lede">
        {/* TODO(owner): confirm availability and add a typical reply time (spec 5.6). */}
        I’m open to conversations about lead and architect roles. Email is the
        fastest way to reach me.
      </p>

      <ul className="rows mt-10 max-w-3xl">
        {email ? (
          <li>
            <span className="when">Email</span>
            <a className="what link" href={`mailto:${email}`}>
              {email}
            </a>
            <span className="where">
              <CopyButton
                variant="text"
                copyLabel="Copy email"
                className="btn btn-ghost"
              >
                {email}
              </CopyButton>
            </span>
          </li>
        ) : null}
        {linkedin ? (
          <li>
            <span className="when">LinkedIn</span>
            <span className="what">{handle(linkedin)}</span>
            <a className="where link" href={linkedin}>
              LinkedIn profile
              <ArrowUpRight
                className="icon ne ml-1 inline"
                aria-hidden="true"
              />
            </a>
          </li>
        ) : null}
        {github ? (
          <li>
            <span className="when">GitHub</span>
            <span className="what">{handle(github)}</span>
            <a className="where link" href={github}>
              GitHub profile
              <ArrowUpRight
                className="icon ne ml-1 inline"
                aria-hidden="true"
              />
            </a>
          </li>
        ) : null}
      </ul>

      <p className="mt-8 text-text-muted">
        Helsinki, Finland (Eastern European Time)
      </p>

      <div className="btn-row mt-8">
        <ButtonLink
          variant="secondary"
          href="/resume.pdf"
          download="Siddhant-Gupta-Resume.pdf"
        >
          <Download className="icon" aria-hidden="true" />
          Download résumé{" "}
          <span className="font-mono text-text-subtle">PDF</span>
        </ButtonLink>
      </div>

      {command ? (
        <TerminalChip command={command} className="mt-6 max-w-xs" />
      ) : null}
    </section>
  );
}

export function ErrorBoundary() {
  return <ErrorSection error={useRouteError()} />;
}
