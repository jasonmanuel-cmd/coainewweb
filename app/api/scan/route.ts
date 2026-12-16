import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-errors";
import { deepScan } from "@/lib/scan/deep-scan";
import { getClientIp, hasJsonContentType, isSameSiteRequest } from "@/lib/security/request-guards";
import { takeRateLimitToken } from "@/lib/utils/rate-limit";

export const maxDuration = 30;

/** Fetch-only scan of one public website. Never contacts the business. */
export async function POST(request: Request) {
  try {
    if (!hasJsonContentType(request)) return NextResponse.json({ error: "Unsupported content type." }, { status: 415 });
    if (!isSameSiteRequest(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const ip = getClientIp(request);
    if (!(await takeRateLimitToken(`scan:${ip}`, 8, 60_000))) {
      return NextResponse.json({ error: "Too many requests. Try again soon." }, { status: 429 });
    }
    const { url } = (await request.json()) as { url?: string };
    if (!url) return NextResponse.json({ error: "Missing url" }, { status: 400 });
    return NextResponse.json(await deepScan(url));
  } catch (error) {
    return apiErrorResponse(error, { route: "scan", fallback: "We couldn't scan that site right now. Please try again." });
  }
}
