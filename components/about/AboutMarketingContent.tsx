import Image from "next/image";
import Link from "next/link";
import { PORTFOLIO_STATS } from "@/lib/portfolio-stats";
import { BRAND_TAGLINE, CONTACT, FOUNDER, FOUNDER_TRADE_YEARS, LEGAL_NAME } from "@/lib/site";

export function AboutMarketingContent() {
  return (
    <>
      <div className="m-page-hero">
        <div className="m-page-hero-grid" aria-hidden="true" />
        <div className="m-page-hero-inner">
          <div className="m-section-label">About COAI</div>
          <h1>
            Built from {FOUNDER_TRADE_YEARS} years
            <br />
            <span className="m-text-steel">in construction and the trades.</span>
          </h1>
          <p className="m-hero-sub">
            Jason Manuel worked event production, construction, retail, and trades before he wrote code for local
            businesses. He brings that firsthand perspective to practical AI training, automation and setup for trade business owners, including connecting AI to the tools they already use.
          </p>
        </div>
      </div>

      <section className="m-section-pad">
        <div className="m-container">
          <div className="m-founder-grid">
            <div className="m-founder-card">
              <Image className="m-founder-photo" src="/jason.png" alt="Jason Robert Manuel, founder of COAI" width={360} height={360} />
              <div className="m-founder-name">{FOUNDER.name}</div>
              <div className="m-founder-title">{FOUNDER.role} · Operator &amp; Builder</div>
              <Link href="/jason-manuel" className="m-btn-ghost">Work with Jason on AI integration</Link>
              <div className="m-founder-stats">
                <div className="m-f-stat">
                  <span className="m-f-stat-label">Base of Operations</span>
                  <span className="m-f-stat-val">
                    {CONTACT.city}, {CONTACT.region}
                  </span>
                </div>
                <div className="m-f-stat">
                  <span className="m-f-stat-label">Years in Construction and Trades</span>
                  <span className="m-f-stat-val">{FOUNDER_TRADE_YEARS}</span>
                </div>
                <div className="m-f-stat">
                  <span className="m-f-stat-label">Industries Worked</span>
                  <span className="m-f-stat-val">{PORTFOLIO_STATS.industryCount}</span>
                </div>
                <div className="m-f-stat">
                  <span className="m-f-stat-label">Client Sites Built</span>
                  <span className="m-f-stat-val">{PORTFOLIO_STATS.projectCount}</span>
                </div>
                <div className="m-f-stat">
                  <span className="m-f-stat-label">Direct Line</span>
                  <span className="m-f-stat-val">{CONTACT.phoneDisplay}</span>
                </div>
                <div className="m-f-stat">
                  <span className="m-f-stat-label">Account Ownership</span>
                  <span className="m-f-stat-val">Client-owned</span>
                </div>
              </div>
            </div>
            <div className="m-founder-story">
              <div className="m-story-block">
                <div className="m-story-year">The Foundation</div>
                <h3>{FOUNDER_TRADE_YEARS} Years in the Field</h3>
                <p>
                  Before building websites, Jason spent <strong>{FOUNDER_TRADE_YEARS} years in construction and the trades</strong>, plus event production at
                  Insomniac Events and retail. Work where a missed call or a broken schedule costs
                  money the same day. COAI diagnoses the same way. Start with the job site, then look at the website.
                </p>
              </div>
              <div className="m-story-block">
                <div className="m-story-year">The Shift</div>
                <h3>From Operator to Builder</h3>
                <p>
                  The move into AI and automation came from <strong>watching Bakersfield businesses lose work</strong> to
                  slow pages, missing schema, and calls that went unanswered after hours. Jason built the first tools for
                  his own operations, tested them on real jobs, then started COAI to run them for other owners.
                </p>
              </div>
              <div className="m-story-block">
                <div className="m-story-year">The Company</div>
                <h3>{LEGAL_NAME}</h3>
                <p>
                  COAI is founder-led. Jason scopes the work, talks to the client, makes the architecture decisions, and
                  stays accountable through handoff. AI tools help with research, testing, and implementation. They do not
                  replace a named person on the account.{" "}
                  <strong>You work directly with Jason from the first audit through launch.</strong>
                </p>
              </div>
              <div className="m-story-block">
                <div className="m-story-year">The Mission</div>
                <h3>Build it together. Teach it. Hand it off.</h3>
                <p>
                  Most local businesses already get inquiries. What they lose is the gap between a raised hand and a booked
                  job, and the gap between a finished job and the next one. COAI builds that path:
                  <strong> capture, answer, qualify, book, remember, review, and return.</strong> The website is one piece.
                  The systems around it are the rest.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="m-section-pad">
        <div className="m-container">
          <div className="m-section-label">Operating Values</div>
          <h2>
            How the <span className="m-text-steel">work is run.</span>
          </h2>
          <p className="m-hero-sub">
            Four rules that decide how a project is scoped, built, and handed over.
          </p>
          <div className="m-values-grid">
            {[
              {
                code: "01 · Integrity",
                title: "The real answer first",
                text: "If a rebuild is not the right move, we say so before anything is signed. Recommendations follow what the business needs, not what raises the invoice."
              },
              {
                code: "02 · Transparency",
                title: "Scope before work",
                text: "Deliverables, hours, usage limits, and payment milestones are in writing before work starts. Staging links from day one so you can watch the build."
              },
              {
                code: "03 · Ownership",
                title: "You own the build",
                text: "Your accounts and business data stay yours. Paid bespoke code and deliverables transfer under the written agreement. Third-party services and reusable COAI tools have their own licensing terms."
              },
              {
                code: "04 · Precision",
                title: "Scoped once, built cleanly",
                text: "Field work rewards planning before execution. The plan is agreed before the first line of code, so a build does not need endless rounds of revision."
              }
            ].map((v) => (
              <div key={v.code} className="m-value-card">
                <div className="m-value-code">{v.code}</div>
                <div className="m-value-title">{v.title}</div>
                <p className="m-value-text">{v.text}</p>
              </div>
            ))}
          </div>

          <div className="m-protocol-box">
            <div className="m-protocol-label">The operating idea</div>
            <p className="m-protocol-text">
              <strong>&ldquo;{BRAND_TAGLINE}&rdquo;</strong> Every business COAI takes on has some version of the same
              problems: missed calls, broken schema, slow pages, systems that nobody fully owns. The job is to find the
              specific task, test a useful setup, and teach your team. The agreement spells out the paid code, account access, data and ongoing support.
            </p>
          </div>
        </div>
      </section>

      <div className="m-bottom-cta">
        <div className="m-section-label">Let&apos;s Work</div>
        <h2>
          30 minutes with Jason.
          <br />
          <span className="m-text-steel">A look at what is actually there.</span>
        </h2>
        <p>
          A direct review of your site, listings, and call handling. You leave with a list of what needs fixing and what
          it would cost, whether or not you hire COAI.
        </p>
        <div className="m-cta-row">
          <Link href="/intake" className="m-btn-primary">
            Request my leak score →
          </Link>
          <Link href="/#work" className="m-btn-ghost">
            See Our Work
          </Link>
        </div>
      </div>
    </>
  );
}
