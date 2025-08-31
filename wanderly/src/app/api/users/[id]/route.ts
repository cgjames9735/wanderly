export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { prisma } from "@/server/db";
import { ok, badRequest, mapPgError } from "@/server/http";
import { z } from "zod";

/** JSON shape returned by this route */
export interface UserDTO {
  id: string;                // user_id (UUID)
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
  lastIp: string | null;      // inet as string
}

const UUID = z.string().uuid("Invalid user id");

const PatchUser = z.object({
  userName: z.string().min(1).optional(),
  email: z.string().email().optional(),
  passwordHash: z.string().min(8).optional(),
  preferences: z.record(z.string(), z.unknown()).optional(),
  firstName: z.string().optional().nullable(),
  lastName: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
  provider: z.string().optional().nullable(),
  providerId: z.string().optional().nullable(),
  updatedBy: z.string().optional().nullable(),
  lastLoginAt: z.string().datetime().optional().nullable(),
  lastIp: z.string().optional().nullable(),
});

const toDTO = (r: {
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
}): UserDTO => ({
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
});

// ---------- GET /api/users/[id] ----------
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    const id = UUID.parse(params.id);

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
      SELECT
        user_id::text     AS "id",
        user_name         AS "userName",
        email             AS "email",
        preferences       AS "preferences",
        first_name        AS "firstName",
        last_name         AS "lastName",
        is_active         AS "isActive",
        provider          AS "provider",
        provider_id       AS "providerId",
        created_at        AS "createdAt",
        created_by        AS "createdBy",
        updated_at        AS "updatedAt",
        updated_by        AS "updatedBy",
        last_login_at     AS "lastLoginAt",
        last_ip::text     AS "lastIp"
      FROM wanderly.users
      WHERE user_id = ${id}::uuid
      LIMIT 1
    `;

    if (!rows[0]) return ok(null, 404);
    return ok(toDTO(rows[0]));
  } catch (err) {
    return mapPgError(err);
  }
}

// ---------- PATCH /api/users/[id] ----------
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const id = UUID.parse(params.id);

    const body = await req.json().catch(() => ({}));
    const parsed = PatchUser.safeParse(body);
    if (!parsed.success) {
      return badRequest("Invalid request body", parsed.error.flatten());
    }
    const d = parsed.data;

    // Build a partial SET list with only provided fields.
    const sets: string[] = [];
    const vals: any[] = [];

    const push = (sqlFragment: string, val: any) => {
      sets.push(sqlFragment);
      vals.push(val);
    };

    if (d.userName !== undefined) push(`user_name = $${vals.length + 1}`, d.userName);
    if (d.email !== undefined) push(`email = $${vals.length + 1}`, d.email);
    if (d.passwordHash !== undefined) push(`password_hash = $${vals.length + 1}`, d.passwordHash);
    if (d.preferences !== undefined) push(`preferences = $${vals.length + 1}::jsonb`, d.preferences);
    if (d.firstName !== undefined) push(`first_name = $${vals.length + 1}`, d.firstName);
    if (d.lastName !== undefined) push(`last_name = $${vals.length + 1}`, d.lastName);
    if (d.isActive !== undefined) push(`is_active = $${vals.length + 1}`, d.isActive);
    if (d.provider !== undefined) push(`provider = $${vals.length + 1}`, d.provider);
    if (d.providerId !== undefined) push(`provider_id = $${vals.length + 1}`, d.providerId);
    if (d.updatedBy !== undefined) push(`updated_by = $${vals.length + 1}`, d.updatedBy);
    if (d.lastLoginAt !== undefined)
      push(`last_login_at = $${vals.length + 1}`, d.lastLoginAt ? new Date(d.lastLoginAt) : null);
    if (d.lastIp !== undefined) push(`last_ip = $${vals.length + 1}`, d.lastIp);

    if (sets.length === 0) return badRequest("No fields to update");

    // Compose parameterized UPDATE safely
    const sql = `
      UPDATE wanderly.users
      SET ${sets.join(", ")}
      WHERE user_id = $${vals.length + 1}::uuid
      RETURNING
        user_id::text     AS "id",
        user_name         AS "userName",
        email             AS "email",
        preferences       AS "preferences",
        first_name        AS "firstName",
        last_name         AS "lastName",
        is_active         AS "isActive",
        provider          AS "provider",
        provider_id       AS "providerId",
        created_at        AS "createdAt",
        created_by        AS "createdBy",
        updated_at        AS "updatedAt",
        updated_by        AS "updatedBy",
        last_login_at     AS "lastLoginAt",
        last_ip::text     AS "lastIp"
    `;

    // Use $executeRaw? No, we need RETURNING rows -> $queryRawUnsafe with parameters.
    const rows = await prisma.$queryRawUnsafe<UserDTO[]>(
      sql,
      ...vals,
      id
    ) as any;

    if (!rows[0]) return ok(null, 404);

    // Convert Date fields to ISO
    const r = rows[0] as any;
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
      createdAt: new Date(r.createdAt).toISOString(),
      createdBy: r.createdBy,
      updatedAt: new Date(r.updatedAt).toISOString(),
      updatedBy: r.updatedBy,
      lastLoginAt: r.lastLoginAt ? new Date(r.lastLoginAt).toISOString() : null,
      lastIp: r.lastIp,
    };

    return ok(dto);
  } catch (err) {
    return mapPgError(err);
  }
}

// ---------- DELETE /api/users/[id] ----------
export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const id = UUID.parse(params.id);

    const result = await prisma.$executeRawUnsafe(
      `DELETE FROM wanderly.users WHERE user_id = $1::uuid`,
      id
    );

    // $executeRaw returns number of rows affected in some drivers; Prisma returns count in result for PG.
    // If you prefer, you can check existence first with a SELECT.
    if (result === 0) return ok(null, 404);

    return ok({ deleted: true });
  } catch (err) {
    return mapPgError(err);
  }
}
