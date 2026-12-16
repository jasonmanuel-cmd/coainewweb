import { z } from "zod";
import { requireHqOwner } from "@/lib/crm/auth";
import { listProspects, PROSPECT_STATUSES, saveProspect, updateProspect } from "@/lib/crm/prospect-store";
import { crmError, privateJson } from "@/lib/crm/response";
import { PublicError } from "@/lib/public-error";
import { hasJsonContentType, isSameSiteRequest } from "@/lib/security/request-guards";

const text = (max: number) => z.string().trim().max(max);
const saveSchema = z.object({
  place_id: text(200).min(1),
  name: text(200).min(1),
  address: text(300).default(""),
  phone: text(40).default(""),
  website: text(500).default(""),
  score: z.number().int().min(0).max(100),
  reasons: z.array(z.record(z.string(), z.unknown())).max(30).default([]),
  consistency: z.array(z.record(z.string(), z.unknown())).max(10).default([]),
  suggested_offers: z.array(z.enum(["presence", "missed-call"])).max(3).default([])
});
const patchSchema = z.object({ place_id: text(200).min(1), status: z.enum(PROSPECT_STATUSES), notes: text(10000).default("") });

async function guard(request: Request, write: boolean) {
  if (write) {
    if (!hasJsonContentType(request)) throw new PublicError("Unsupported content type.", 415);
    if (!isSameSiteRequest(request)) throw new PublicError("Forbidden", 403);
  }
  await requireHqOwner();
}

function parse<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (!result.success) throw new PublicError("Those prospect details were not valid.");
  return result.data;
}

/** Owner-only. Saved prospects are never leads and nothing here contacts anyone. */
export async function GET(request: Request) {
  try {
    await guard(request, false);
    return privateJson({ prospects: await listProspects() });
  } catch (error) {
    return crmError(error);
  }
}

export async function POST(request: Request) {
  try {
    await guard(request, true);
    return privateJson({ prospect: await saveProspect(parse(saveSchema, await request.json().catch(() => null))) });
  } catch (error) {
    return crmError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    await guard(request, true);
    const body = parse(patchSchema, await request.json().catch(() => null));
    if (!(await updateProspect(body.place_id, { status: body.status, notes: body.notes }))) throw new PublicError("That prospect was not found.", 404);
    return privateJson({ ok: true });
  } catch (error) {
    return crmError(error);
  }
}
