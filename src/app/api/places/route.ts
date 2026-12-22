import type { NextRequest } from "next/server";
import { z } from "zod";
import { clientKey, createRateLimiter } from "@/lib/rate-limit";
import { searchPlaces } from "@/services/place-service";

const isAllowed = createRateLimiter(120, 60_000);
const querySchema = z.string().trim().min(2).max(80);

export async function GET(request: NextRequest) {
  const query = querySchema.safeParse(request.nextUrl.searchParams.get("q"));
  if (!query.success) {
    return Response.json({ error: "invalid-request" }, { status: 400 });
  }
  if (!isAllowed(clientKey(request))) {
    return Response.json({ error: "rate-limited" }, { status: 429 });
  }
  return Response.json(await searchPlaces(query.data));
}
