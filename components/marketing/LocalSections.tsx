import Link from "next/link";
import type { ReactNode } from "react";
import { CONTACT } from "@/lib/site";

/**
 * Shared chrome for the local search layer (/website-design/*, /industries/*, /work/*).
 * Keeping it in one place stops eighteen pages from drifting into eighteen layouts.
 */

export function LocalHero({
  label,
  title,
  sub,
  actions
}: {
  label: string;
  title: ReactNode;
  sub: string;
  actions?: ReactNode;
}) {
  return (
    <div className="m-page-hero">
      <div className="m-page-hero-grid" aria-hidden="true" />
      <div className="m-page-hero-inner">
        <div className="m-section-label">{label}</div>
        <h1>{title}</h1>
        <p className="m-hero-sub">{sub}</p>
        <div className="m-cta-row">
          {actions ?? (
            <>
              <Link href="/check" className="m-btn-primary">
                Check my site free
              </Link>
              <Link href="/intake?pkg=audit" className="m-btn-ghost">
                Request the $500 audit
              </Link>
              <a href={`tel:${CONTACT.phoneE164}`} className="m-btn-ghost">
                Call {CONTACT.phoneDisplay}
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function Section({
  label,
  heading,
  children,
  tinted = false
}: {
  label: string;
  heading?: ReactNode;
  children: ReactNode;
  tinted?: boolean;
}) {
  return (
    <section
      className="m-marketing-section"
      style={tinted ? { background: "var(--m-surface)", borderTop: "1px solid var(--m-border)" } : undefined}
    >
      <div className="m-container-wide">
        <div className="m-section-label">{label}</div>
        {heading ? <h2 className="m-h2-marketing">{heading}</h2> : null}
        {children}
      </div>
    </section>
  );
}

export function Prose({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="m-text-block">
      {paragraphs.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
    </div>
  );
}

export function BulletCards({ items }: { items: { title: string; text?: string }[] }) {
  return (
    <div className="m-feature-grid">
      {items.map((item) => (
        <div key={item.title} className="m-feature-card">
          <h3>{item.title}</h3>
          {item.text ? <p>{item.text}</p> : null}
        </div>
      ))}
    </div>
  );
}

export function LinkRow({ links }: { links: { name: string; href: string }[] }) {
  return (
    <div className="m-cta-row">
      {links.map((link) => (
        <Link key={link.href} href={link.href} className="m-btn-ghost">
          {link.name}
        </Link>
      ))}
    </div>
  );
}

export function FaqBlock({ faqs }: { faqs: [string, string][] }) {
  return (
    <div className="m-faq-list">
      {faqs.map(([question, answer]) => (
        <details key={question}>
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>
      ))}
    </div>
  );
}

export function ClosingCta({ heading, body }: { heading: ReactNode; body: string }) {
  return (
    <div className="m-bottom-cta">
      <div className="m-section-label">Start here</div>
      <h2>{heading}</h2>
      <p>{body}</p>
      <div className="m-cta-row">
        <Link href="/intake?pkg=audit" className="m-btn-primary">
          Request the $500 audit
        </Link>
        <Link href="/check" className="m-btn-ghost">
          Run the free site check
        </Link>
        <a href={`tel:${CONTACT.phoneE164}`} className="m-btn-ghost">
          Call {CONTACT.phoneDisplay}
        </a>
      </div>
    </div>
  );
}
