import * as Sentry from "@sentry/nextjs";
import { deliverCapturedForm } from "@/lib/crm/notifications";
import { deliverForm } from "@/lib/form-delivery";
import { dueCount, enqueueDelivery, queueAvailable, replayDueDeliveries } from "@/lib/delivery-queue";

const RETRY_PAUSE_MS = 700;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Replay due jobs straight to the form provider. Used by the scheduled job and, opportunistically,
 * after any successful delivery (a success proves the provider is up).
 */
export function replayDeliveries(options?: { limit?: number; budgetMs?: number }) {
  return replayDueDeliveries((job) => deliverForm(job.endpoint, job.fields), options);
}

async function drainQuietly() {
  try {
    if ((await dueCount()) > 0) await replayDeliveries({ limit: 3, budgetMs: 4000 });
  } catch {
    // Housekeeping only: it must never change the visitor's response.
  }
}

/**
 * Deliver a stored submission, and never lose it to a provider hiccup.
 *
 *  1. Deliver (with the existing journal / idempotency behaviour).
 *  2. If that fails and the queue is available: pause briefly and try once more.
 *  3. If that fails too: park the submission durably for replay and report `queued: true`.
 *     The visitor's request is then truthfully "saved", not "delivered".
 *  4. If it cannot even be parked, the original error is thrown so the visitor is told honestly.
 *
 * Without Redis credentials (or with COAI_DELIVERY_QUEUE=off) this behaves exactly like calling
 * deliverCapturedForm directly.
 */
export async function deliverWithSafetyNet(
  endpoint: string,
  fields: Record<string, string>,
  submissionKey?: string
): Promise<{ queued: boolean }> {
  try {
    await deliverCapturedForm(endpoint, fields, submissionKey);
  } catch (first) {
    if (!queueAvailable()) throw first;
    try {
      await sleep(RETRY_PAUSE_MS);
      await deliverCapturedForm(endpoint, fields, submissionKey);
    } catch (second) {
      try {
        await enqueueDelivery(endpoint, fields, submissionKey);
      } catch {
        throw second;
      }
      // No lead data in the report: the point is that someone looks at the queue.
      Sentry.captureMessage("Lead delivery queued for replay", { level: "warning", tags: { component: "delivery-queue" } });
      return { queued: true };
    }
  }
  if (queueAvailable()) await drainQuietly();
  return { queued: false };
}
