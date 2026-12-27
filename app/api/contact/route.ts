import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-errors";
import { sendLeadConfirmation } from "@/lib/autoreply";
import { FORMSPREE_CONTACT } from "@/lib/forms";
import { deliverWithSafetyNet } from "@/lib/delivery-safety-net";
import { sendOwnerLeadAlert } from "@/lib/owner-alert";
import { sanitizeAttribution } from "@/lib/crm/attribution";
import { captureCrmLead } from "@/lib/crm/capture";
import { getClientIp, hasJsonContentType, isSameSiteRequest } from "@/lib/security/request-guards";
import { verifyTurnstileToken } from "@/lib/turnstile/verify";
import { takeRateLimitToken } from "@/lib/utils/rate-limit";
import { contactMarketingSchema } from "@/lib/validators/contact-marketing";

export async function POST(request: Request) {
  try {
    if (!hasJsonContentType(request)) {
      return NextResponse.json({ error: "Unsupported content type." }, { status: 415 });
    }

    if (!isSameSiteRequest(request)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const ip = getClientIp(request);
    if (!(await takeRateLimitToken(`contact:${ip}`, 10, 60_000))) {
      return NextResponse.json({ error: "Too many requests. Try again soon." }, { status: 429 });
    }

    const raw = await request.json();
    const parsed = contactMarketingSchema.parse(raw);
    if (process.env.COAI_IDEMPOTENT_DELIVERY_ENABLED === "true" && !parsed.submission_id) {
      return NextResponse.json({ error: "Refresh this page before submitting your inquiry." }, { status: 400 });
    }
    if (parsed.company.trim() || parsed.contact_reference.trim()) {
      console.warn("[contact] Form rejected by spam check");
      return NextResponse.json({ error: "We couldn't submit this form. Refresh the page, enter your details manually, and try again." }, { status: 400 });
    }
    if (!(await verifyTurnstileToken(parsed.turnstileToken, ip))) {
      return NextResponse.json({ error: "Human verification failed." }, { status: 400 });
    }

    const fields: Record<string, string> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (key === "turnstileToken" || key === "company" || key === "contact_reference") continue;
      if (value !== undefined && value !== null && value !== "") {
        fields[key] = String(value);
      }
    }

    const context = sanitizeAttribution(fields);
    delete fields.inbound_source; delete fields.contact_intent;
    Object.assign(fields, context, sanitizeAttribution(raw.attribution));
    fields._subject = ["COAI website contact", fields.inbound_source ? `from:${fields.inbound_source}` : "", fields.contact_intent ? `intent:${fields.contact_intent}` : ""].filter(Boolean).join(" · ");
    const submissionKey = await captureCrmLead("contact", fields);
    delete fields.submission_id;
    // Second, independent path to the owner: runs alongside Formspree and never throws.
    const ownerAlert = sendOwnerLeadAlert("contact", { ...fields });
    let queued: boolean;
    try {
      ({ queued } = await deliverWithSafetyNet(FORMSPREE_CONTACT, fields, submissionKey));
    } finally {
      await ownerAlert;
    }
    await sendLeadConfirmation({ email: fields.email, firstName: fields.first_name, kind: "contact" });

    return NextResponse.json(queued ? { ok: true, queued: true } : { ok: true });
  } catch (error) {
    return apiErrorResponse(error, { route: "contact", fallback: "We couldn't send your message right now. Please try again or call us." });
  }
}
