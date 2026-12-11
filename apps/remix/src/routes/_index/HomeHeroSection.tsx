import { ArrowUpRight, Download, Mail } from "lucide-react";
import { useId } from "react";

import { AUTHOR_NAME, SITE_ROLE } from "@gs/constants";
import { toHeroStack } from "@gs/home/helpers";
import { type AboutInfo } from "@gs/models/about-info.model";
import { ButtonLink } from "@gs/ui/Button";
import TerminalChip from "@gs/ui/TerminalChip";
import TitleBlock from "@gs/ui/TitleBlock";
import { PATHS } from "@gs/utils/paths";

export interface HomeHeroSectionProps {
  about: AboutInfo;
  employer?: { name: string; city?: string; url?: string };
}

/**
 * Home hero (spec 2.1): eyebrow, display headline, lede, actions and a title
 * block. Every field of `about` is guarded, so it renders with any of them
 * missing. The headline is the LCP element (no image, no blocked font).
 */
export default function HomeHeroSection({
  about,
  employer,
}: HomeHeroSectionProps): JSX.Element {
  const headingId = useId();
  const { terminalResume, link } = about;
  const name = about.name || AUTHOR_NAME;
  const stack = toHeroStack(about.techStack);
  const city = employer?.city ?? "Helsinki";

  return (
    <section aria-labelledby={headingId} className="hero">
      <div className="hero-grid">
        <div>
          <p className="label flex items-center gap-2">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-accent"
            />
            <span>
              {SITE_ROLE}
              <span className="wide-only"> · {city}</span>
            </span>
          </p>

          {/* TODO(owner): confirm the headline. "lead the teams" must be true as stated (spec 5.2, open question 4). */}
          <h1 id={headingId}>
            I design the architecture and lead the teams behind{" "}
            <em>fast, accessible</em> web products.
          </h1>

          <p className="lede">
            {name}.{" "}
            {/* TODO(owner): confirm "10+ years" and the "AI workflows in production" focus (spec 5.2). */}
            <strong>10+ years</strong> designing, scaling and delivering digital
            products, from startup MVPs to enterprise-grade web and mobile
            applications.
            {employer ? (
              <>
                {" "}
                Currently at <strong>{employer.name}</strong>, working on
                full-stack web, technical architecture and AI workflows in
                production.
              </>
            ) : null}
          </p>

          <div className="btn-row">
            <ButtonLink variant="primary" href={PATHS.contact}>
              <Mail className="icon" aria-hidden="true" />
              Get in touch
            </ButtonLink>
            <ButtonLink variant="secondary" href="/resume.pdf">
              <Download className="icon" aria-hidden="true" />
              Résumé <span className="font-mono text-text-subtle">PDF</span>
            </ButtonLink>
            {link?.linkedin || link?.github ? (
              <span className="btn-group">
                {link.linkedin ? (
                  <ButtonLink variant="ghost" href={link.linkedin}>
                    LinkedIn
                    <ArrowUpRight className="icon" aria-hidden="true" />
                  </ButtonLink>
                ) : null}
                {link.github ? (
                  <ButtonLink variant="ghost" href={link.github}>
                    GitHub
                    <ArrowUpRight className="icon" aria-hidden="true" />
                  </ButtonLink>
                ) : null}
              </span>
            ) : null}
          </div>
        </div>

        {/* TODO(owner): confirm the Experience, Focus and Based rows (spec 5.2). */}
        <TitleBlock
          badge={
            employer
              ? [employer.name, employer.city].filter(Boolean).join(" · ")
              : undefined
          }
          rows={[
            { label: "Role", value: SITE_ROLE },
            {
              label: "Experience",
              value: "10+ years, startup MVPs to enterprise",
            },
            {
              label: "Focus",
              value:
                "Full-stack web · Technical architecture · AI workflows in production",
            },
            { label: "Stack", value: stack.join(", ") },
            { label: "Based", value: "Helsinki, Finland · Nordics" },
          ]}
          footer={
            terminalResume?.copyText ? (
              <TerminalChip command={terminalResume.copyText} />
            ) : null
          }
        />
      </div>
    </section>
  );
}
