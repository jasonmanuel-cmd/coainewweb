import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-errors";
import { captureCrmLead } from "@/lib/crm/capture";
import { deliverWithSafetyNet } from "@/lib/delivery-safety-net";
import { FORMSPREE_CONTACT } from "@/lib/forms";
import { sanitizeAttribution } from "@/lib/crm/attribution";
import { getClientIp, hasJsonContentType, isSameSiteRequest } from "@/lib/security/request-guards";
import { verifyTurnstileToken } from "@/lib/turnstile/verify";
import { takeRateLimitToken } from "@/lib/utils/rate-limit";
import { testimonialSchema } from "@/lib/validators/testimonial";

/**
 * Testimonial submissions from the link we send clients.
 *
 * Same guards as /api/callback: JSON only, same-site, rate limited, honeypots, then stored
 * before delivery so a Formspree hiccup cannot swallow something a client took the time to
 * write. Stored through the existing lead capture with form_type "testimonial" so the record
 * is durable and visible in HQ, and delivered as an email for the day-to-day.
 */
export async function POST(request: Request) {
  try {
    if (!hasJsonContentType(request)) {
      return NextResponse.json({ error: "Unsupported content type." }, { status: 415 });
    }
    if (!isSameSiteRequest(request)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const ip = getClientIp(request);
    // Tighter than the callback form: a human writes one testimonial, not five a minute.
    if (!(await takeRateLimitToken(`review:${ip}`, 4, 60_000))) {
      return NextResponse.json({ error: "Too many submissions. Try again in a minute." }, { status: 429 });
    }

    const raw = await request.json();
    if (raw?.publish_ok !== "yes") {
      // A refusal is not an error the client should have to decode. Say it plainly.
      return NextResponse.json(
        {
          error:
            "We only publish a testimonial you have given permission for. If you would rather not, that is completely fine: just close this page."
        },
        { status: 400 }
      );
    }
    const parsed = testimonialSchema.parse(raw);
    if (parsed.company.trim() || parsed.contact_reference.trim()) {
      console.warn("[review] Submission rejected by spam check");
      return NextResponse.json({ error: "We couldn't submit this form. Refresh the page and try again." }, { status: 400 });
    }
    if (!(await verifyTurnstileToken(parsed.turnstileToken, ip))) {
      return NextResponse.json({ error: "Human verification failed." }, { status: 400 });
    }

    const fields: Record<string, string> = {
      form_type: "testimonial",
      first_name: parsed.name,
      business_name: parsed.business,
      email: "",
      trade: parsed.trade,
      contact: parsed.contact,
      highlights: parsed.highlights.join(", "),
      built: parsed.built,
      changed: parsed.changed,
      quote: parsed.quote,
      // Recorded verbatim so the answer survives in the stored record, not just in the email.
      publish_permission: parsed.publish_ok === "yes" ? "yes" : "no",
      name_permission: parsed.name_ok,
      ...(parsed.submission_id ? { submission_id: parsed.submission_id } : {}),
      ...sanitizeAttribution(raw.attribution)
    };
    fields._subject = "COAI testimonial submission";

    const submissionKey = await captureCrmLead("contact", fields);
    delete fields.submission_id;
    const { queued } = await deliverWithSafetyNet(FORMSPREE_CONTACT, fields, submissionKey);

    return NextResponse.json(queued ? { ok: true, queued: true } : { ok: true });
  } catch (error) {
    return apiErrorResponse(error, {
      route: "review",
      fallback: "We couldn't save that right now. Please send it by email instead."
    });
  }
}
