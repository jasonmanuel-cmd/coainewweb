import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { listProspects, saveProspect, updateProspect, type ProspectInput } from "@/lib/crm/prospect-store";

// In-memory stand-in for the Upstash REST endpoint (HGET / HSET / HGETALL).
function fakeRedis() {
  const hash = new Map<string, string>();
  vi.stubGlobal("fetch", vi.fn(async (_url: string, init: RequestInit) => {
    const [cmd, , field, value] = JSON.parse(init.body as string) as string[];
    let result: unknown = null;
    if (cmd === "HGET") result = hash.get(field) ?? null;
    else if (cmd === "HSET") { hash.set(field, value); result = 1; }
    else if (cmd === "HGETALL") result = [...hash.entries()].flat();
    return new Response(JSON.stringify({ result }), { status: 200 });
  }));
}

const base: ProspectInput = { place_id: "p1", name: "Joe's Roofing", address: "1 Main", phone: "", website: "", score: 70, reasons: [], consistency: [], suggested_offers: ["presence"] };

beforeEach(() => {
  vi.stubEnv("CRM_STORAGE", "redis");
  vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://redis.test");
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "t");
  fakeRedis();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("prospect store (redis path)", () => {
  it("saves as new, and re-saving keeps the owner's status and notes", async () => {
    expect((await saveProspect(base)).status).toBe("new");
    expect(await updateProspect("p1", { status: "reviewing", notes: "call Monday" })).toBe(true);
    const again = await saveProspect({ ...base, score: 55 });
    expect(again).toMatchObject({ status: "reviewing", notes: "call Monday", score: 55 });
  });
  it("lists open prospects before closed ones, highest score first", async () => {
    await saveProspect({ ...base, place_id: "a", score: 30 });
    await saveProspect({ ...base, place_id: "b", score: 90 });
    await saveProspect({ ...base, place_id: "c", score: 99 });
    await updateProspect("c", { status: "skip", notes: "" });
    expect((await listProspects()).map((p) => p.place_id)).toEqual(["b", "a", "c"]);
  });
  it("reports a missing prospect on update", async () => {
    expect(await updateProspect("nope", { status: "client", notes: "" })).toBe(false);
  });
  it("refuses clearly when no CRM backend is selected", async () => {
    vi.stubEnv("CRM_STORAGE", "supabase");
    await expect(saveProspect(base)).rejects.toThrow(/Neon or Redis/);
  });
});
