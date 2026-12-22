/** Neon's "require" already means full checks in pg; say so, without a warning. */
export function strictSsl(url: string) {
  return url.replace("sslmode=require", "sslmode=verify-full");
}
