import { PublicError } from "@/lib/public-error";
import { sql, usesNeonCrm } from "./neon-store";
import { redisCommand, usesRedisCrm } from "./redis-store";

export const PROSPECT_STATUSES = ["new", "reviewing", "contacted", "client", "skip"] as const;
export type ProspectStatus = (typeof PROSPECT_STATUSES)[number];

export type SavedProspect = {
  place_id: string;
  name: string;
  address: string;
  phone: string;
  website: string;
  score: number;
  reasons: unknown[];
  consistency: unknown[];
  suggested_offers: string[];
  status: ProspectStatus;
  notes: string;
  saved_at: string;
  updated_at: string;
};

export type ProspectInput = Pick<SavedProspect, "place_id" | "name" | "address" | "phone" | "website" | "score" | "reasons" | "consistency" | "suggested_offers">;

const KEY = "coai:hq:v1:prospects";

function unavailable(): never {
  throw new PublicError("Saving prospects needs Neon or Redis HQ storage. Neither is selected.", 501);
}

/** Insert or refresh a prospect. Re-saving keeps the owner's status and notes. */
export async function saveProspect(p: ProspectInput): Promise<SavedProspect> {
  if (usesNeonCrm()) {
    const rows = await sql()`insert into coai_hq.prospects(place_id,name,address,phone,website,score,reasons,consistency,suggested_offers)
      values(${p.place_id},${p.name},${p.address},${p.phone},${p.website},${p.score},${JSON.stringify(p.reasons)}::jsonb,${JSON.stringify(p.consistency)}::jsonb,${p.suggested_offers})
      on conflict(place_id) do update set name=excluded.name,address=excluded.address,phone=excluded.phone,website=excluded.website,
        score=excluded.score,reasons=excluded.reasons,consistency=excluded.consistency,suggested_offers=excluded.suggested_offers,updated_at=clock_timestamp()
      returning *`;
    return rows[0] as SavedProspect;
  }
  if (usesRedisCrm()) {
    const existingRaw = await redisCommand<string | null>("HGET", KEY, p.place_id);
    const existing = existingRaw ? (JSON.parse(existingRaw) as SavedProspect) : null;
    const now = new Date().toISOString();
    const row: SavedProspect = { ...p, status: existing?.status ?? "new", notes: existing?.notes ?? "", saved_at: existing?.saved_at ?? now, updated_at: now };
    await redisCommand("HSET", KEY, p.place_id, JSON.stringify(row));
    return row;
  }
  return unavailable();
}

export async function listProspects(): Promise<SavedProspect[]> {
  if (usesNeonCrm()) {
    return (await sql()`select * from coai_hq.prospects order by (status in ('client','skip')) asc, score desc, saved_at desc limit 500`) as SavedProspect[];
  }
  if (usesRedisCrm()) {
    const rows = await redisCommand<string[]>("HGETALL", KEY);
    const out: SavedProspect[] = [];
    for (let i = 1; i < rows.length; i += 2) out.push(JSON.parse(rows[i]));
    const closed = (s: ProspectStatus) => (s === "client" || s === "skip" ? 1 : 0);
    return out.sort((a, b) => closed(a.status) - closed(b.status) || b.score - a.score || b.saved_at.localeCompare(a.saved_at));
  }
  return unavailable();
}

export async function updateProspect(placeId: string, fields: { status: ProspectStatus; notes: string }): Promise<boolean> {
  if (usesNeonCrm()) {
    const rows = await sql()`update coai_hq.prospects set status=${fields.status},notes=${fields.notes},updated_at=clock_timestamp() where place_id=${placeId} returning place_id`;
    return rows.length === 1;
  }
  if (usesRedisCrm()) {
    const raw = await redisCommand<string | null>("HGET", KEY, placeId);
    if (!raw) return false;
    const row = { ...(JSON.parse(raw) as SavedProspect), ...fields, updated_at: new Date().toISOString() };
    await redisCommand("HSET", KEY, placeId, JSON.stringify(row));
    return true;
  }
  return unavailable();
}
