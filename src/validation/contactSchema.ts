import { z } from "zod";

// Empty strings become null for optional fields
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((v) => (v ? v : null));

export const contactSchema = z.object({
  first_name: z.string().trim().min(1, "first_name is required").max(100),
  last_name: z.string().trim().min(1, "last_name is required").max(100),
  email: z.string().trim().toLowerCase().email("email is invalid").max(255),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+()\-\s]{7,30}$/, "phone is invalid")
    .nullish()
    .transform((v) => (v ? v : null)),
  company: optionalText(150),
  notes: optionalText(5000),
});

export const idParamSchema = z.object({
  id: z.coerce
    .number({ invalid_type_error: "id must be a positive integer" })
    .int("id must be a positive integer")
    .positive("id must be a positive integer"),
});

export const listQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});
