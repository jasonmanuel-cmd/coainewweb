import { assertUrlSafeForServerFetch } from "../utils/safe-fetch-url";

export type SafeGetResult = {
  ok: boolean;
  status: number;
  finalUrl: string;
  headers: Record<string, string>;
  text: string;
};

const MAX_HOPS = 4;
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
