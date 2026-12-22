import { z } from "zod";
import provinceData from "@/content/generated/nepal-provinces.json";
import { straightLineKm, isInsideRing } from "@/lib/maps/geo";
import { decodePolyline } from "@/lib/maps/polyline";
import type {
  DirectionsQuery,
  DirectionsResult,
  ElevationProfile,
  RouteOption,
  StepKind,
} from "@/types/directions";

/** The parts of a Valhalla /route response this app reads. */
const tripSchema = z.object({
  summary: z.object({ time: z.number(), length: z.number() }),
  legs: z
    .array(
      z.object({
        shape: z.string(),
        elevation: z.array(z.number()).optional(),
        maneuvers: z.array(
          z.object({
            type: z.number(),
            instruction: z.string(),
            time: z.number(),
            length: z.number(),
            begin_shape_index: z.number(),
            street_names: z.array(z.string()).optional(),
          }),
        ),
      }),
    )
    .length(1),
});

export const valhallaResponseSchema = z.object({
  trip: tripSchema,
  alternates: z.array(z.object({ trip: tripSchema })).optional(),
});

type Trip = z.infer<typeof tripSchema>;
type Leg = Trip["legs"][number];

/** https://valhalla.github.io/valhalla/api/turn-by-turn/api-reference/ */
const stepKinds: Record<number, StepKind> = {
  1: "start",
  2: "start",
  3: "start",
  4: "arrive",
  5: "arrive",
  6: "arrive",
  9: "slight-right",
  10: "right",
  11: "sharp-right",
  12: "u-turn",
  13: "u-turn",
  14: "sharp-left",
  15: "left",
  16: "slight-left",
  18: "slight-right",
  19: "slight-left",
  20: "slight-right",
  21: "slight-left",
  23: "slight-right",
  24: "slight-left",
  25: "merge",
  26: "roundabout",
  27: "roundabout",
  28: "ferry",
  29: "ferry",
  37: "merge",
  38: "merge",
};

/** Terrain data is noisy; smaller wobbles would inflate the climb. */
const CLIMB_THRESHOLD_M = 10;

/** Steeper than any path, over the 100 m between samples. */
const IMPOSSIBLE_STEP_M = 80;
/** Bad runs this close together are one fault with a plateau in the middle. */
const MERGE_WITHIN = 8;

/**
 * In gorges the terrain model picks up the cliffs beside the path. Runs of
 * impossible steps are replaced by an even slope between good neighbours.
 */
export function repairElevation(samples: number[]): number[] {
  const runs: { first: number; last: number }[] = [];
  for (let i = 1; i < samples.length; i++) {
    if (Math.abs(samples[i] - samples[i - 1]) <= IMPOSSIBLE_STEP_M) continue;
    const previous = runs[runs.length - 1];
    if (previous && i - previous.last <= MERGE_WITHIN) previous.last = i;
    else runs.push({ first: i - 1, last: i });
  }
  const repaired = [...samples];
  for (const { first, last } of runs) {
    const before = first > 0 ? samples[first - 1] : samples[last + 1];
    const after = last < samples.length - 1 ? samples[last + 1] : before;
    // Every sample is suspect, so there is nothing to repair from.
    if (before === undefined || after === undefined) return samples;
    const span = last - first + 2;
    for (let i = first; i <= last; i++) {
      repaired[i] = before + ((after - before) * (i - first + 1)) / span;
    }
  }
  return repaired;
}

export function summarizeElevation(raw: number[]): ElevationProfile {
  const samples = repairElevation(raw);
  let ascent = 0;
  let descent = 0;
  let reference = samples[0];
  for (const sample of samples) {
    const change = sample - reference;
    if (Math.abs(change) < CLIMB_THRESHOLD_M) continue;
    if (change > 0) ascent += change;
    else descent -= change;
    reference = sample;
  }
  return {
    samples: thin(samples, 160).map(Math.round),
    ascent: Math.round(ascent),
    descent: Math.round(descent),
    highest: Math.round(Math.max(...samples)),
  };
}

/** Keeps at most `limit` evenly spaced items, always including both ends. */
function thin<T>(items: T[], limit: number): T[] {
  if (items.length <= limit) return items;
  return Array.from(
    { length: limit },
    (_, i) => items[Math.round((i * (items.length - 1)) / (limit - 1))],
  );
}

const rings = provinceData.provinces.flatMap((province) => province.rings);

/** Outlines are simplified, so roads along the border may graze outside. */
const MAX_KM_OUTSIDE = 10;

export function leavesNepal(coordinates: [number, number][]) {
  const samples = thin(coordinates, 1200).map(([longitude, latitude]) => ({
    longitude,
    latitude,
  }));
  let outsideKm = 0;
  for (let i = 1; i < samples.length; i++) {
    if (rings.some((ring) => isInsideRing(samples[i], ring))) continue;
    outsideKm += straightLineKm(samples[i - 1], samples[i]);
    if (outsideKm > MAX_KM_OUTSIDE) return true;
  }
  return false;
}

/** The road that carries most of the distance names the route. */
function mainStreet(leg: Leg) {
  const lengths = new Map<string, number>();
  for (const { street_names, length } of leg.maneuvers) {
    const name = street_names?.[0];
    if (name) lengths.set(name, (lengths.get(name) ?? 0) + length);
  }
  return [...lengths].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

function gapKm(
  requested: DirectionsQuery["from"],
  [longitude, latitude]: [number, number],
) {
  return straightLineKm(requested, { longitude, latitude });
}

function toRouteOption(trip: Trip, query: DirectionsQuery): RouteOption {
  const [leg] = trip.legs;
  const coordinates = decodePolyline(leg.shape);
  return {
    via: mainStreet(leg),
    distanceKm: trip.summary.length,
    durationMinutes: trip.summary.time / 60,
    coordinates,
    steps: leg.maneuvers.map((maneuver) => ({
      kind: stepKinds[maneuver.type] ?? "straight",
      instruction: maneuver.instruction,
      distanceKm: maneuver.length,
      durationMinutes: maneuver.time / 60,
      position: coordinates[maneuver.begin_shape_index] ?? coordinates[0],
    })),
    elevation:
      leg.elevation && leg.elevation.length > 1
        ? summarizeElevation(leg.elevation)
        : null,
    startGapKm: gapKm(query.from, coordinates[0]),
    endGapKm: gapKm(query.to, coordinates[coordinates.length - 1]),
  };
}

/** Routes through India or Tibet are dropped: they need visas we can't check. */
export function toDirections(
  response: unknown,
  query: DirectionsQuery,
): DirectionsResult {
  const parsed = valhallaResponseSchema.safeParse(response);
  if (!parsed.success) return { ok: false, code: "unavailable" };
  const { trip, alternates = [] } = parsed.data;
  const routes = [trip, ...alternates.map((alternate) => alternate.trip)]
    .map((option) => toRouteOption(option, query))
    .filter((route) => !leavesNepal(route.coordinates));
  return routes.length > 0
    ? { ok: true, routes }
    : { ok: false, code: "leaves-nepal" };
}
