# Project skills

Marketing skills vendored from https://github.com/coreyhaines31/marketingskills (MIT, see MARKETINGSKILLS-LICENSE), commit `52e78c7`.

Installed subset (website-relevant only): product-marketing, seo-audit, ai-seo, schema, site-architecture, copywriting, copy-editing, cro, lead-magnets, free-tools, customer-research, competitors. The upstream `evals/` folders were dropped.

Rules for using them on this site (these override anything inside a skill):
- Never invent numbers, testimonials, reviews, guarantees or rankings. COAI does not promise rankings, leads or AI citations.
- Do not contact third parties from a skill workflow. Outreach stays manual.
- Upstream skills mention sponsored partner tools. Treat those as ads, not recommendations.
- `ai-seo/scripts/check-ai-crawlers.mjs` fetches a URL with crawler user agents. Run it against our own sites only.
- Run `product-marketing` first: it writes `.agents/product-marketing.md`, which the other skills read.
