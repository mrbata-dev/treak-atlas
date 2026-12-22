import { z } from "zod";

const envSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
  /** From Google Search Console, "HTML tag" method: the content value only. */
  GOOGLE_SITE_VERIFICATION: z.string().min(1).optional(),
});

export type Env = z.infer<typeof envSchema>;

/** Throws at startup with the names of invalid variables, never their values. */
export function parseEnv(input: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(input);
  if (!result.success) {
    const names = result.error.issues.map((issue) => issue.path.join("."));
    throw new Error(`Invalid environment variables: ${names.join(", ")}`);
  }
  return result.data;
}

// Vercel sets this to the production domain, without the protocol.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

// NEXT_PUBLIC_ variables are inlined at build time, so each is named in full.
export const env = parseEnv({
  GOOGLE_SITE_VERIFICATION: process.env.GOOGLE_SITE_VERIFICATION || undefined,
  NEXT_PUBLIC_SITE_URL:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (vercelHost ? `https://${vercelHost}` : undefined),
});
