/**
 * API Route: /api/destinations
 *
 * DB table: wanderly.destinations (snake_case)
 * Exposed ID: public_id (uuid) → returned as "id" (string)
 * Endpoints:
 * - GET  → list all (latest first)
 * - POST → create one (ARRAY + JSONB + enum casts handled)
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { prisma } from "@/server/db";
import { ok, created, badRequest, mapPgError } from "@/server/http";

/** JSON shape returned by this route */
export interface DestinationDTO {
  id: string;
  name: string;
  location: string | null;
  description: string | null;
  category: string | null;
  images: string[] | null;
  avgCostIndex: string | null;
  bestSeason: unknown;
  createdAt: string; // serialize dates as ISO strings
  updatedAt: string;
}

/** Internal parsed input (after validation) */
interface CreateInput {
  name: string;
  location?: string;
  description?: string;
  category?: string;
  images: string[];
  avgCostIndex?: string;
  bestSeason: Record<string, unknown>;
}

/** Minimal manual validation instead of Zod (temporary) */
function validateCreateBody(body: unknown): { ok: true; data: CreateInput } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Body must be a JSON object" };
  const b = body as Record<string, unknown>;

  const name = typeof b.name === "string" ? b.name.trim() : "";
  if (name.length < 1) return { ok: false, error: "name is required" };

  const location = typeof b.location === "string" ? b.location : undefined;
  const description = typeof b.description === "string" ? b.description : undefined;
  const category = typeof b.category === "string" ? b.category : undefined;

  const images: string[] = Array.isArray(b.images) ? b.images.map(String) : [];

  const avgCostIndex = typeof b.avgCostIndex === "string" ? b.avgCostIndex : undefined;

  const bestSeason =
    b.bestSeason && typeof b.bestSeason === "object" ? (b.bestSeason as Record<string, unknown>) : {};

  return {
    ok: true,
    data: { name, location, description, category, images, avgCostIndex, bestSeason },
  };
}

/**
 * GET /api/destinations
 * Returns latest-first list; casts to a JSON-serializable DTO.
 */
export async function GET() {
  try {
    // Pull raw rows with JS Date; cast BIGINT/UUID appropriately in SQL
    const rows = await prisma.$queryRaw<
      Array<{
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
      }>
    >`
      SELECT
        public_id::text                           AS "id",
        name,
        location,
        description,
        category,
        images,
        avg_cost_index                            AS "avgCostIndex",
        best_season                               AS "bestSeason",
        created_at                                AS "createdAt",
        updated_at                                AS "updatedAt"
      FROM wanderly.destinations
      ORDER BY created_at DESC
    `;

    // Convert Date → ISO string to avoid BigInt/Date serialization issues
    const dto: DestinationDTO[] = rows.map((r) => ({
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
    }));

    return ok(dto);
  } catch (e) {
    // If your linter dislikes console, you can remove this or add a rule override
    // eslint-disable-next-line no-console
    console.error("GET /api/destinations error:", e);
    return mapPgError(e);
  }
}

/**
 * POST /api/destinations
 * Body:
 * {
 *   name: string,
 *   location?: string,
 *   description?: string,
 *   category?: string,
 *   images?: string[],
 *   avgCostIndex?: string,   // DB enum wanderly.cost_index_enum
 *   bestSeason?: object      // stored as jsonb
 * }
 */
export async function POST(req: Request) {
  try {
    // Content-Type check
    const ct = req.headers.get("content-type") ?? "";
    if (!ct.includes("application/json")) {
      return badRequest('Content-Type must be "application/json"');
    }

    // Parse JSON safely
    let bodyUnknown: unknown;
    try {
      bodyUnknown = await req.json();
    } catch {
      return badRequest("Invalid JSON");
    }

    // Validate (manual)
    const v = validateCreateBody(bodyUnknown);
    if (!v.ok) return badRequest(v.error);
    const input = v.data;

    // Build parameter list (name/location/description/category)
    const params: unknown[] = [
      input.name,
      input.location ?? null,
      input.description ?? null,
      input.category ?? null,
    ];

    // images → ARRAY[$n,...]::text[]  or  ARRAY[]::text[]
    let imagesSQL = `ARRAY[]::text[]`;
    if (input.images.length > 0) {
      const ph = input.images.map((_, i) => `$${params.length + 1 + i}`).join(",");
      imagesSQL = `ARRAY[${ph}]::text[]`;
      params.push(...input.images);
    }

    // avg_cost_index → enum cast or NULL
    let avgIdxSQL = `NULL`;
    if (typeof input.avgCostIndex === "string") {
      avgIdxSQL = `$${params.length + 1}::wanderly.cost_index_enum`;
      params.push(input.avgCostIndex);
    }

    // best_season → ::jsonb
    const bestJSON = JSON.stringify(input.bestSeason);
    const bestSQL = `$${params.length + 1}::jsonb`;
    params.push(bestJSON);

    const sql = `
      INSERT INTO wanderly.destinations
        (name, location, description, category, images, avg_cost_index, best_season)
      VALUES
        ($1, $2, $3, $4, ${imagesSQL}, ${avgIdxSQL}, ${bestSQL})
      RETURNING
        public_id::text                           AS "id",
        name, location, description, category, images,
        avg_cost_index                            AS "avgCostIndex",
        best_season                               AS "bestSeason",
        created_at                                AS "createdAt",
        updated_at                                AS "updatedAt"
    `;

    // prisma.$queryRawUnsafe is appropriate because we build the SQL text for dynamic arrays,
    // but all values are still bind parameters in `params`.
    const insertedRows = await prisma.$queryRawUnsafe<
      Array<{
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
      }>
    >(sql, ...(params as [])); // assert tuple to satisfy the generic

    const r = insertedRows[0];

    const dto: DestinationDTO = {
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

    return created(dto);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error("POST /api/destinations error:", e);
    return mapPgError(e);
  }
}
