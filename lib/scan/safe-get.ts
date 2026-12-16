import { lookup } from "node:dns/promises";
import { assertUrlSafeForServerFetch } from "../utils/safe-fetch-url";
import { PublicError } from "../public-error";

export type SafeGetResult = {
  ok: boolean;
  status: number;
  finalUrl: string;
  headers: Record<string, string>;
  text: string;
};

const MAX_HOPS = 4;

/**
 * Resolve the hostname and refuse private, loopback or link-local answers, so a public
 * name that points at an internal address (or rebinds to one) cannot reach the network.
 * Residual risk: a rebind between this lookup and fetch's own lookup; the endpoint is
 * also rate limited, returns no raw bodies, and only parses markers.
 */
async function assertResolvesPublic(urlString: string): Promise<void> {
  const host = new URL(urlString).hostname.replace(/^\[|\]$/g, "");
  const addrs = await lookup(host, { all: true });
  if (!addrs.length) throw new PublicError("Host not allowed");
  for (const { address, family } of addrs) {
    const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(address)?.[1];
    const probe = mapped ?? address;
    assertUrlSafeForServerFetch(family === 6 && !mapped ? `http://[${probe}]/` : `http://${probe}/`);
  }
}
const MAX_BYTES = 1_500_000;

/**
 * GET with manual redirects. Every hop is re-checked against the SSRF guard so a
 * public URL cannot bounce the server to an internal address. Body is capped.
 * Never throws: a failed fetch returns { ok: false, status: 0 }.
 */
export async function safeGet(url: string, timeoutMs = 10_000): Promise<SafeGetResult> {
  let current = url;
  try {
    for (let hop = 0; hop <= MAX_HOPS; hop++) {
      assertUrlSafeForServerFetch(current);
      await assertResolvesPublic(current);
      const res = await fetch(current, {
        redirect: "manual",
        signal: AbortSignal.timeout(timeoutMs),
        headers: { "user-agent": "COAI-SiteCheck/1.0 (+https://www.chaoticallyorganizedai.com/check)", accept: "text/html,text/plain,application/xml;q=0.9,*/*;q=0.5" }
      });
      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get("location");
        if (!loc) break;
        current = new URL(loc, current).toString();
        continue;
      }
      const headers: Record<string, string> = {};
      res.headers.forEach((v, k) => {
        headers[k.toLowerCase()] = v;
      });
      const text = (await res.text()).slice(0, MAX_BYTES);
      return { ok: res.ok, status: res.status, finalUrl: current, headers, text };
    }
  } catch {
    /* fall through */
  }
  return { ok: false, status: 0, finalUrl: current, headers: {}, text: "" };
}
