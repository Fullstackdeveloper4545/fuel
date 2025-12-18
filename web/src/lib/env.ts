import { z } from "zod";

const booleanFromEnv = z
  .union([z.string(), z.boolean()])
  .optional()
  .transform((value) => value === "true" || value === "1" || value === true)
  .default(false);

const colorSchema = (fallback: string) =>
  z
    .string()
    .optional()
    .transform((val) => (val && val.trim()) || fallback)
    .refine(
      (val) =>
        /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(val) ||
        val.startsWith("var(") ||
        val.startsWith("rgb(") ||
        val.startsWith("hsl(") ||
        /^[a-zA-Z]+$/.test(val),
      { message: "Must be a CSS color (hex like #0ea5e9 or a CSS variable)" }
    );

const envSchema = z.object({
  SITE_NAME: z.string().optional().default("Fueal Demo"),
  SITE_URL: z.string().url("SITE_URL must be a valid URL").optional().default("http://localhost:3000"),
  BRAND_TAGLINE: z.string().optional().default("Fast on-site assistance when you need it."),
  SUPPORT_PHONE_DISPLAY: z.string().optional().default("000-000-0000"),
  SUPPORT_PHONE_TEL: z.string().optional().default("0000000000"),
  WHATSAPP_PHONE_E164: z.string().optional().default("+10000000000"),
  WHATSAPP_PREFILL_MESSAGE: z.string().optional().default("Hi team, I need assistance."),
  PRIMARY_COLOR: colorSchema("#0ea5e9"),
  SECONDARY_COLOR: colorSchema("#0f172a"),
  ACCENT_COLOR: colorSchema("#22d3ee"),
  BACKGROUND_COLOR: colorSchema("#0b0c10"),
  TEXT_COLOR: colorSchema("#e6edf3"),
  ENABLE_MAPS: booleanFromEnv,
  MAPS_QUERY: z.string().optional().default(""),
  ENABLE_GEOLOCATION: booleanFromEnv,
  LOGO_URL: z.string().optional().default(""),
  HERO_IMAGE_URL: z.string().optional().default(""),
  SERVICE_HOURS: z.string().optional().default("24/7 support"),
  SERVICE_AREAS: z.string().optional().default(""),
  FAQ_JSON: z
    .string()
    .optional()
    .transform((value, ctx) => {
      if (!value) return undefined;
      try {
        return JSON.parse(value);
      } catch (error) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "FAQ_JSON must be valid JSON (e.g. an array of FAQ objects)",
        });
        return z.NEVER;
      }
    }),
  ENABLE_BACKEND: booleanFromEnv,
  BACKEND_URL: z.string().url("BACKEND_URL must be a valid URL").optional(),
});

const parsed = envSchema
  .superRefine((value, ctx) => {
    if (value.ENABLE_BACKEND && !value.BACKEND_URL) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "BACKEND_URL is required when ENABLE_BACKEND is true",
        path: ["BACKEND_URL"],
      });
    }
  })
  .safeParse(process.env);

if (!parsed.success) {
  const formatted = parsed.error.format();
  const details = Object.entries(formatted)
    .filter(([key]) => key !== "_errors")
    .map(([key, val]) => `${key}: ${(val as { _errors: string[] })._errors.join(", ")}`)
    .join("\n");
  throw new Error(`Invalid environment configuration:\n${details}`);
}

const env = parsed.data;

export const appConfig = {
  site: {
    name: env.SITE_NAME,
    url: env.SITE_URL,
    tagline: env.BRAND_TAGLINE,
  },
  contact: {
    supportPhoneDisplay: env.SUPPORT_PHONE_DISPLAY.trim(),
    supportPhoneTel: env.SUPPORT_PHONE_TEL.trim(),
    whatsappPhoneE164: env.WHATSAPP_PHONE_E164.trim(),
    whatsappPrefillMessage: env.WHATSAPP_PREFILL_MESSAGE,
  },
  theme: {
    primaryColor: env.PRIMARY_COLOR,
    secondaryColor: env.SECONDARY_COLOR,
    accentColor: env.ACCENT_COLOR,
    backgroundColor: env.BACKGROUND_COLOR,
    textColor: env.TEXT_COLOR,
  },
  features: {
    enableMaps: env.ENABLE_MAPS,
    mapsQuery: env.MAPS_QUERY,
    enableGeolocation: env.ENABLE_GEOLOCATION,
  },
  assets: {
    logoUrl: env.LOGO_URL,
    heroImageUrl: env.HERO_IMAGE_URL,
  },
  operations: {
    serviceHours: env.SERVICE_HOURS,
    serviceAreas: env.SERVICE_AREAS,
  },
  faq: env.FAQ_JSON,
  backend: {
    enabled: env.ENABLE_BACKEND,
    url: env.BACKEND_URL,
  },
} as const;

export type AppConfig = typeof appConfig;
