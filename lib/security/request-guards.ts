export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const real = request.headers.get("x-real-ip")?.trim();
  return real || "unknown";
}

export function isSameSiteRequest(request: Request): boolean {
  let expectedUrl: URL;
  try {
    // Use the actual request origin so a stale canonical setting cannot block
    // real visitors, localhost, or a branch preview. Cross-origin posts still fail.
    expectedUrl = new URL(request.url);
  } catch {
    return false;
  }

  const allowedOrigins = new Set<string>([expectedUrl.origin]);
  const forwardedHost =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    request.headers.get("host")?.trim();
  if (forwardedHost) {
    const proto =
      request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
      expectedUrl.protocol.replace(":", "");
    allowedOrigins.add(`${proto}://${forwardedHost}`);
  }

  const origin = request.headers.get("origin");
  if (origin) return allowedOrigins.has(origin);

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      return allowedOrigins.has(new URL(referer).origin);
    } catch {
      return false;
    }
  }

  return process.env.NODE_ENV !== "production";
}

export function hasJsonContentType(request: Request): boolean {
  const contentType = request.headers.get("content-type") || "";
  return contentType.toLowerCase().includes("application/json");
}
