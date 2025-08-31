/**
 * HTTP response helpers + Postgres error mapper
 *
 * Purpose:
 * - Provide consistent JSON response formatting across all route handlers.
 * - Wrap common status codes (200, 201, 400, 404, etc.) in small functions.
 * - Map common Postgres error codes into appropriate HTTP responses.
 *
 * Usage:
 *   import { ok, created, badRequest, notFound, mapPgError } from "@/server/http";
 *
 *   return ok(rows);
 *   return created(newRow);
 *   return notFound();
 *   return mapPgError(e);
 */

// --- Base JSON response builder ---

/** Builds a JSON Response object with the given status code, body, and headers. */
export function json(status: number, body: unknown, headers: HeadersInit = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

// --- Convenience wrappers for common statuses ---

/** 200 OK — Use for successful GET or general responses. */
export function ok(body: unknown) {
  return json(200, body);
}

/** 201 Created — Use when a resource is successfully created (e.g., POST). */
export function created(body: unknown) {
  return json(201, body);
}

/** 400 Bad Request — Use for invalid request payloads, params, or headers. */
export function badRequest(msg: string, details?: unknown) {
  return json(400, { error: msg, details });
}

/** 404 Not Found — Use when the requested resource does not exist. */
export function notFound(msg = "Not found") {
  return json(404, { error: msg });
}

/** 409 Conflict — Use for unique constraint violations or other conflicts. */
export function conflict(msg = "Conflict", details?: unknown) {
  return json(409, { error: msg, details });
}

/**
 * 422 Unprocessable Entity —
 * Use when input passes JSON parsing but fails semantic rules
 * (e.g., foreign key or check constraint violations).
 */
export function unprocessable(msg = "Unprocessable", details?: unknown) {
  return json(422, { error: msg, details });
}

/** 503 Service Unavailable — Use when a dependency (DB, cache) is offline. */
export function unavailable(msg = "Service unavailable") {
  return json(503, { error: msg });
}

/** 500 Internal Server Error — Use for unexpected, unmapped errors. */
export function fail(msg = "Internal server error", details?: unknown) {
  return json(500, { error: msg, details });
}

// --- Postgres error mapper ---

/**
 * Maps common Postgres error codes to appropriate HTTP responses.
 * Docs: https://www.postgresql.org/docs/current/errcodes-appendix.html
 *
 * - 23505 → Conflict (unique violation)
 * - 23503 → Unprocessable (foreign key violation)
 * - 23514 → Unprocessable (check constraint violation)
 * - 22P02 → Bad Request (invalid text representation, e.g., bad UUID)
 * - 08001 / 08006 / 57P01 → Unavailable (connection issues)
 */
export function mapPgError(e: unknown) {
  const err = e as { code?: string; message?: string };
  switch (err?.code) {
    case "23505": return conflict("Unique constraint violation");
    case "23503": return unprocessable("Foreign key constraint violation");
    case "23514": return unprocessable("Check constraint violation");
    case "22P02": return badRequest("Invalid input syntax");
    case "08001":
    case "08006":
    case "57P01": return unavailable("Database connection issue");
    default:      return fail(err?.message || "Database error");
  }
}
