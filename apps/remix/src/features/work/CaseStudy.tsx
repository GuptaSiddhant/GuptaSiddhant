import clsx from "clsx";
import { ArrowLeft, ArrowRight, Pencil } from "lucide-react";
import { type ReactNode, useId } from "react";

import { Link } from "react-router";

import Badge from "@gs/ui/Badge";
import { AnchorLink } from "@gs/ui/Link";
import Mdx from "@gs/ui/Mdx";
import Metrics, { FactBar } from "@gs/ui/Metrics";
import TableOfContent from "@gs/ui/TableOfContent";
import { PATHS } from "@gs/utils/paths";

import CaseStudyCover from "./CaseStudyCover";
import Gallery from "./Gallery";
import { countCodeBlocks } from "./model";
import type { CaseStudyPageData } from "./work.server";

/** A numbered section of the body that the template renders itself. */
function Section({
  id,
  heading,
  children,
}: {
  id: string;
  heading: string;
  children: ReactNode;
}): JSX.Element {
  const headingId = useId();

  return (
    <section id={id} aria-labelledby={headingId} className="cs-section">
      <h2 id={headingId}>{heading}</h2>
      {children}
    </section>
  );
}

export interface CaseStudyProps {
  data: CaseStudyPageData;
  isAuthenticated: boolean;
}

/**
 * Case-study template (spec 2.3). One template with two densities: a case
 * study renders the metrics, the stack and the next case study as well; any
 * other project renders the header, fact bar, cover, body and gallery. Every
 * part is left out when the data does not provide it.
 */
export default function CaseStudy({
  data,
  isAuthenticated,
}: CaseStudyProps): JSX.Element {
  const { view, cover, mdx, mdxAfterMetrics, toc, next, metricsInBody, meta } =
    data;
  const isCaseStudy = view.variant === "case-study";
  const [kind, ...eyebrow] = view.eyebrow;
  const showToc = toc.length >= (isCaseStudy ? 2 : 3);
  const sizes = view.imageSizes;
  const outcome = view.metrics.length > 0 ? view.metrics : undefined;

  const facts = [
    ...view.facts,
    {
      label: "Links",
      value:
        view.links.length > 0
          ? view.links.map(({ label, url }) => (
              <AnchorLink key={url} href={url}>
                {label}
              </AnchorLink>
            ))
          : null,
    },
  ];

  return (
    <article>
      <header className="cs-head">
        <div className="cs-crumbs">
          <Link className="crumb" to={PATHS.work} prefetch="intent">
            <ArrowLeft className="icon" aria-hidden="true" />
            All work
          </Link>
          {isAuthenticated ? (
            <Link className="crumb" to={`/admin/editor/projects/${view.id}`}>
              <Pencil className="icon" aria-hidden="true" />
              Edit
            </Link>
          ) : null}
        </div>

        <p className="label mt-6">
          <b>{kind}</b>
          {eyebrow.map((part) => (
            <span key={part}> · {part}</span>
          ))}
          {meta.draft ? <Badge className="ml-3">Draft</Badge> : null}
        </p>
        <h1>{view.title}</h1>
        {view.lede ? <p className="lede">{view.lede}</p> : null}

        <FactBar items={facts} />
      </header>

      {cover ? (
        <CaseStudyCover
          url={cover.url}
          alt={cover.alt}
          width={cover.width}
          height={cover.height}
        />
      ) : null}

      <div className={clsx("cs-layout", !showToc && "cs-layout-plain")}>
        {showToc ? <TableOfContent toc={toc} /> : null}

        <div className="cs-body">
          {mdx ? (
            <div className="prose cs-prose">
              <Mdx mdx={mdx} imageSizes={sizes} />
            </div>
          ) : null}

          {outcome && metricsInBody ? (
            <div className="cs-metrics">
              <Metrics items={outcome} />
            </div>
          ) : null}

          {mdxAfterMetrics ? (
            <div className="prose cs-prose">
              <Mdx
                mdx={mdxAfterMetrics}
                imageSizes={sizes}
                codeBlockOffset={countCodeBlocks(mdx)}
              />
            </div>
          ) : null}

          {outcome && !metricsInBody ? (
            <Section id="outcome" heading="Outcome">
              <Metrics items={outcome} />
            </Section>
          ) : null}

          {view.stack.length > 0 ? (
            <Section id="stack" heading="Stack">
              <dl className="stack">
                {view.stack.map(({ label, value }) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </Section>
          ) : null}

          {view.gallery.length > 0 ? (
            <Section id="gallery" heading="Gallery">
              <Gallery items={view.gallery} />
            </Section>
          ) : null}

          {next ? (
            <Link className="next" to={next.to} prefetch="intent">
              <span className="label">Next case study</span>
              <span className="t">
                {next.title}
                <ArrowRight className="icon" aria-hidden="true" />
              </span>
              {next.summary ? (
                <span className="text-text-muted">{next.summary}</span>
              ) : null}
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  );
}
