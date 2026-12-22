import type { NextRequest } from "next/server";
import { clientKey, createRateLimiter } from "@/lib/rate-limit";
import { getDirections } from "@/services/directions-service";
import {
  directionsQuerySchema,
  type DirectionsErrorCode,
  type DirectionsResult,
} from "@/types/directions";

const isAllowed = createRateLimiter(30, 60_000);

const statusCodes: Record<DirectionsErrorCode, number> = {
  "invalid-request": 400,
  "no-route": 404,
  "leaves-nepal": 404,
  "too-far": 422,
  "rate-limited": 429,
  unavailable: 502,
};

function reply(result: DirectionsResult) {
  return Response.json(result, {
    status: result.ok ? 200 : statusCodes[result.code],
  });
}

export async function GET(request: NextRequest) {
  const query = directionsQuerySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams),
  );
  if (!query.success) return reply({ ok: false, code: "invalid-request" });
  if (!isAllowed(clientKey(request))) {
    return reply({ ok: false, code: "rate-limited" });
  }
  return reply(await getDirections(query.data));
}
