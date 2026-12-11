import { Download } from "lucide-react";
import { useId } from "react";

import { excerptSentences } from "@gs/home/helpers";
import { ButtonLink } from "@gs/ui/Button";
import SheetSection from "@gs/ui/SheetSection";
import TerminalChip from "@gs/ui/TerminalChip";
import Testimonial from "@gs/ui/Testimonial";
import TimelineItem from "@gs/ui/TimelineItem";

import type { ExperiencePageData } from "./experience.server";

export interface ExperienceProps extends ExperiencePageData {
  /** Command of the terminal résumé. */
  command?: string;
  /** Signed-in editors also see the prompts for missing facts. */
  isAuthenticated?: boolean;
}

/** The lede is the first two sentences of the stored bio (spec 5.5). */
export function toLede(bio: string[]): string | undefined {
  const text = bio.join(" ").trim();

  return text ? excerptSentences(text, [0, 1]) : undefined;
}

/**
 * Experience (spec 2.4): a one-page résumé. Page header with the résumé card,
 * then career, skills, recommendations and education as numbered sheet
 * sections. Every part is left out when its data is empty.
 */
export default function Experience({
  bio,
  roles,
  earlier,
  skills,
  recommendations,
  recommendationsUrl,
  education,
  command,
  isAuthenticated,
}: ExperienceProps): JSX.Element {
  const resumeId = useId();
  const lede = toLede(bio);
  const present = [
    roles.length > 0 || earlier.length > 0,
    skills.length > 0,
    recommendations.length > 0,
    education.length > 0,
  ];
  /** Number of a section: its position among the sections that render. */
  const numberOf = (section: number) =>
    String(present.slice(0, section + 1).filter(Boolean).length).padStart(
      2,
      "0",
    );

  return (
    <>
      <header className="page-head exp-head">
        <div>
          <p className="label">
            <b>Experience</b>
          </p>
          {/* TODO(owner): confirm the title (spec 5.5). */}
          <h1>From design studio to software architecture.</h1>
          {lede ? <p className="lede">{lede}</p> : null}
        </div>

        <aside className="resume-card" aria-labelledby={resumeId}>
          <h2 id={resumeId}>Résumé</h2>
          {/* TODO(owner): confirm the copy, and that the PDF is one page. */}
          <p>
            One page, kept in sync with this site.
            {command ? " Or read it in your terminal." : null}
          </p>
          <ButtonLink
            variant="primary"
            href="/resume.pdf"
            download="Siddhant-Gupta-Resume.pdf"
          >
            <Download className="icon" aria-hidden="true" />
            Download PDF
          </ButtonLink>
          {command ? <TerminalChip command={command} /> : null}
        </aside>
      </header>

      {roles.length > 0 || earlier.length > 0 ? (
        <SheetSection
          index={numberOf(0)}
          label="Career"
          heading="Engineering roles"
        >
          {roles.length > 0 ? (
            <ol className="timeline">
              {roles.map((role) => (
                <TimelineItem
                  key={role.id}
                  id={role.id}
                  when={role.when}
                  start={role.start}
                  current={role.current}
                  title={role.title}
                  org={role.org}
                  bullets={[
                    ...role.bullets,
                    ...(isAuthenticated
                      ? role.placeholders.map((text) => (
                          <span key={text} className="placeholder">
                            {text}
                          </span>
                        ))
                      : []),
                  ]}
                  links={role.caseStudies.map(({ title, to }) => ({
                    label: `Case study: ${title}`,
                    href: to,
                  }))}
                />
              ))}
            </ol>
          ) : null}

          {earlier.length > 0 ? (
            <>
              <h3 className="subhead">{earlierHeading(earlier)}</h3>
              <ul className="earlier">
                {earlier.map(({ id, years, title, org }) => (
                  <li key={id} id={id} className="scroll-mt-24">
                    <span className="when">{years}</span>
                    <span>
                      <strong>{title}</strong>
                      {org ? `, ${org}` : null}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </SheetSection>
      ) : null}

      {skills.length > 0 ? (
        <SheetSection
          index={numberOf(1)}
          label="Skills"
          heading="What I work with"
        >
          <dl className="skills">
            {skills.map(({ label, items }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{items}</dd>
              </div>
            ))}
          </dl>
        </SheetSection>
      ) : null}

      {recommendations.length > 0 ? (
        <SheetSection
          index={numberOf(2)}
          label="Recommendations"
          heading="In their words"
          more={{
            to: recommendationsUrl,
            label: "All on LinkedIn",
            external: true,
          }}
        >
          <div className="quotes">
            {recommendations.map(({ id, text, name, role, year }) => (
              <Testimonial
                key={id}
                variant="card"
                name={name}
                role={role}
                year={year}
              >
                {text}
              </Testimonial>
            ))}
          </div>
        </SheetSection>
      ) : null}

      {education.length > 0 ? (
        <SheetSection index={numberOf(3)} label="Education" heading="Education">
          <ul className="rows">
            {education.map(({ id, years, title, school, thesis }) => (
              <li key={id} id={id} className="scroll-mt-24">
                <span className="when">{years}</span>
                <span className="what">{title}</span>
                <span className="where">
                  {school}
                  {thesis ? (
                    <>
                      {" · "}
                      <a className="link" href={thesis}>
                        Master’s thesis
                      </a>
                    </>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        </SheetSection>
      ) : null}
    </>
  );
}

/** "Earlier: design and product, 2014–2017", from the years of the roles. */
export function earlierHeading(
  earlier: { years: string }[],
  focus = "design and product",
): string {
  const years = earlier
    .flatMap(({ years }) => [...years.matchAll(/\b(?:19|20)\d{2}\b/g)])
    .map(([year]) => Number(year));
  if (years.length === 0) return `Earlier: ${focus}`;

  const from = Math.min(...years);
  const to = Math.max(...years);

  return `Earlier: ${focus}, ${from === to ? from : `${from}–${to}`}`;
}
