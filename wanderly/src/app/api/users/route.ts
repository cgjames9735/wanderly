/**
 * API Route: /api/users
 *
 * DB table: wanderly.users (snake_case)
 * Exposed ID: user_id (uuid) → returned as "id" (string)
 * Endpoints:
 * - GET  → list all (latest first)
 * - POST → create one (JSONB handling + nullable columns)
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { prisma } from "@/server/db";
import { ok, created, badRequest, mapPgError } from "@/server/http";

/** JSON shape returned by this route */
export interface UserDTO {
  id: string;                // user_id
  userName: string;
  email: string;
  preferences: unknown;      // jsonb
  firstName: string | null;
  lastName: string | null;
  isActive: boolean;
  provider: string | null;
  providerId: string | null;
  createdAt: string;         // ISO
  createdBy: string | null;
  updatedAt: string;         // ISO
  updatedBy: string | null;
  lastLoginAt: string | null; // ISO
  lastIp: string | null;      // inet → string
}

/** Internal parsed input (after validation) */
interface CreateInput {
  userName: string;
  email: string;
  passwordHash: string;
  preferences: Record<string, unknown>;
  firstName?: string;
  lastName?: string;
  isActive: boolean;
  provider?: string | null;
  providerId?: string | null;
  createdBy?: string | null;
  updatedBy?: string | null;
  // Optionally allow system-provided lastLoginAt/lastIp on create (usually null)
  lastLoginAt?: Date | null;
  lastIp?: string | null;
}

/** Minimal manual validation to mirror destinations route */
function validateCreateBody(body: unknown): { ok: true; data: CreateInput } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Body must be a JSON object" };
  const b = body as Record<string, unknown>;

  // userName
  const userName = b.userName;
  if (typeof userName !== "string" || userName.trim().length === 0) {
    return { ok: false, error: "userName is required" };
  }

  // email (basic check, DB unique constraint will enforce uniqueness)
  const email = b.email;
  if (typeof email !== "string" || !email.includes("@")) {
    return { ok: false, error: "email must be a valid email" };
  }

  // passwordHash (we accept any non-empty string; hash format is app-level concern)
  const passwordHash = b.passwordHash;
  if (typeof passwordHash !== "string" || passwordHash.length < 8) {
    return { ok: false, error: "passwordHash must be provided (hashed) and at least 8 chars" };
  }

  // preferences (jsonb)
  const preferencesRaw = b.preferences ?? {};
  if (typeof preferencesRaw !== "object" || preferencesRaw === null || Array.isArray(preferencesRaw)) {
    return { ok: false, error: "preferences must be an object" };
  }
  const preferences = preferencesRaw as Record<string, unknown>;

  // nullable/optional strings
  const firstName = typeof b.firstName === "string" ? b.firstName : undefined;
  const lastName = typeof b.lastName === "string" ? b.lastName : undefined;

  // isActive
  const isActive = typeof b.isActive === "boolean" ? b.isActive : true;

  // provider / providerId (nullable)
  const provider = b.provider === null ? null : (typeof b.provider === "string" ? b.provider : undefined);
  const providerId = b.providerId === null ? null : (typeof b.providerId === "string" ? b.providerId : undefined);

  // audit fields (nullable)
  const createdBy = b.createdBy === null ? null : (typeof b.createdBy === "string" ? b.createdBy : undefined);
  const updatedBy = b.updatedBy === null ? null : (typeof b.updatedBy === "string" ? b.updatedBy : undefined);

  // optional system fields
  let lastLoginAt: Date | null | undefined = undefined;
  if (b.lastLoginAt !== undefined && b.lastLoginAt !== null) {
    if (typeof b.lastLoginAt !== "string" || isNaN(Date.parse(b.lastLoginAt))) {
      return { ok: false, error: "lastLoginAt must be an ISO datetime string or null" };
    }
    lastLoginAt = new Date(b.lastLoginAt);
  } else if (b.lastLoginAt === null) {
    lastLoginAt = null;
  }

  let lastIp: string | null | undefined = undefined;
  if (b.lastIp !== undefined && b.lastIp !== null) {
    if (typeof b.lastIp !== "string") {
      return { ok: false, error: "lastIp must be a string or null" };
    }
    lastIp = b.lastIp;
  } else if (b.lastIp === null) {
    lastIp = null;
  }

  return {
    ok: true,
    data: {
      userName: userName.trim(),
      email: email.trim(),
      passwordHash,
      preferences,
      firstName,
      lastName,
      isActive,
      provider,
      providerId,
      createdBy,
      updatedBy,
      lastLoginAt,
      lastIp,
    },
  };
}

