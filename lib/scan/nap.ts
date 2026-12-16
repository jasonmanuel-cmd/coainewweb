/** Name, address and phone facts read from a page. Pure: no network. */

export type NapFacts = {
  schemaName: string;
  schemaPhone: string;
  schemaStreet: string;
  schemaPostal: string;
  h1: string;
  /** Normalized 10-digit numbers from tel: links, JSON-LD and visible text. */
  phones: string[];
  /** Street-looking strings found in visible text, lowercased. */
  addresses: string[];
  zips: string[];
};

export function normalizePhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  return digits.length >= 10 ? digits.slice(-10) : "";
}

const STREET = /\b\d{1,6}\s+(?:(?=[a-z0-9.]*[a-z])[a-z0-9.]+\s+){0,4}?(?:st|street|ave|avenue|blvd|boulevard|rd|road|dr|drive|ln|lane|way|ct|court|pkwy|parkway|hwy|highway|pl|place|cir|circle)\b\.?/gi;
const PHONE = /(?:\+?1[\s.-]?)?\(?\b\d{3}\)?[\s.-]?\d{3}[\s.-]\d{4}\b/g;

type Node = Record<string, unknown>;

function flatten(nodes: unknown[]): Node[] {
  const out: Node[] = [];
  const walk = (n: unknown) => {
    if (Array.isArray(n)) return n.forEach(walk);
    if (!n || typeof n !== "object") return;
    out.push(n as Node);
    const g = (n as Node)["@graph"];
    if (g) walk(g);
  };
  nodes.forEach(walk);
  return out;
}

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

export function extractNap(html: string, jsonLd: unknown[], visibleText: string): NapFacts {
  const biz = flatten(jsonLd).find((n) => {
    const t = n["@type"];
    return (Array.isArray(t) ? t : [t]).some((x) => typeof x === "string" && /LocalBusiness|Organization|Contractor|Plumber|Electrician|Roofing|HVAC|Dentist|Attorney|Restaurant|Store|Professional|Home|Medical|Salon|Gym|Auto/i.test(x));
  });
  const addr = (biz?.address && typeof biz.address === "object" ? biz.address : {}) as Node;
  const schemaPhone = normalizePhone(str(biz?.telephone));
  const tel = [...html.matchAll(/href=["']tel:([^"']+)["']/gi)].map((m) => normalizePhone(m[1]));
  const inText = (visibleText.match(PHONE) ?? []).map(normalizePhone);
  // Phone numbers are removed first so their digits cannot be mistaken for a street number.
  const text = visibleText.replace(PHONE, " ").replace(/\s+/g, " ");
  return {
    schemaName: str(biz?.name),
    schemaPhone,
    schemaStreet: str(addr.streetAddress),
    schemaPostal: str(addr.postalCode),
    h1: (/<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html)?.[1] ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
    phones: [...new Set([schemaPhone, ...tel, ...inText].filter(Boolean))].slice(0, 10),
    addresses: [...new Set((text.match(STREET) ?? []).map((a) => a.toLowerCase().replace(/\s+/g, " ").replace(/\.$/, "")))].slice(0, 8),
    zips: [...new Set(text.match(/\b9\d{4}\b|\b\d{5}\b/g) ?? [])].slice(0, 8)
  };
}
