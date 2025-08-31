/**
 * API Route: /api/destinations/[id]
 *
 * DB: wanderly.destinations
 * Path param [id] = public_id (uuid)
 * Endpoints: GET one, PATCH, DELETE
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { prisma } from "@/server/db";
import { ok, badRequest, notFound, mapPgError } from "@/server/http";

/** Response DTO (matches list route) */
export interface DestinationDTO {
  id: string;
  name: string;
  location: string | null;
  description: string | null;
  category: string | null;
  images: string[] | null;
  avgCostIndex: string | null;
  bestSeason: unknown;
  createdAt: string;
  updatedAt: string;
}

/** Raw row shape returned from SQL */
type Row = {
  id: string;
  name: string;
  location: string | null;
  description: string | null;
  category: string | null;
  images: string[] | null;
  avgCostIndex: string | null;
  bestSeason: unknown;
  createdAt: Date;
  updatedAt: Date;
};

function toDTO(r: Row): DestinationDTO {
  return {
    id: r.id,
    name: r.name,
    location: r.location,
    description: r.description,
    category: r.category,
    images: r.images,
    avgCostIndex: r.avgCostIndex,
    bestSeason: r.bestSeason,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
}

/** Minimal UUID format check (DB enforces real ::uuid) */
function isUuidLike(s: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(s);
}

/** GET /api/destinations/:id — fetch one by public_id */
export async function GET(_: Request, { params }: { params: { id: string } }) {
  try {
    const id = params?.id;
    if (!id || !isUuidLike(id)) return badRequest("Invalid id format");

    const sql = `
      SELECT
        public_id::text                           AS "id",
        name, location, description, category, images,
        avg_cost_index                            AS "avgCostIndex",
        best_season                               AS "bestSeason",
        created_at                                AS "createdAt",
        updated_at                                AS "updatedAt"
      FROM wanderly.destinations
      WHERE public_id = $1::uuid
    `;
    const rows = await prisma.$queryRawUnsafe<Row[]>(sql, id);
    if (rows.length === 0) return notFound();
    return ok(toDTO(rows[0]));
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error("GET /api/destinations/:id error:", e);
    return mapPgError(e);
  }
}

/** PATCH body shape after validation */
interface PatchInput {
  name?: string;
  location?: string | null;
  description?: string | null;
  category?: string | null;
  images?: string[];                     // [] clears to empty array
  avgCostIndex?: string;                 // DB enum wanderly.cost_index_enum
  bestSeason?: Record<string, unknown>;  // jsonb
}

/** Manual validator for PATCH body */
function validatePatchBody(body: unknown): { ok: true; data: PatchInput } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Body must be a JSON object" };
  const b = body as Record<string, unknown>;
  const out: PatchInput = {};

  if ("name" in b) {
    if (typeof b.name !== "string" || b.name.trim().length === 0) return { ok: false, error: "name must be a non-empty string" };
    out.name = b.name;
  }
  if ("location" in b) {
    if (b.location !== null && typeof b.location !== "string") return { ok: false, error: "location must be a string or null" };
    out.location = (b.location as string | null) ?? null;
  }
  if ("description" in b) {
    if (b.description !== null && typeof b.description !== "string") return { ok: false, error: "description must be a string or null" };
    out.description = (b.description as string | null) ?? null;
  }
  if ("category" in b) {
    if (b.category !== null && typeof b.category !== "string") return { ok: false, error: "category must be a string or null" };
    out.category = (b.category as string | null) ?? null;
  }
  if ("images" in b) {
    if (!Array.isArray(b.images)) return { ok: false, error: "images must be an array of strings" };
    out.images = (b.images as unknown[]).map(String);
  }
  if ("avgCostIndex" in b) {
    if (b.avgCostIndex !== null && typeof b.avgCostIndex !== "string") return { ok: false, error: "avgCostIndex must be a string or null" };
    out.avgCostIndex = (b.avgCostIndex as string) ?? undefined;
  }
  if ("bestSeason" in b) {
    if (b.bestSeason !== null && typeof b.bestSeason !== "object") return { ok: false, error: "bestSeason must be an object or null" };
    out.bestSeason = (b.bestSeason as Record<string, unknown>) ?? {};
  }
  return { ok: true, data: out };
}

/** PATCH /api/destinations/:id — partial update by public_id (bumps updated_at) */
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const id = params?.id;
    if (!id || !isUuidLike(id)) return badRequest("Invalid id format");

    const ct = req.headers.get("content-type") ?? "";
    if (!ct.includes("application/json")) return badRequest('Content-Type must be "application/json"');

    let raw: unknown;
    try {
      raw = await req.json();
    } catch {
      return badRequest("Invalid JSON");
    }

    const v = validatePatchBody(raw);
    if (!v.ok) return badRequest(v.error);
    const body = v.data;

    const sets: string[] = [];
    const bind: unknown[] = [];

    if (body.name !== undefined)        { sets.push(`name = $${bind.length + 1}`);                 bind.push(body.name); }
    if (body.location !== undefined)    { sets.push(`location = $${bind.length + 1}`);             bind.push(body.location); }
    if (body.description !== undefined) { sets.push(`description = $${bind.length + 1}`);          bind.push(body.description); }
    if (body.category !== undefined)    { sets.push(`category = $${bind.length + 1}`);             bind.push(body.category); }

    if (body.images !== undefined) {
      if (body.images.length > 0) {
        const ph = body.images.map((_, i) => `$${bind.length + 1 + i}`).join(",");
        sets.push(`images = ARRAY[${ph}]::text[]`);
        bind.push(...body.images);
      } else {
        sets.push(`images = ARRAY[]::text[]`);
      }
    }

    if (body.avgCostIndex !== undefined) {
      sets.push(`avg_cost_index = $${bind.length + 1}::wanderly.cost_index_enum`);
      bind.push(body.avgCostIndex);
    }

    if (body.bestSeason !== undefined) {
      sets.push(`best_season = $${bind.length + 1}::jsonb`);
      bind.push(JSON.stringify(body.bestSeason));
    }

    // Always bump updated_at
    sets.push(`updated_at = now()`);

    if (sets.length === 1) return badRequest("No fields to update"); // only updated_at was added

    const sql = `
      UPDATE wanderly.destinations
         SET ${sets.join(", ")}
       WHERE public_id = $${bind.length + 1}::uuid
      RETURNING
        public_id::text                           AS "id",
        name, location, description, category, images,
        avg_cost_index                            AS "avgCostIndex",
        best_season                               AS "bestSeason",
        created_at                                AS "createdAt",
        updated_at                                AS "updatedAt"
    `;

    const updated = await prisma.$queryRawUnsafe<Row[]>(sql, ...bind, id);
    if (updated.length === 0) return notFound();
    return ok(toDTO(updated[0]));
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error("PATCH /api/destinations/:id error:", e);
    return mapPgError(e);
  }
}

/** DELETE /api/destinations/:id — delete by public_id */
export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  try {
    const id = params?.id;
    if (!id || !isUuidLike(id)) return badRequest("Invalid id format");

    const sql = `
      DELETE FROM wanderly.destinations
      WHERE public_id = $1::uuid
      RETURNING public_id::text AS "id"
    `;
    const del = await prisma.$queryRawUnsafe<Array<{ id: string }>>(sql, id);
    if (del.length === 0) return notFound();
    return ok({ success: true });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error("DELETE /api/destinations/:id error:", e);
    return mapPgError(e);
  }
}
