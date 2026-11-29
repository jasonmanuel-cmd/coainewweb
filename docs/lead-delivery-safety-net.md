# Lead delivery safety net

**Goal:** a visitor who submits a form is never silently lost because the form provider (Formspree) had a bad minute.

## What happens on a submission
1. Validation, CAPTCHA, rate limit and CRM capture run first, exactly as before.
2. Delivery to Formspree is tried; if it fails, it is tried once more after about 0.7 seconds.
3. If it still fails and Upstash Redis is configured, the submission is **parked** and the visitor sees success (`{ ok: true, queued: true }`). That is truthful: it is saved, and delivery is pending.
4. If it cannot be parked either (Redis down), the visitor gets the same honest error as before.

Without Redis credentials, or with `COAI_DELIVERY_QUEUE=off`, nothing changes from the old behavior.

## Replay
- **Whenever any later delivery succeeds**, up to 3 waiting jobs are replayed (a success proves the provider is up).
- **Daily at 16:00 UTC** a scheduled job (`/api/cron/replay-deliveries`, in `vercel.json`) replays up to 25. On a Vercel Pro plan you can raise the frequency (for example `*/10 * * * *`); Hobby allows once a day.
- Wait before each replay: 5 min, 15 min, 45 min, 2 h, 6 h, 12 h, 24 h, 24 h. After 8 failed replays the job moves to a dead-letter set and an error is reported to Sentry.
- Delivery is **at least once**: if Formspree accepted a message but the reply was lost, you may receive a duplicate. That is the trade for never losing one.

## Setup (Vercel → Project → Settings → Environment Variables)
| Variable | Value |
|---|---|
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Already used for rate limiting; the same database works |
| `CRON_SECRET` | A long random value. Vercel Cron sends it automatically; without it the replay route stays closed (503) |
| `COAI_DELIVERY_QUEUE` | Leave empty (on). Set `off` to disable |

## Watching it
- A Sentry warning "Lead delivery queued for replay" means a lead is waiting; "gave up after all replays" means one needs manual attention.
- Pending and dead counts are returned by the replay route's response (counts only). Lead contents are never logged or sent to Sentry.
- To inspect the dead-letter set by hand, use the Upstash console and read the hash `coai:deliveryq:v1:dead`. Treat it as personal data.

## Privacy
Parked submissions contain what the visitor typed (name, phone, email, message). They are kept only until delivered: at most 7 days pending, 30 days in the dead-letter set. The privacy policy says so.
