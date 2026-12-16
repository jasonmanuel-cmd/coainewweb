import { normalizePhone } from "../scan/nap";
import type { ScanReport } from "../scan/deep-scan";
import type { Prospect } from "./places";

export type CheckStatus = "match" | "mismatch" | "missing" | "unknown";
export type ConsistencyCheck = { id: string; status: CheckStatus; label: string; evidence: string };

const SUFFIX = /\b(llc|l l c|inc|incorporated|corp|corporation|co|company|ltd|the)\b/g;
export const normalizeName = (s: string) => s.toLowerCase().replace(/['’]/g, "").replace(/&/g, " and ").replace(SUFFIX, " ").replace(/[^a-z0-9]+/g, " ").trim();

const STREET_ABBR: Array<[RegExp, string]> = [[/\bstreet\b/g, "st"], [/\bavenue\b/g, "ave"], [/\bboulevard\b/g, "blvd"], [/\broad\b/g, "rd"], [/\bdrive\b/g, "dr"], [/\blane\b/g, "ln"], [/\bcourt\b/g, "ct"], [/\bparkway\b/g, "pkwy"], [/\bhighway\b/g, "hwy"], [/\bplace\b/g, "pl"]];
export function normalizeStreet(s: string): string {
  let out = s.toLowerCase().replace(/[.,#]/g, " ");
  for (const [re, to] of STREET_ABBR) out = out.replace(re, to);
  return out.replace(/\s+/g, " ").trim();
}

/** "123 Main St, Bakersfield, CA 93301, USA" -> { street: "123 main st", zip: "93301" } */
export function splitGoogleAddress(address: string): { street: string; zip: string } {
  const parts = address.split(",");
  return { street: normalizeStreet(parts[0] ?? ""), zip: /\b\d{5}\b/.exec(address)?.[0] ?? "" };
}

const sameStreet = (a: string, b: string) => {
  const [na, ...ra] = a.split(" ");
  const [nb, ...rb] = b.split(" ");
  return Boolean(na) && na === nb && ra.length > 0 && rb.length > 0 && ra[0] === rb[0];
};

/**
 * Compares what Google lists for a business with what the business's own homepage says.
 * Only mismatches between two things we actually read count. Facebook, Yelp and other
 * directories are not read here, so this says nothing about them.
 */
export function checkConsistency(p: Prospect, scan: ScanReport | null): ConsistencyCheck[] {
  if (!scan || !scan.reachable || !scan.onPage) return [];
  const nap = scan.onPage.nap;
  const checks: ConsistencyCheck[] = [];

  const gPhone = normalizePhone(p.phone);
  if (!gPhone) checks.push({ id: "phone", status: "unknown", label: "Phone", evidence: "Google lists no phone number to compare." });
  else if (!nap.phones.length) checks.push({ id: "phone", status: "missing", label: "Phone", evidence: `Google lists ${p.phone}; no phone number was found on the homepage.` });
  else if (nap.phones.includes(gPhone)) checks.push({ id: "phone", status: "match", label: "Phone", evidence: `Homepage shows the same number as Google (${p.phone}).` });
  else checks.push({ id: "phone", status: "mismatch", label: "Phone", evidence: `Google lists ${p.phone}; homepage shows ${nap.phones.slice(0, 3).join(", ")}.` });

  if (nap.schemaPhone && gPhone && nap.schemaPhone !== gPhone) checks.push({ id: "schema-phone", status: "mismatch", label: "Structured-data phone", evidence: `Schema telephone is ${nap.schemaPhone}, Google lists ${p.phone}.` });

  const gName = normalizeName(p.name);
  const siteNames = [scan.onPage.title, nap.h1, nap.schemaName].filter(Boolean).map(normalizeName);
  if (!gName) checks.push({ id: "name", status: "unknown", label: "Business name", evidence: "No name to compare." });
  else if (siteNames.some((n) => n.includes(gName) || (n.length > 3 && gName.includes(n)))) checks.push({ id: "name", status: "match", label: "Business name", evidence: `Homepage title, heading or schema includes "${p.name}".` });
  else checks.push({ id: "name", status: "mismatch", label: "Business name", evidence: `Google lists "${p.name}"; homepage title is "${scan.onPage.title.slice(0, 80)}".` });

  const g = splitGoogleAddress(p.address);
  const siteStreets = [...nap.addresses, normalizeStreet(nap.schemaStreet)].filter(Boolean).map(normalizeStreet);
  if (!g.street || !/^\d/.test(g.street)) checks.push({ id: "address", status: "unknown", label: "Address", evidence: "Google lists no street address to compare." });
  else if (siteStreets.some((s) => sameStreet(g.street, s))) checks.push({ id: "address", status: "match", label: "Address", evidence: `Homepage shows the same street address as Google (${p.address.split(",")[0]}).` });
  else if (siteStreets.length) checks.push({ id: "address", status: "mismatch", label: "Address", evidence: `Google lists "${p.address.split(",")[0]}"; homepage shows "${siteStreets[0]}".` });
  else checks.push({ id: "address", status: "missing", label: "Address", evidence: `Google lists "${p.address.split(",")[0]}"; no street address was found on the homepage.` });

  return checks;
}
