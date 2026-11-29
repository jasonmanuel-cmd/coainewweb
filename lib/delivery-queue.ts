import { createHash, randomUUID } from "node:crypto";
import * as Sentry from "@sentry/nextjs";
import { redisCommand } from "@/lib/crm/redis-store";

/**
 * Durable retry queue for form deliveries (Upstash Redis, REST).
 *
 * When the form provider (Formspree) cannot be reached, a submission that has already passed
 * validation, CAPTCHA and CRM capture is parked here instead of being dropped, and replayed
 * later. Delivery is at-least-once: if the provider accepted a message but the answer was lost,
 * the owner can receive it twice, which is better than never.
 *
 * Contents are personal data (name, phone, email, message). They live only until delivered,
 * for at most 7 days in the pending set and 30 days in the dead-letter set, and are never
 * written to logs or error reports.
 */
const PREFIX = "coai:deliveryq:v1:";
const ITEMS = `${PREFIX}items`; // id -> job JSON
const DUE = `${PREFIX}due`; // sorted set: id scored by next attempt time (ms)
const DEAD = `${PREFIX}dead`; // id -> job JSON that ran out of attempts
const PENDING_TTL_SECONDS = 7 * 86400;
const DEAD_TTL_SECONDS = 30 * 86400;
const LOCK_SECONDS = 120;

/** Delay before each replay attempt (attempt 1 is the first replay after the in-request tries). */
export const BACKOFF_MS = [5, 15, 45, 120, 360, 720, 1440, 1440].map((minutes) => minutes * 60_000);
export const MAX_REPLAYS = BACKOFF_MS.length;

export type DeliveryJob = {
  id: string;
  endpoint: string;
  fields: Record<string, string>;
  attempts: number;
  createdAt: number;
};

export function queueAvailable(): boolean {
  return (
    process.env.COAI_DELIVERY_QUEUE !== "off" &&
    Boolean(process.env.UPSTASH_REDIS_REST_URL?.trim()) &&
    Boolean(process.env.UPSTASH_REDIS_REST_TOKEN?.trim())
  );
}

function jobId(submissionKey: string | undefined): string {
  return submissionKey ? createHash("sha256").update(submissionKey).digest("hex").slice(0, 32) : randomUUID();
}

/** Park a submission for replay. The same submission key never creates a second job. */
export async function enqueueDelivery(endpoint: string, fields: Record<string, string>, submissionKey?: string): Promise<string> {
  const job: DeliveryJob = { id: jobId(submissionKey), endpoint, fields, attempts: 0, createdAt: Date.now() };
  const added = await redisCommand<number>("HSETNX", ITEMS, job.id, JSON.stringify(job));
  if (added === 1) await redisCommand("ZADD", DUE, Date.now() + BACKOFF_MS[0], job.id);
  await redisCommand("EXPIRE", ITEMS, PENDING_TTL_SECONDS);
  return job.id;
}

export async function dueCount(now = Date.now()): Promise<number> {
  return Number(await redisCommand<number>("ZCOUNT", DUE, "-inf", now));
}

export async function queueStats() {
  const [pending, dead] = await Promise.all([redisCommand<number>("HLEN", ITEMS), redisCommand<number>("HLEN", DEAD)]);
  return { pending: Number(pending), dead: Number(dead) };
}

export type ReplayResult = { attempted: number; delivered: number; rescheduled: number; dead: number };

/**
 * Replay jobs that are due. `send` delivers one job and throws on failure.
 * Stops after `limit` jobs or when `budgetMs` has passed, whichever comes first.
 */
export async function replayDueDeliveries(
  send: (job: DeliveryJob) => Promise<void>,
  { limit = 5, budgetMs = 8000 }: { limit?: number; budgetMs?: number } = {}
): Promise<ReplayResult> {
  const result: ReplayResult = { attempted: 0, delivered: 0, rescheduled: 0, dead: 0 };
  const started = Date.now();
  const ids = await redisCommand<string[]>("ZRANGEBYSCORE", DUE, "-inf", Date.now(), "LIMIT", 0, limit);

  for (const id of ids) {
    if (Date.now() - started > budgetMs) break;
    // One worker per job: the cron and a visitor's request may run at the same moment.
    const locked = await redisCommand<string | null>("SET", `${PREFIX}lock:${id}`, "1", "NX", "EX", LOCK_SECONDS);
    if (locked !== "OK") continue;
    const raw = await redisCommand<string | null>("HGET", ITEMS, id);
    if (!raw) {
      await redisCommand("ZREM", DUE, id);
      await redisCommand("DEL", `${PREFIX}lock:${id}`);
      continue;
    }
    const job = JSON.parse(raw) as DeliveryJob;
    result.attempted += 1;
    try {
      await send(job);
      await redisCommand("HDEL", ITEMS, id);
      await redisCommand("ZREM", DUE, id);
      result.delivered += 1;
    } catch {
      job.attempts += 1;
      if (job.attempts >= MAX_REPLAYS) {
        await redisCommand("HSET", DEAD, id, JSON.stringify(job));
        await redisCommand("EXPIRE", DEAD, DEAD_TTL_SECONDS);
        await redisCommand("HDEL", ITEMS, id);
        await redisCommand("ZREM", DUE, id);
        result.dead += 1;
        Sentry.captureMessage("Lead delivery gave up after all replays", { level: "error", tags: { component: "delivery-queue" } });
      } else {
        await redisCommand("HSET", ITEMS, id, JSON.stringify(job));
        await redisCommand("ZADD", DUE, Date.now() + BACKOFF_MS[job.attempts], id);
        result.rescheduled += 1;
      }
    } finally {
      await redisCommand("DEL", `${PREFIX}lock:${id}`);
    }
  }
  return result;
}
