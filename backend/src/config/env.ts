import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().default(8000),
  NODE_ENV: z.enum(["development", "production"]).default("development"),

  CORS_ORIGIN: z.url().default("http://localhost:5173"),

  DATABASE_URL: z
    .url()
    .refine((url) => url.startsWith("postgres://") || url.startsWith("postgresql://"), {
      message: "Must be a PostgreSQL connection string",
    }),

  GEMINI_API_KEY: z.string().nonempty(),
  GEMINI_MODEL: z.string().default("gemini-2.5-flash-lite"),

  REDIS_URL: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables", z.treeifyError(parsed.error));
  throw new Error("Invalid environment variables");
}

const env = parsed.data;

export default env;
