import { CONTACT } from "@/lib/site";

/**
 * A second, direct alert to the owner for every saved inquiry, sent from this site through Resend.
 *
 * Formspree stays the main notification. This exists because a Formspree hand-off can be accepted
 * (HTTP 200) and still never reach the inbox, for example when Formspree files it as spam, and then
 * the only copy of the lead is the CRM row nobody is watching. A lead should reach the owner by two
 * independent paths.
 *
 * Off unless COAI_OWNER_ALERT_ENABLED=true and RESEND_API_KEY plus a sender are set. The sender is
 * COAI_OWNER_ALERT_FROM, else COAI_AUTOREPLY_FROM; it must be on a domain verified in the Resend
 * account behind RESEND_API_KEY (Resend's shared onboarding@resend.dev sender only delivers to that
 * account's own sign-up address). The recipient is COAI_OWNER_ALERT_TO, else the public contact
 * address. Best effort: it never throws, never changes the visitor's response, and logs only fixed
 * labels, never lead data or a provider body.
 */
export function ownerAlertSender(): string {
  return process.env.COAI_OWNER_ALERT_FROM || process.env.COAI_AUTOREPLY_FROM || "";
}

export function ownerAlertEnabled(): boolean {
  return process.env.COAI_OWNER_ALERT_ENABLED === "true" && Boolean(process.env.RESEND_API_KEY) && Boolean(ownerAlertSender());
}

const LABELS: Array<[string, string]> = [
  ["first_name", "Name"], ["business_name", "Business"], ["phone", "Phone"], ["email", "Email"],
  ["business_website", "Website"], ["industry", "Industry"], ["package_interest", "Plan"],
  ["service", "Service"], ["missed_calls", "Missed calls / week"], ["ticket_value", "Average job"],
  ["revenue_leak", "Estimated leak"], ["team", "Team"], ["goal", "Goal"], ["obstacle", "Obstacle"],
  ["budget", "Budget"], ["task", "Task"], ["message", "Message"], ["landing_page", "Page"],
  ["inbound_source", "Source"], ["contact_intent", "Intent"]
];

const oneLine = (value: string, max: number) => value.replace(/[\r\n]+/g, " ").trim().slice(0, max);

export function ownerAlertMessage(kind: string, fields: Record<string, string>, now = new Date()) {
  const who = oneLine(fields.business_name || fields.first_name || "New inquiry", 80);
  const when = now.toLocaleString("en-US", { timeZone: "America/Los_Angeles", dateStyle: "medium", timeStyle: "short" });
  const lines = LABELS.flatMap(([key, label]) => (fields[key] ? [`${label}: ${oneLine(fields[key], 500)}`] : []));
  return {
    subject: `New COAI lead (${oneLine(kind, 20)}): ${who}`,
    text: [
      `A new ${kind} request came in on chaoticallyorganizedai.com at ${when} Pacific.`,
      "",
      ...lines,
      "",
      "It is also saved in COAI HQ. Reply to this email to answer the person directly if they left an email."
    ].join("\n")
  };
}

export async function sendOwnerLeadAlert(kind: string, fields: Record<string, string>): Promise<void> {
  if (!ownerAlertEnabled()) return;
  const { subject, text } = ownerAlertMessage(kind, fields);
  const to = process.env.COAI_OWNER_ALERT_TO || CONTACT.email;
  const replyTo = fields.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email) ? fields.email : undefined;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: ownerAlertSender(), to: [to], ...(replyTo ? { reply_to: replyTo } : {}), subject, text }),
      signal: AbortSignal.timeout(4_000)
    });
    if (!response.ok) console.warn("[owner-alert] Provider did not accept the owner alert");
  } catch {
    console.warn("[owner-alert] Owner alert could not be sent");
  }
}
