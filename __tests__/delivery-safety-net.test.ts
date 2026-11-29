import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// ---- in-memory stand-in for the Upstash REST commands the queue uses ----
const hashes = new Map<string, Map<string, string>>();
const zsets = new Map<string, Map<string, number>>();
const strings = new Map<string, string>();
let redisDown = false;
const h = (k: string) => (hashes.get(k) ?? hashes.set(k, new Map()).get(k)!);
const z = (k: string) => (zsets.get(k) ?? zsets.set(k, new Map()).get(k)!);
const bound = (v: unknown) => (v === "-inf" ? -Infinity : Number(v));

vi.mock("@/lib/crm/redis-store", () => ({
  redisCommand: vi.fn(async (...c: unknown[]) => {
    if (redisDown) throw new Error("redis down");
    const [cmd, key, ...a] = c as [string, string, ...unknown[]];
    switch (cmd) {
      case "HSETNX": { if (h(key).has(String(a[0]))) return 0; h(key).set(String(a[0]), String(a[1])); return 1; }
      case "HSET": h(key).set(String(a[0]), String(a[1])); return 1;
      case "HGET": return h(key).get(String(a[0])) ?? null;
      case "HDEL": return h(key).delete(String(a[0])) ? 1 : 0;
      case "HLEN": return h(key).size;
      case "ZADD": z(key).set(String(a[1]), Number(a[0])); return 1;
      case "ZREM": return z(key).delete(String(a[0])) ? 1 : 0;
      case "ZCOUNT": return [...z(key).values()].filter((s) => s >= bound(a[0]) && s <= bound(a[1])).length;
      case "ZRANGEBYSCORE": {
        const limit = Number(a[4]);
        return [...z(key).entries()].filter(([, s]) => s >= bound(a[0]) && s <= bound(a[1])).sort((x, y) => x[1] - y[1]).slice(0, limit).map(([id]) => id);
      }
      case "SET": { if (a.includes("NX") && strings.has(key)) return null; strings.set(key, String(a[0])); return "OK"; }
      case "DEL": strings.delete(key); return 1;
      case "EXPIRE": return 1;
      default: throw new Error(`unexpected command ${cmd}`);
    }
  })
}));
vi.mock("@/lib/crm/notifications", () => ({ deliverCapturedForm: vi.fn() }));
vi.mock("@/lib/form-delivery", () => ({ deliverForm: vi.fn() }));
const sentry = vi.hoisted(() => ({ captureMessage: vi.fn(), captureException: vi.fn() }));
vi.mock("@sentry/nextjs", () => sentry);

import { GET as cron } from "@/app/api/cron/replay-deliveries/route";
import { deliverCapturedForm } from "@/lib/crm/notifications";
import { BACKOFF_MS, MAX_REPLAYS, enqueueDelivery, queueStats } from "@/lib/delivery-queue";
import { deliverWithSafetyNet, replayDeliveries } from "@/lib/delivery-safety-net";
import { deliverForm } from "@/lib/form-delivery";

const ENDPOINT = "https://formspree.io/f/test";
const LEAD = { first_name: "Sam", phone: "6615550100", email: "sam@example.com" };
const fail = () => { throw new Error("provider down"); };

beforeEach(() => {
  hashes.clear(); zsets.clear(); strings.clear(); redisDown = false;
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-01T12:00:00Z"));
  vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://example.upstash.io");
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "token");
  vi.mocked(deliverCapturedForm).mockReset().mockResolvedValue(undefined);
  vi.mocked(deliverForm).mockReset().mockResolvedValue(undefined);
  sentry.captureMessage.mockReset();
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllEnvs(); });

