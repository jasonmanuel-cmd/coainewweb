import { requireHqOwner } from "@/lib/crm/auth";
import { crmError, privateJson } from "@/lib/crm/response";
import { PublicError } from "@/lib/public-error";
import { assessProspect } from "@/lib/prospect/assess";
import { searchPlaces, type Prospect } from "@/lib/prospect/places";
import { deepScan, type ScanReport } from "@/lib/scan/deep-scan";
import { getClientIp, hasJsonContentType, isSameSiteRequest } from "@/lib/security/request-guards";
import { takeRateLimitToken } from "@/lib/utils/rate-limit";

export const maxDuration = 60;

const MAX_SCANS = 12;
const CONCURRENCY = 4;
const DEADLINE_MS = 45_000;

async function scanSome(prospects: Prospect[]): Promise<Map<string, ScanReport | null>> {
  const out = new Map<string, ScanReport | null>();
  const queue = prospects.filter((p) => p.websiteKind === "own").slice(0, MAX_SCANS);
  const deadline = Date.now() + DEADLINE_MS;
  let i = 0;
  async function worker() {
    while (i < queue.length && Date.now() < deadline) {
      const p = queue[i++];
      out.set(p.placeId, await deepScan(p.website).catch(() => null));
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  return out;
}

/** Owner-only. Finds businesses via Google Places, scans their public sites, ranks them. Contacts no one. */
export async function POST(request: Request) {
  try {
    if (!hasJsonContentType(request)) throw new PublicError("Unsupported content type.", 415);
    if (!isSameSiteRequest(request)) throw new PublicError("Forbidden", 403);
    await requireHqOwner();
    if (!(await takeRateLimitToken(`prospects:${getClientIp(request)}`, 6, 60_000))) throw new PublicError("Too many searches. Try again in a minute.", 429);

    const { query, area } = (await request.json()) as { query?: string; area?: string };
    const q = (query ?? "").trim().slice(0, 100);
    const a = (area ?? "").trim().slice(0, 100);
    if (q.length < 3) throw new PublicError("Enter a business type, like roofing contractor.");
    const places = (await searchPlaces(a ? `${q} in ${a}` : q)).filter((p) => p.status === "OPERATIONAL");
    const scans = await scanSome(places);
    const results = places
      .map((p) => {
        const scan = scans.get(p.placeId) ?? null;
        return { ...p, ...assessProspect(p, scan), scan: scan ? { platform: scan.platformLabel, scores: scan.scores, llmsTxt: scan.llmsTxt, robots: scan.robots.present } : null };
      })
      .sort((x, y) => y.score - x.score);
    return privateJson({ query: q, area: a, count: results.length, results });
  } catch (error) {
    return crmError(error);
  }
}
