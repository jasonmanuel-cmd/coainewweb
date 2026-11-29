import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { queueAvailable, queueStats } from "@/lib/delivery-queue";
import { replayDeliveries } from "@/lib/delivery-safety-net";

export const maxDuration = 60;

function authorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const given = request.headers.get("authorization") ?? "";
  const expected = `Bearer ${secret}`;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Scheduled replay of parked lead deliveries (Vercel Cron sends `Authorization: Bearer $CRON_SECRET`).
 * Returns counts only, never lead contents.
 */
export async function GET(request: Request) {
  if (!process.env.CRON_SECRET) return NextResponse.json({ error: "Not configured." }, { status: 503 });
  if (!authorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!queueAvailable()) return NextResponse.json({ ok: true, queue: "unavailable" });
  try {
    const replay = await replayDeliveries({ limit: 25, budgetMs: 45_000 });
    return NextResponse.json({ ok: true, replay, queue: await queueStats() });
  } catch {
    return NextResponse.json({ error: "Replay failed." }, { status: 500 });
  }
}
