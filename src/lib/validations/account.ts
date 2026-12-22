import { z } from "zod";

export const MIN_PASSWORD = 8;

/** Only paths on this site, so a crafted link can't send people elsewhere. */
export function safeReturnPath(value: unknown, fallback = "/account") {
  if (typeof value !== "string" || !value.startsWith("/")) return fallback;
  const origin = "https://internal.invalid";
  if (!URL.canParse(value, origin)) return fallback;
  const url = new URL(value, origin);
  if (url.origin !== origin) return fallback;
  const path = url.pathname + url.search + url.hash;
  return path.startsWith("//") ? fallback : path;
}

export const signInHref = (returnTo: string) =>
  `/sign-in?next=${encodeURIComponent(returnTo)}`;

export const savedItemSchema = z.object({
  kind: z.enum(["hike", "destination"]),
  slug: z
    .string()
    .max(100)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  saved: z.boolean(),
});

export type SavedItem = z.infer<typeof savedItemSchema>;
export type SavedKind = SavedItem["kind"];
export type SavedSlugs = Record<SavedKind, string[]>;

type AuthError = { code?: string; status: number };

/** Plain words for the failures people can do something about. */
export function accountErrorMessage({ code, status }: AuthError) {
  if (status === 429) return "Too many tries. Wait a minute, then try again.";
  switch (code) {
    case "INVALID_EMAIL_OR_PASSWORD":
      return "That email and password don’t match an account.";
    case "INVALID_PASSWORD":
      return "That isn’t your current password.";
    case "USER_ALREADY_EXISTS":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "There’s already an account with that email. Sign in instead.";
    case "INVALID_EMAIL":
      return "Check the email address.";
    case "PASSWORD_TOO_SHORT":
      return `Use at least ${MIN_PASSWORD} characters for the password.`;
    case "PASSWORD_TOO_LONG":
      return "Use a shorter password.";
    default:
      return "Something went wrong on our side. Please try again.";
  }
}
