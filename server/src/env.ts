import { z } from "zod";

const schema = z
  .object({
    ENABLE_BACKEND: z
      .string()
      .optional()
      .transform((val) => val === "true" || val === "1"),
    SITE_URL: z.string().url("SITE_URL must be a valid URL"),
    PORT: z
      .string()
      .optional()
      .transform((val) => (val ? Number(val) : 4000))
      .refine((val) => typeof val === "number" && !Number.isNaN(val), "PORT must be a number"),
    EVENT_LOG_PATH: z.string().optional(),
  })
  .transform((values) => ({
    ...values,
    ENABLE_BACKEND: values.ENABLE_BACKEND ?? false,
  }));

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const errors = parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("\n");
  throw new Error(`Invalid environment configuration:\n${errors}`);
}

export const env = parsed.data;
