import { z } from "zod";

/** Core entity shared by UI ↔ API ↔ DB */
export const Destination = z.object({
  id: z.string().uuid(),
  name: z.string().min(2, "Name must be at least 2 characters"),
  country: z.string().min(2, "Country must be at least 2 characters"),
  imageUrl: z.string().url().optional(),
  tags: z.array(z.string()).default([]),
  createdAt: z.date().optional(), // optional when echoing from DB
  updatedAt: z.date().optional(),
});
export type Destination = z.infer<typeof Destination>;

/** Input for create */
export const CreateDestination = z.object({
  name: z.string().min(2),
  country: z.string().min(2),
  imageUrl: z.string().url().optional(),
  tags: z.array(z.string()).default([]),
});
export type CreateDestination = z.infer<typeof CreateDestination>;

/** Route params & helpers */
export const IdParam = z.object({ id: z.string().uuid() });
export type IdParam = z.infer<typeof IdParam>;

/** Standard API error shape (use everywhere) */
export const ApiError = z.object({
  error: z.string(),
  code: z.string().optional(),
  details: z.unknown().optional(),
});
export type ApiError = z.infer<typeof ApiError>;

/** Pagination envelope (if you add cursor later) */
export const Page = <T extends z.ZodTypeAny>(item: T) =>
  z.object({
    items: z.array(item),
    nextCursor: z.string().nullable().default(null),
  });