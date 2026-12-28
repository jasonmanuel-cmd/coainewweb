import { BOOKING_URL, CONTACT } from "@/lib/site";
import { randomUUID } from "node:crypto";

/**
 * One plain-text confirmation to the person who just submitted a request.
 *
 * Off unless COAI_AUTOREPLY_ENABLED=true and both RESEND_API_KEY and COAI_AUTOREPLY_FROM are set
 * (a sender on a domain verified in Resend). Best effort: it never throws and never changes the
 * response the visitor gets. Log only the failure category and HTTP status, never a lead or provider body.
 * It promises nothing beyond the published business hours.
 */
export function autoreplyEnabled(): boolean {
  return process.env.COAI_AUTOREPLY_ENABLED === "true" && Boolean(process.env.RESEND_API_KEY) && Boolean(process.env.COAI_AUTOREPLY_FROM);
}

export function confirmationMessage(firstName: string, kind: "contact" | "intake") {
  const name = firstName.replace(/[\r\n]+/g, " ").trim().slice(0, 60) || "there";
  const what = kind === "intake" ? "your request" : "your message";
  return {
    subject: "We got your request - Chaotically Organized AI",
    text: [
      `Hi ${name},`,
      "",
      `Thanks for reaching out. We received ${what}.`,
      "",
      "Jason reviews every request personally and will be in touch to arrange a time. Scope, timing and any fees are confirmed with you before any work begins.",
      "",
      `Want to talk sooner? Call ${CONTACT.phoneDisplay}, or pick a time that works for you: ${BOOKING_URL}`,
      "",
      "To add details, just reply to this email.",
      "",
      "- Chaotically Organized AI, Bakersfield, CA",
      "",
      "You are getting this single confirmation because you submitted a request at chaoticallyorganizedai.com. We do not add you to a mailing list."
    ].join("\n")
  };
}

export async function sendLeadConfirmation(input: { email: string | undefined; firstName: string | undefined; kind: "contact" | "intake"; submissionKey?: string }): Promise<void> {
  if (!autoreplyEnabled() || !input.email) return;
  const { subject, text } = confirmationMessage(input.firstName ?? "", input.kind);
  try {
    // Keep both attempts inside the original deadline. Resend deduplicates the same
    // operation for 24 hours, including a lost response after accepting the email.
    const key = "confirmation/" + (input.submissionKey || randomUUID());
    const options = {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json", "Idempotency-Key": key },
      body: JSON.stringify({ from: process.env.COAI_AUTOREPLY_FROM, to: [input.email], reply_to: CONTACT.email, subject, text }),
      signal: AbortSignal.timeout(4_000)
    };
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await fetch("https://api.resend.com/emails", options);
        if (response.ok) return;
        if (attempt || response.status < 500 || response.headers?.has("retry-after")) {
          console.warn("[autoreply] Provider did not accept the confirmation", response.status);
          return;
        }
      } catch {
        if (attempt || options.signal.aborted) {
          console.warn("[autoreply] Confirmation delivery unconfirmed");
          return;
        }
      }
      await new Promise(resolve => setTimeout(resolve, 250));
    }
  } catch {
    console.warn("[autoreply] Confirmation could not be sent");
  }
}
