import { PublicError } from "../public-error";

export type WebsiteKind = "none" | "social" | "own";

export type Prospect = {
  placeId: string;
  name: string;
  address: string;
  phone: string;
  website: string;
  websiteKind: WebsiteKind;
  rating: number | null;
  reviewCount: number;
  mapsUrl: string;
  status: string;
};

const SOCIAL_DOMAINS = ["facebook.com", "instagram.com", "yelp.com", "linktr.ee", "tiktok.com", "nextdoor.com", "youtube.com", "x.com", "twitter.com", "linkedin.com", "business.site", "mapquest.com", "yellowpages.com", "angi.com", "thumbtack.com", "homeadvisor.com"];

/** A "website" that is really a social page or directory listing is not an owned site. */
export function classifyWebsite(url: string): WebsiteKind {
  if (!url) return "none";
  try {
    const host = new URL(url).hostname.toLowerCase();
    return SOCIAL_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`)) ? "social" : "own";
  } catch {
    return "none";
  }
}

type RawPlace = {
  id?: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  nationalPhoneNumber?: string;
  websiteUri?: string;
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  businessStatus?: string;
};

export function normalizePlace(raw: RawPlace): Prospect | null {
  if (!raw.id || !raw.displayName?.text) return null;
  const website = raw.websiteUri ?? "";
  return {
    placeId: raw.id,
    name: raw.displayName.text,
    address: raw.formattedAddress ?? "",
    phone: raw.nationalPhoneNumber ?? "",
    website,
    websiteKind: classifyWebsite(website),
    rating: typeof raw.rating === "number" ? raw.rating : null,
    reviewCount: raw.userRatingCount ?? 0,
    mapsUrl: raw.googleMapsUri ?? "",
    status: raw.businessStatus ?? "OPERATIONAL"
  };
}

const FIELD_MASK = ["places.id", "places.displayName", "places.formattedAddress", "places.nationalPhoneNumber", "places.websiteUri", "places.rating", "places.userRatingCount", "places.googleMapsUri", "places.businessStatus"].join(",");

/**
 * Google Places API (New) text search: official, licensed data. Needs GOOGLE_PLACES_API_KEY
 * (billing enabled on the Google Cloud project). Read-only: it never contacts a business.
 */
export async function searchPlaces(textQuery: string, pageSize = 20): Promise<Prospect[]> {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) throw new PublicError("Business search is not set up yet: add GOOGLE_PLACES_API_KEY.", 503);
  let res: Response;
  try {
    res = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key, "x-goog-fieldmask": FIELD_MASK },
      body: JSON.stringify({ textQuery, pageSize: Math.min(20, Math.max(1, pageSize)) }),
      signal: AbortSignal.timeout(12_000)
    });
  } catch {
    throw new PublicError("Google Places could not be reached. Try again.", 502);
  }
  if (!res.ok) throw new PublicError(`Google Places returned ${res.status}. Check the API key and billing.`, 502);
  const body = (await res.json().catch(() => ({}))) as { places?: RawPlace[] };
  return (body.places ?? []).map(normalizePlace).filter((p): p is Prospect => p !== null);
}
