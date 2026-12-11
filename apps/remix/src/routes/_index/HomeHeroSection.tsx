import { useId } from "react";

import { type AboutInfo } from "@gs/models/about-info.model";
import type { CareerProps } from "@gs/models/career.model";
import { ButtonLink } from "@gs/ui/Button";
import { ExternalLink } from "@gs/ui/Link";
import TerminalChip from "@gs/ui/TerminalChip";
import TitleBlock from "@gs/ui/TitleBlock";
import { formatList } from "@gs/utils/format";

/** Title text with `{{adjectives}}` / `{{techStack}}` placeholders resolved. */
function renderHeroTitle(about: AboutInfo) {
  const { techStack = [], hero } = about;
  const { title = "", adjectives = [] } = hero ?? {};

  // Nothing rotates on its own: the first adjective is the one emphasised
  // phrase, and the tech stack is spelled out.
  return title
    .split(/{{(.*?)}}/)
    .map((text, index) =>
      text === "adjectives" ? (
        adjectives[0] ? (
          <em key={index.toString()}>{adjectives[0]}</em>
        ) : null
      ) : text === "techStack" ? (
        formatList(techStack.slice(0, 3))
      ) : (
        text
      ),
    );
}

/**
 * Home hero (spec 2.1): eyebrow, display headline, lede, actions and a title
 * block. Every field is guarded, so it renders with any of them missing.
 */
export default function HomeHeroSection({
  about,
  currentCompany,
}: {
  about: AboutInfo;
  currentCompany?: CareerProps;
}): JSX.Element {
  const headingId = useId();
  const { title, terminalResume, techStack = [], link } = about;
  const company = currentCompany?.company;
  const companyUrl = currentCompany?.links?.find(
    ({ type }) => type === "homepage",
  )?.url;

  return (
    <section aria-labelledby={headingId} className="hero">
      <div className="hero-grid">
        <div>
          {title ? (
            <p className="label flex items-center gap-2">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-accent"
              />
              {title}
            </p>
          ) : null}

          <h1 id={headingId}>{renderHeroTitle(about)}</h1>

          <p className="lede">
            I am a <strong>{title}</strong> with a drive for creating beautiful
            web and mobile apps
            {techStack.length > 0 ? ` with ${formatList(techStack)}` : ""}.
            {company ? (
              <>
                {" "}
                Currently applying my skills at{" "}
                <ExternalLink href={companyUrl}>
                  <strong>{company}</strong>
                </ExternalLink>
                .
              </>
            ) : null}
          </p>

          <div className="btn-row">
            <ButtonLink variant="primary" href="/about">
              Read more about me
            </ButtonLink>
            <ButtonLink variant="secondary" href="/resume.pdf">
              Résumé PDF
            </ButtonLink>
            {link?.linkedin ? (
              <ButtonLink variant="ghost" href={link.linkedin}>
                LinkedIn
              </ButtonLink>
            ) : null}
            {link?.github ? (
              <ButtonLink variant="ghost" href={link.github}>
                GitHub
              </ButtonLink>
            ) : null}
          </div>
        </div>

        <TitleBlock
          badge={company}
          rows={[
            { label: "Role", value: title },
            {
              label: "Stack",
              value: techStack.length > 0 ? techStack.join(", ") : undefined,
            },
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
