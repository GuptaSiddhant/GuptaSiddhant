import { ArrowUpRight } from "lucide-react";
import { useId } from "react";

import { ButtonLink } from "./Button";

export interface CtaBandProps {
  heading: string;
  text?: string;
  email?: string;
  linkedin?: string;
  id?: string;
}

/**
 * Call-to-action band that closes every page (spec 4.13). The contents use the
 * dark token set in both themes (`tokens-dark`); the band's own background is
 * `--color-band` of the page theme. The primary button's label is the address.
 */
export default function CtaBand({
  heading,
  text,
  email,
  linkedin,
  id = "contact",
}: CtaBandProps): JSX.Element | null {
  const headingId = useId();

  if (!email && !linkedin) {
    return null;
  }

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="cta-band scroll-mt-16"
    >
      <div className="tokens-dark">
        <div className="page-container inner">
          <div className="grid gap-5">
            <p className="label">Contact</p>
            <h2 id={headingId}>{heading}</h2>
            {text ? <p>{text}</p> : null}
          </div>
          <div className="actions">
            {email ? (
              <ButtonLink variant="primary" href={`mailto:${email}`}>
                {email}
              </ButtonLink>
            ) : null}
            {linkedin ? (
              <ButtonLink variant="secondary" href={linkedin}>
                LinkedIn
                <ArrowUpRight className="icon" aria-hidden="true" />
              </ButtonLink>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