describe("deliverWithSafetyNet", () => {
  it("behaves exactly like a direct delivery when the queue is unavailable", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.mocked(deliverCapturedForm).mockImplementation(async () => fail());
    await expect(deliverWithSafetyNet(ENDPOINT, LEAD, "k1")).rejects.toThrow("provider down");
    expect(deliverCapturedForm).toHaveBeenCalledTimes(1);
  });

  it("can be switched off with COAI_DELIVERY_QUEUE=off", async () => {
    vi.stubEnv("COAI_DELIVERY_QUEUE", "off");
    vi.mocked(deliverCapturedForm).mockImplementation(async () => fail());
    await expect(deliverWithSafetyNet(ENDPOINT, LEAD, "k1")).rejects.toThrow();
    expect(deliverCapturedForm).toHaveBeenCalledTimes(1);
  });

  it("delivers normally and does not queue anything", async () => {
    expect(await deliverWithSafetyNet(ENDPOINT, LEAD, "k1")).toEqual({ queued: false });
    expect(deliverCapturedForm).toHaveBeenCalledTimes(1);
    expect(await queueStats()).toEqual({ pending: 0, dead: 0 });
  });

  it("retries once and succeeds without queueing", async () => {
    vi.mocked(deliverCapturedForm).mockImplementationOnce(async () => fail());
    expect(await deliverWithSafetyNet(ENDPOINT, LEAD, "k1")).toEqual({ queued: false });
    expect(deliverCapturedForm).toHaveBeenCalledTimes(2);
    expect(await queueStats()).toEqual({ pending: 0, dead: 0 });
  });

  it("parks the submission when both tries fail, and reports it without any lead data", async () => {
    vi.mocked(deliverCapturedForm).mockImplementation(async () => fail());
    expect(await deliverWithSafetyNet(ENDPOINT, LEAD, "k1")).toEqual({ queued: true });
    expect(await queueStats()).toEqual({ pending: 1, dead: 0 });
    expect(sentry.captureMessage).toHaveBeenCalledOnce();
    expect(JSON.stringify(sentry.captureMessage.mock.calls)).not.toMatch(/sam@example|6615550100|Sam/);
  });

  it("never creates a second job for the same submission", async () => {
    vi.mocked(deliverCapturedForm).mockImplementation(async () => fail());
    await deliverWithSafetyNet(ENDPOINT, LEAD, "same-key");
    await deliverWithSafetyNet(ENDPOINT, LEAD, "same-key");
    expect(await queueStats()).toEqual({ pending: 1, dead: 0 });
  });

  it("throws the original error when the submission cannot even be parked", async () => {
    vi.mocked(deliverCapturedForm).mockImplementation(async () => fail());
    redisDown = true;
    await expect(deliverWithSafetyNet(ENDPOINT, LEAD, "k1")).rejects.toThrow("provider down");
  });

  it("replays waiting jobs after a later success proves the provider is up", async () => {
    await enqueueDelivery(ENDPOINT, LEAD, "old");
    vi.setSystemTime(new Date("2026-12-01T12:06:00Z")); // past the 5 minute wait
    await deliverWithSafetyNet(ENDPOINT, { first_name: "Next" }, "new");
    expect(deliverForm).toHaveBeenCalledWith(ENDPOINT, LEAD);
    expect(await queueStats()).toEqual({ pending: 0, dead: 0 });
  });
});

describe("replay", () => {
  it("leaves jobs alone until their wait is over", async () => {
    await enqueueDelivery(ENDPOINT, LEAD, "k1");
    expect(await replayDeliveries()).toEqual({ attempted: 0, delivered: 0, rescheduled: 0, dead: 0 });
    expect(deliverForm).not.toHaveBeenCalled();
  });

  it("delivers a due job and removes it", async () => {
    await enqueueDelivery(ENDPOINT, LEAD, "k1");
    vi.setSystemTime(new Date("2026-12-01T12:06:00Z"));
    expect(await replayDeliveries()).toMatchObject({ attempted: 1, delivered: 1 });
    expect(await queueStats()).toEqual({ pending: 0, dead: 0 });
  });

  it("reschedules a failed job with a growing wait, then gives up into the dead-letter set", async () => {
    await enqueueDelivery(ENDPOINT, LEAD, "k1");
    vi.mocked(deliverForm).mockImplementation(async () => fail());
    let now = Date.parse("2026-12-01T12:00:00Z");
    for (let attempt = 1; attempt <= MAX_REPLAYS; attempt++) {
      now += BACKOFF_MS[attempt - 1] + 1000;
      vi.setSystemTime(now);
      const result = await replayDeliveries();
      expect(result.attempted).toBe(1);
      expect(attempt < MAX_REPLAYS ? result.rescheduled : result.dead).toBe(1);
    }
    expect(await queueStats()).toEqual({ pending: 0, dead: 1 });
    expect(sentry.captureMessage).toHaveBeenCalledWith(expect.stringContaining("gave up"), expect.objectContaining({ level: "error" }));
  });

  it("skips a job another worker already holds", async () => {
    await enqueueDelivery(ENDPOINT, LEAD, "k1");
    vi.setSystemTime(new Date("2026-12-01T12:06:00Z"));
    for (const k of strings.keys()) strings.delete(k);
    const id = [...hashes.get("coai:deliveryq:v1:items")!.keys()][0];
    strings.set(`coai:deliveryq:v1:lock:${id}`, "1");
    expect(await replayDeliveries()).toMatchObject({ attempted: 0 });
    expect(deliverForm).not.toHaveBeenCalled();
  });
});

describe("scheduled replay route", () => {
  const req = (auth?: string) => new Request("https://www.chaoticallyorganizedai.com/api/cron/replay-deliveries", { headers: auth ? { authorization: auth } : {} });

  it("is closed until CRON_SECRET is set", async () => {
    expect((await cron(req("Bearer anything"))).status).toBe(503);
  });

  it("rejects a missing or wrong secret", async () => {
    vi.stubEnv("CRON_SECRET", "s3cret-value");
    expect((await cron(req())).status).toBe(401);
    expect((await cron(req("Bearer nope"))).status).toBe(401);
  });

  it("replays due jobs and returns counts only", async () => {
    vi.stubEnv("CRON_SECRET", "s3cret-value");
    await enqueueDelivery(ENDPOINT, LEAD, "k1");
    vi.setSystemTime(new Date("2026-12-01T12:06:00Z"));
    const response = await cron(req("Bearer s3cret-value"));
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).toMatchObject({ ok: true, replay: { attempted: 1, delivered: 1 }, queue: { pending: 0, dead: 0 } });
    expect(JSON.stringify(body)).not.toMatch(/sam@example|6615550100/);
  });
});
