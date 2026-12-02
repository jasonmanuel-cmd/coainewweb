import { z } from "zod";
import { submissionIdField } from "./contact-marketing";

/**
 * The testimonial form a client fills in from a link we send them.
 *
 * Design notes:
 * - Nothing here is "rate us from one to five". A star picker invites gating, and the useful
 *   thing for the site is a sentence we can quote, not a number we scored ourselves.
 * - `publish_ok` is required, so a quote can never reach the site without the client saying
 *   yes in the same submission.
 * - `name_ok` is separate and optional: publishing the quote without naming the business is
 *   allowed, publishing the name without the quote is not.
 * - `company` and `contact_reference` are honeypots, matching /api/callback.
 */
const trimmed = (min: number, max: number) => z.string().trim().min(min).max(max);

export const testimonialSchema = z.object({
  submission_id: submissionIdField,
  turnstileToken: z.string().optional().default(""),
  name: trimmed(1, 120),
  business: trimmed(1, 160),
  trade: trimmed(0, 120).optional().default(""),
  contact: trimmed(0, 200).optional().default(""),
  /** What we built or fixed. */
  built: trimmed(10, 1200),
  /** What changed after it. */
  changed: trimmed(10, 1200),
  /** The one line they would want on the site. */
  quote: trimmed(10, 400),
  highlights: z.array(z.string().trim().max(60)).max(6).optional().default([]),
  publish_ok: z.literal("yes", { message: "We need permission before anything is published." }),
  name_ok: z.enum(["yes", "no"]).optional().default("no"),
  company: z.string().max(200).optional().default(""),
  contact_reference: z.string().max(200).optional().default("")
});

export type TestimonialInput = z.infer<typeof testimonialSchema>;

/** The options a client can tick to describe what actually changed. */
export const HIGHLIGHT_OPTIONS = [
  "The website itself",
  "Calls and missed calls",
  "Follow-up and reminders",
  "Showing up in search",
  "Page speed on phones",
  "Getting paid and invoiced"
] as const;