/**
 * GET /api/users
 * Returns latest-first list; casts to a JSON-serializable DTO.
 */
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);

    const q = (url.searchParams.get("q") || "").trim();
    const email = (url.searchParams.get("email") || "").trim();
    const userName = (url.searchParams.get("userName") || "").trim();
    const firstName = (url.searchParams.get("firstName") || "").trim();
    const lastName = (url.searchParams.get("lastName") || "").trim();
    const isActiveParam = url.searchParams.get("isActive");

    const limit = Math.min(Math.max(parseInt(url.searchParams.get("limit") || "25", 10), 1), 100);
    const offset = Math.max(parseInt(url.searchParams.get("offset") || "0", 10), 0);

    // Build WHERE
    const params: any[] = [];
    const whereParts: string[] = [];

    // Exact filters (override q)
    const hasExact =
      !!email || !!userName || !!firstName || !!lastName || isActiveParam !== null;

    if (email) {
      params.push(email);
      whereParts.push(`email = $${params.length}`);
    }
    if (userName) {
      params.push(userName);
      whereParts.push(`user_name = $${params.length}`);
    }
    if (firstName) {
      params.push(firstName);
      whereParts.push(`first_name = $${params.length}`);
    }
    if (lastName) {
      params.push(lastName);
      whereParts.push(`last_name = $${params.length}`);
    }
    if (isActiveParam !== null) {
      // Accept "true"/"false" (case-insensitive)
      const boolVal =
        isActiveParam.toLowerCase() === "true"
          ? true
          : isActiveParam.toLowerCase() === "false"
          ? false
          : null;
      if (boolVal === null) {
        return badRequest('isActive must be "true" or "false"');
      }
      params.push(boolVal);
      whereParts.push(`is_active = $${params.length}`);
    }

    // Fuzzy q only if no exact filters provided
    if (!hasExact && q) {
      params.push(`%${q.toLowerCase()}%`);
      const ph = `$${params.length}`;
      whereParts.push(`
        (
          lower(email) LIKE ${ph}
          OR lower(user_name) LIKE ${ph}
          OR lower(coalesce(first_name,'')) LIKE ${ph}
          OR lower(coalesce(last_name,'')) LIKE ${ph}
        )
      `);
    }

    const whereSql = whereParts.length ? `WHERE ${whereParts.join(" AND ")}` : "";

    // Limit/offset placeholders
    params.push(limit, offset);
    const limitPh = `$${params.length - 1}`;
    const offsetPh = `$${params.length}`;

    const sql = `
      SELECT
        user_id::text  AS "id",
        user_name      AS "userName",
        email          AS "email",
        preferences    AS "preferences",
        first_name     AS "firstName",
        last_name      AS "lastName",
        is_active      AS "isActive",
        provider       AS "provider",
        provider_id    AS "providerId",
        created_at     AS "createdAt",
        created_by     AS "createdBy",
        updated_at     AS "updatedAt",
        updated_by     AS "updatedBy",
        last_login_at  AS "lastLoginAt",
        last_ip::text  AS "lastIp"
      FROM wanderly.users
      ${whereSql}
      ORDER BY created_at DESC
      LIMIT ${limitPh} OFFSET ${offsetPh}
    `;

    const rows = await prisma.$queryRawUnsafe<any[]>(sql, ...params);

    const dto = rows.map((r) => ({
      ...r,
      createdAt: new Date(r.createdAt).toISOString(),
      updatedAt: new Date(r.updatedAt).toISOString(),
      lastLoginAt: r.lastLoginAt ? new Date(r.lastLoginAt).toISOString() : null,
    }));

    return ok(dto);
  } catch (e) {
    console.error("GET /api/users error:", e);
    return mapPgError(e);
  }
}

/**
 * POST /api/users
 * Body:
 * {
 *   userName: string,
 *   email: string,
 *   passwordHash: string,    // hashed
 *   preferences?: object,    // json object
 *   firstName?: string,
 *   lastName?: string,
 *   isActive?: boolean,
 *   provider?: string|null,
 *   providerId?: string|null,
 *   createdBy?: string|null,
 *   updatedBy?: string|null,
 *   lastLoginAt?: string|null, // ISO
 *   lastIp?: string|null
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

    // Validate (manual, to mirror your destinations route)
    const v = validateCreateBody(bodyUnknown);
    if (!v.ok) return badRequest(v.error);
    const data = v.data;

    // Build INSERT with proper casts and defaults
    // Use prisma.$queryRaw to keep symmetry with your destinations route.
    const rows = await prisma.$queryRaw<
      Array<{
        id: string;
        userName: string;
        email: string;
        preferences: unknown;
        firstName: string | null;
        lastName: string | null;
        isActive: boolean;
        provider: string | null;
        providerId: string | null;
        createdAt: Date;
        createdBy: string | null;
        updatedAt: Date;
        updatedBy: string | null;
        lastLoginAt: Date | null;
        lastIp: string | null;
      }>
    >`
      INSERT INTO wanderly.users
        (user_name, email, password_hash, preferences, first_name, last_name, is_active,
         provider, provider_id, created_by, updated_by, last_login_at, last_ip)
      VALUES
        (
          ${data.userName},
          ${data.email},
          ${data.passwordHash},
          ${data.preferences}::jsonb,
          ${data.firstName ?? null},
          ${data.lastName ?? null},
          ${data.isActive},
          ${data.provider ?? null},
          ${data.providerId ?? null},
          ${data.createdBy ?? null},
          ${data.updatedBy ?? null},
          ${data.lastLoginAt ?? null},
          ${data.lastIp ?? null}
        )
      RETURNING
        user_id::text                      AS "id",
        user_name                          AS "userName",
        email                              AS "email",
        preferences                        AS "preferences",
        first_name                         AS "firstName",
        last_name                          AS "lastName",
        is_active                          AS "isActive",
        provider                           AS "provider",
        provider_id                        AS "providerId",
        created_at                         AS "createdAt",
        created_by                         AS "createdBy",
        updated_at                         AS "updatedAt",
        updated_by                         AS "updatedBy",
        last_login_at                      AS "lastLoginAt",
        last_ip::text                      AS "lastIp"
    `;

    const r = rows[0];
    const dto: UserDTO = {
      id: r.id,
      userName: r.userName,
      email: r.email,
      preferences: r.preferences,
      firstName: r.firstName,
      lastName: r.lastName,
      isActive: r.isActive,
      provider: r.provider,
      providerId: r.providerId,
      createdAt: r.createdAt.toISOString(),
      createdBy: r.createdBy,
      updatedAt: r.updatedAt.toISOString(),
      updatedBy: r.updatedBy,
      lastLoginAt: r.lastLoginAt ? r.lastLoginAt.toISOString() : null,
      lastIp: r.lastIp,
    };

    return created(dto);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error("POST /api/users error:", e);
    return mapPgError(e);
  }
}
