# COAI site map (COAI 2.0, one-page site)

Canonical origin: `https://www.chaoticallyorganizedai.com`
Submit this to Google Search Console: **https://www.chaoticallyorganizedai.com/sitemap.xml**
(`robots.txt` points to it: https://www.chaoticallyorganizedai.com/robots.txt)

Source of truth: `app/sitemap.ts` (URLs and last-modified dates), `app/robots.ts`, and the `redirects()` list in `next.config.ts`. Update this file when a page is added, removed or moved.

## Pages in the Google sitemap (8)

| Page | Full URL |
|---|---|
| Home (offers, process, reviews, service area, FAQ, call-back form, contact) | https://www.chaoticallyorganizedai.com/ |
| Intake (diagnostic / implementation request) | https://www.chaoticallyorganizedai.com/intake |
| About | https://www.chaoticallyorganizedai.com/about |
| Privacy | https://www.chaoticallyorganizedai.com/privacy |
| Terms | https://www.chaoticallyorganizedai.com/terms |
| Cookie notice | https://www.chaoticallyorganizedai.com/cookies |
| SMS terms | https://www.chaoticallyorganizedai.com/sms-terms |
| AI disclosure | https://www.chaoticallyorganizedai.com/ai-disclosure |

## Sections on the home page (anchors)

`/#process`, `/#solutions` (`#diagnostic`, `#revenue-engine`, `#infrastructure`), `/#calculator`, `/#reviews`, `/#service-area`, `/#faq`, `/#callback`, `/#contact`.

## Permanent redirects (301)

| Old URL | Goes to |
|---|---|
| `/pricing`, `/services`, `/systems`, `/portfolio`, `/demo`, `/jax`, `/case-studies`, `/jax-coming-soon`, `/website-design` and `/website-design/*` | `/#solutions` |
| `/faq` | `/#faq` |
| `/contact`, `/contact.html`, `/register` | `/intake` |
| `/privacy-policy`, `/terms-of-service` | `/privacy`, `/terms` |
| `/dashboard`, `/home`, `/index.html` | `/` |

The old city pages (Bakersfield, Delano, Shafter, Kern County) were written for the previous offers and are redirected for now. Local relevance is carried by the home page title, the service-area section and the schema.

## Kept out of Google on purpose

`/intake/confirmation` (after a submit), `/thank-you` (legacy), `/hq` (private lead workspace, also blocked in `robots.txt`).

## Ways a visitor becomes a lead

1. Call: header link, footer, home hero, sticky phone bar on phones.
2. Book a time: Google Calendar appointment page (`BOOKING_URL` in `lib/site.ts`): home hero, call-back section, contact section, footer.
3. Call me back: two-field form on the home page (`/api/callback`).
4. Intake: request form (`/api/intake`).
5. Contact form: `/api/contact` (the `/contact` page now redirects to `/intake`).

## Server routes (not pages)

`/api/contact`, `/api/intake`, `/api/callback`, `/api/jax-waitlist`, `/api/audit`, `/api/lighthouse`, `/api/register`, `/api/activity`, `/api/hq/*` (private).
