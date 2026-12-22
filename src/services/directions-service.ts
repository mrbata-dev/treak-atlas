import { cacheLife } from "next/cache";
import { serverEnv } from "@/config/server-env";
import { toDirections } from "@/lib/maps/directions";
import type {
  DirectionsErrorCode,
  DirectionsQuery,
  DirectionsResult,
  TravelMode,
} from "@/types/directions";

const costing: Record<TravelMode, string> = {
  driving: "auto",
  walking: "pedestrian",
  cycling: "bicycle",
};

/** https://valhalla.github.io/valhalla/api/turn-by-turn/api-reference/#http-status-codes-and-conditions */
function errorCode(valhallaCode: unknown): DirectionsErrorCode {
  if (valhallaCode === 154) return "too-far";
  if (valhallaCode === 171 || valhallaCode === 442) return "no-route";
  return "unavailable";
}

export async function getDirections(
  query: DirectionsQuery,
): Promise<DirectionsResult> {
  "use cache";
  const { from, to, mode } = query;
  const body = {
    locations: [
      { lat: from.latitude, lon: from.longitude },
      { lat: to.latitude, lon: to.longitude },
    ],
    costing: costing[mode],
    // Level 3 admits demanding mountain trails, which base camps need.
    costing_options: { pedestrian: { max_hiking_difficulty: 3 } },
    alternates: 2,
    units: "kilometers",
    language: "en-US",
    ...(mode !== "driving" && { elevation_interval: 100 }),
  };

  try {
    const response = await fetch(new URL("/route", serverEnv.ROUTING_API_URL), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20_000),
    });
    const data: unknown = await response.json();
    if (response.ok) {
      cacheLife("days");
      return toDirections(data, query);
    }
    cacheLife("seconds");
    if (response.status === 429) return { ok: false, code: "rate-limited" };
    return {
      ok: false,
      code: errorCode((data as { error_code?: number }).error_code),
    };
  } catch {
    cacheLife("seconds");
    return { ok: false, code: "unavailable" };
  }
}
