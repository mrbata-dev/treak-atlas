import { createRateLimiter } from "@/lib/rate-limit";
import { getCurrentUser } from "@/server/session";
import { MAX_UPLOAD_BYTES, storePhoto } from "@/services/photo-service";

const isAllowed = createRateLimiter(20, 60_000);

const fail = (error: string, status: number) =>
  Response.json({ error }, { status });

export async function POST(request: Request) {
  // Browsers always say where a request comes from; only our own pages may.
  if (request.headers.get("sec-fetch-site") !== "same-origin")
    return fail("forbidden", 403);
  const user = await getCurrentUser();
  if (!user?.isAdmin) return fail("forbidden", 403);
  if (!isAllowed(user.id)) return fail("too-many", 429);
  if (Number(request.headers.get("content-length")) > MAX_UPLOAD_BYTES)
    return fail("too-large", 413);
  const file = Buffer.from(await request.arrayBuffer());
  if (file.byteLength > MAX_UPLOAD_BYTES) return fail("too-large", 413);

  const photo = await storePhoto(file);
  return typeof photo === "string" ? fail(photo, 422) : Response.json(photo);
}
