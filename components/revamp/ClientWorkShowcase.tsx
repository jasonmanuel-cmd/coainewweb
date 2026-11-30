"use client";

import { ArrowUpRight, CheckCircle2, Globe2, Quote } from "lucide-react";
import { useState } from "react";
import { ZoomableScreenshot } from "@/components/revamp/ZoomableScreenshot";
import { PORTFOLIO_CASES, type PortfolioCase } from "@/lib/portfolio-cases";
import { CLIENT_REVIEWS } from "@/lib/schema";

type FilterId = "all" | "trades" | "local" | "commerce";

const FILTERS: Array<{ id: FilterId; label: string }> = [
  { id: "all", label: "All Verified Builds (7)" },
  { id: "trades", label: "Trades & Builders" },
  { id: "local", label: "Local Service & Food" },
  { id: "commerce", label: "Music & E-Commerce" }
];

const FEATURED_REVIEW_BY_CLIENT: Record<string, { author: string; body: string }> = {
  "tm-hauling": CLIENT_REVIEWS[0],
  "the-pitts": CLIENT_REVIEWS[2],
  "mgs": CLIENT_REVIEWS[5]
};

function matchesFilter(item: PortfolioCase, filter: FilterId): boolean {
  if (filter === "all") return true;
  if (filter === "trades") return item.category === "contracting" || item.category === "real-estate";
  if (filter === "local") return item.category === "home-services" || item.category === "food";
  return item.category === "music" || item.category === "apparel";
}

export function ClientWorkShowcase() {
  const [filter, setFilter] = useState<FilterId>("all");
  const visibleCases = PORTFOLIO_CASES.filter((item) => matchesFilter(item, filter));

  return (
    <section className="coai-work-section" id="work" aria-labelledby="verified-work-title">
      <div className="cl-shell">
        <div className="coai-work-header">
          <div>
            <p className="cl-kicker">VERIFIED DEPLOYMENTS</p>
            <h2 id="verified-work-title">Real businesses. Live code they own.</h2>
            <p className="cl-intro">
              Every build below is live on client-controlled infrastructure—custom coded for speed, clear call-to-quote flows, and direct ownership. Click any preview to enlarge.
            </p>
          </div>
          <div className="coai-work-filters" role="group" aria-label="Filter client builds by industry">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`coai-filter-btn${filter === f.id ? " is-active" : ""}`}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="coai-work-grid">
          {visibleCases.map((item) => {
            const pairedReview = FEATURED_REVIEW_BY_CLIENT[item.id];
            const cleanHost = item.liveUrl.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
            return (
              <article key={item.id} className={`coai-work-card${item.previewImage ? " has-shot" : ""}`}>
                {item.previewImage ? (
                  <div className="coai-work-media">
                    <div className="coai-browser-bar" aria-hidden="true">
                      <span className="coai-browser-dots"><i /><i /><i /></span>
                      <span className="coai-browser-url">{cleanHost}</span>
                    </div>
                    <ZoomableScreenshot
                      src={item.previewImage}
                      alt={item.previewAlt || `${item.client} live website preview`}
                      sizes="(max-width: 850px) 100vw, 50vw"
                      className="coai-work-shot-btn"
                      imageClassName="coai-work-shot-img"
                    />
                  </div>
                ) : (
                  <div className="coai-work-spec-banner">
                    <Globe2 size={20} aria-hidden="true" />
                    <span>LIVE PRODUCTION SYSTEM · {cleanHost}</span>
                  </div>
                )}

                <div className="coai-work-body">
                  <div className="coai-work-meta">
                    <span className="coai-work-industry">{item.industryLabel}</span>
                    <span className="coai-work-loc">{item.location}</span>
                  </div>
                  <h3>{item.client}</h3>
                  <div className="coai-work-desc">{item.description}</div>

                  {pairedReview ? (
                    <blockquote className="coai-paired-quote">
                      <Quote size={14} aria-hidden="true" />
                      <p>&ldquo;{pairedReview.body}&rdquo; — <strong>{pairedReview.author}</strong></p>
                    </blockquote>
                  ) : null}

                  <ul className="coai-work-tags" aria-label={`Capabilities delivered for ${item.client}`}>
                    {item.built.slice(0, 4).map((tag) => (
                      <li key={tag}>
                        <CheckCircle2 size={12} aria-hidden="true" />
                        <span>{tag}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="coai-work-foot">
                    <a
                      href={item.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="coai-live-link"
                    >
                      <span>Visit {cleanHost}</span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                    <span className="coai-owned-pill">Client-Owned</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
