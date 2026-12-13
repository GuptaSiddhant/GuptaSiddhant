import { ArrowRight } from "lucide-react";
import { type ReactNode, useId } from "react";

import { Link } from "react-router";

import CaseCard from "@gs/ui/CaseCard";
import Testimonial from "@gs/ui/Testimonial";
import { PATHS } from "@gs/utils/paths";

import type { HomeCase, HomeJob, HomeQuote } from "./home.server";

/**
 * A "sheet" section (spec 2): a mono label in the margin column (not a
 * heading) and the body in the other columns. `heading` names the section.
 */
function SheetSection({
  index,
  label,
  heading,
  hideHeading,
  more,
  children,
}: {
  index: string;
  label: string;
  heading: string;
  hideHeading?: boolean;
  more?: { to: string; label: string };
  children: ReactNode;
}): JSX.Element {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="section">
      <div className="sheet">
        <div className="margin">
          <span className="label">
            <b>{index}</b> — {label}
          </span>
        </div>
        <div className="body">
          {hideHeading ? (
            <h2 id={headingId} className="sr-only">
              {heading}
            </h2>
          ) : (
            <div className="section-head">
              <h2 id={headingId}>{heading}</h2>
              {more ? (
                <Link
                  to={more.to}
                  prefetch="intent"
                  className="link-arrow more"
                >
                  {more.label}
                  <ArrowRight className="icon" aria-hidden="true" />
                </Link>
              ) : null}
            </div>
          )}
          {children}
        </div>
      </div>
    </section>
  );
}

/** 01 — What I do: three pillars. */
export function HomePillars(): JSX.Element {
  // TODO(owner): confirm the three pillars and their copy (spec 5.2).
  const pillars = [
    {
      n: "A",
      title: "Architecture",
      text: "Technical architecture for web and mobile products: designing systems that scale from a startup MVP to an enterprise-grade application.",
    },
    {
      n: "B",
      title: "AI in production",
      text: "Integrating AI workflows into production systems, with the same bar for performance, accessibility and reliability as the rest of the product.",
    },
    {
      n: "C",
      title: "Teams & stakeholders",
      text: "Mentoring engineers, running training, and working directly with stakeholders so that technical decisions stay tied to what the business needs.",
    },
  ];

  return (
    <SheetSection
      index="01"
      label="What I do"
      heading="Three things I’m hired to lead."
    >
      <ul className="pillars">
        {pillars.map(({ n, title, text }) => (
          <li key={n}>
            <span className="n" aria-hidden="true">
              {n}
            </span>
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ul>
    </SheetSection>
  );
}

/** 02 — Selected work: case-study cards. */
export function HomeWork({ cases }: { cases: HomeCase[] }): JSX.Element | null {
  if (cases.length === 0) return null;

  return (
    <SheetSection
      index="02"
      label="Selected work"
      heading="Case studies"
      more={{ to: PATHS.work, label: "All work" }}
    >
      <div className="cases">
        {cases.map((item, index) => (
          <CaseCard
            key={item.id}
            index={index + 1}
            title={item.title}
            to={item.to}
            meta={item.meta}
            summary={item.summary}
            facts={item.facts}
            cover={item.cover}
          />
        ))}
      </div>
    </SheetSection>
  );
}

/** 03 — Experience: a four-row snapshot. */
export function HomeExperience({
  jobs,
}: {
  jobs: HomeJob[];
}): JSX.Element | null {
  if (jobs.length === 0) return null;

  return (
    <SheetSection
      index="03"
      label="Experience"
      heading="Where I’ve worked"
      more={{ to: PATHS.experience, label: "Full experience" }}
    >
      <ul className="rows">
        {jobs.map(({ id, years, title, org }) => (
          <li key={id}>
            <span className="when">{years}</span>
            <span className="what">{title}</span>
            <span className="where">{org}</span>
          </li>
        ))}
      </ul>
    </SheetSection>
  );
}

/** 04 — In their words: one recommendation. */
export function HomeQuote({
  quote,
}: {
  quote?: HomeQuote;
}): JSX.Element | null {
  if (!quote) return null;

  return (
    <SheetSection
      index="04"
      label="In their words"
      heading="What colleagues say"
      hideHeading
    >
      {/* TODO(owner): confirm the choice of recommendation and its excerpt (spec 5.2). */}
      <Testimonial
        name={quote.name}
        role={quote.role}
        year={quote.year}
        source={
          quote.href
            ? { href: quote.href, label: "More recommendations on LinkedIn" }
            : undefined
        }
      >
        {quote.text}
      </Testimonial>
    </SheetSection>
  );
}
