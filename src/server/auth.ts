import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { siteConfig } from "@/config/site";
import { MIN_PASSWORD } from "@/lib/validations/account";
import { getDb } from "./db";

const https = (host?: string) => (host ? [`https://${host}`] : []);

/** Preview deployments run on their own address, everything else on the site's. */
function baseUrl() {
  const { BETTER_AUTH_URL, VERCEL_ENV, VERCEL_URL } = process.env;
  if (BETTER_AUTH_URL) return BETTER_AUTH_URL;
  if (VERCEL_ENV === "preview" && VERCEL_URL) return `https://${VERCEL_URL}`;
  return siteConfig.url;
}

function createAuth() {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret || secret.length < 32)
    throw new Error("BETTER_AUTH_SECRET must have at least 32 characters");
  return betterAuth({
    appName: siteConfig.name,
    baseURL: baseUrl(),
    trustedOrigins: https(process.env.VERCEL_BRANCH_URL),
    secret,
    database: prismaAdapter(getDb(), { provider: "postgresql" }),
    emailAndPassword: { enabled: true, minPasswordLength: MIN_PASSWORD },
    user: {
      additionalFields: {
        // Never accepted from a request; see scripts/set-role.ts.
        role: { type: "string", defaultValue: "user", input: false },
      },
      deleteUser: { enabled: true },
    },
    rateLimit: {
      enabled: true,
      // Shared by every server instance, unlike the default in-memory count.
      storage: "database",
      window: 60,
      max: 100,
      customRules: {
        "/get-session": false,
        "/sign-in/email": { window: 60, max: 8 },
        "/sign-up/email": { window: 3600, max: 10 },
        "/change-password": { window: 60, max: 5 },
        "/delete-user": { window: 60, max: 5 },
      },
    },
    advanced: {
      ipAddress: {
        // Vercel overwrites these, so a visitor can't choose their own.
        ipAddressHeaders: ["x-vercel-forwarded-for", "x-forwarded-for"],
      },
    },
    telemetry: { enabled: false },
  });
}

let auth: ReturnType<typeof createAuth> | undefined;

/** Created on first use, so a build needs no secret. */
export function getAuth() {
  return (auth ??= createAuth());
}
