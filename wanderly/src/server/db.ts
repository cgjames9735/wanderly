/**
 * Prisma Client singleton.
 *
 * Purpose:
 * - Creates and reuses a single PrismaClient instance across the app.
 * - Prevents "too many client instances" errors during hot reload in dev.
 * - Handles all direct communication with the Postgres database.
 *
 * Import this `prisma` object anywhere you need to query the DB.
 */
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
