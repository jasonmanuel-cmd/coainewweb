import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-errors";
import { FORMSPREE_CONTACT } from "@/lib/forms";
import { deliverWithSafetyNet } from "@/lib/delivery-safety-net";
import { sendOwnerLeadAlert } from "@/lib/owner-alert";
import { sanitizeAttribution } from "@/lib/crm/attribution";
import { captureCrmLead } from "@/lib/crm/capture";
import { getClientIp, hasJsonContentType, isSameSiteRequest } from "@/lib/security/request-guards";
import { verifyTurnstileToken } from "@/lib/turnstile/verify";
import { takeRateLimitToken } from "@/lib/utils/rate-limit";
import { callbackSchema } from "@/lib/validators/callback";

/** Same guards as /api/contact: JSON only, same-site, rate limit, honeypots, CAPTCHA, store before deliver. */
export async function POST(request: Request) {
  try {
    if (!hasJsonContentType(request)) {
      return NextResponse.json({ error: "Unsupported content type." }, { status: 415 });
    }
    if (!isSameSiteRequest(request)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const ip = getClientIp(request);
    if (!(await takeRateLimitToken(`callback:${ip}`, 5, 60_000))) {
      return NextResponse.json({ error: "Too many requests. Try again soon." }, { status: 429 });
    }

    const raw = await request.json();
    const parsed = callbackSchema.parse(raw);
    if (process.env.COAI_IDEMPOTENT_DELIVERY_ENABLED === "true" && !parsed.submission_id) {
      return NextResponse.json({ error: "Refresh this page before submitting your request." }, { status: 400 });
    }
    if (parsed.company.trim() || parsed.contact_reference.trim()) {
      console.warn("[callback] Form rejected by spam check");
      return NextResponse.json({ error: "We couldn't submit this form. Refresh the page, enter your details manually, and try again." }, { status: 400 });
    }
    if (!(await verifyTurnstileToken(parsed.turnstileToken, ip))) {
      return NextResponse.json({ error: "Human verification failed." }, { status: 400 });
    }

    const attribution = sanitizeAttribution(raw.attribution);
    const personal = attribution.contact_intent === "jason" && !parsed.service;

    // Stored as a contact lead with no email; the placeholder business name marks it as a callback.
    const fields: Record<string, string> = {
      form_type: "callback",
      first_name: parsed.first_name,
      phone: parsed.phone,
      business_name: parsed.service ? parsed.service + " callback" : personal ? "Jason Manuel AI integration inquiry" : "Callback request",
      ...Object.fromEntries(["service","team","goal","obstacle","budget","task"].flatMap(key => {
        const value = parsed[key as keyof typeof parsed];
        return value ? [[key, value]] : [];
      })),
      email: "",
      ...(parsed.submission_id ? { submission_id: parsed.submission_id } : {}),
      ...attribution
    };
    fields._subject = parsed.service ? "COAI " + parsed.service + " callback" : personal ? "COAI Jason Manuel AI integration inquiry" : "COAI callback request";
    const submissionKey = await captureCrmLead("contact", fields);
    delete fields.submission_id;
    // Second, independent path to the owner: runs alongside Formspree and never throws.
    const ownerAlert = sendOwnerLeadAlert("callback", { ...fields });
    let queued: boolean;
    try {
      ({ queued } = await deliverWithSafetyNet(FORMSPREE_CONTACT, fields, submissionKey));
    } finally {
      await ownerAlert;
    }

    return NextResponse.json(queued ? { ok: true, queued: true } : { ok: true });
  } catch (error) {
    return apiErrorResponse(error, { route: "callback", fallback: "We couldn't send your request right now. Please call us instead." });
  }
}
