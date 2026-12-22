import type { Hike, HikePlace, HikeStop } from "@/types/hike";
import { repairElevation, summarizeElevation } from "./directions";

export type HikeStopsRecord = {
  slug: string;
  alpine: boolean;
  stops: { name: string; position: number[] }[];
};
export type HikeTrailRecord = {
  slug: string;
  legs: {
    distanceKm: number;
    durationMinutes: number;
    coordinates: number[][];
    elevation: number[];
  }[];
};
export type HikeSurroundings = { districts: string[]; places: HikePlace[] };
type Details = Pick<Hike, "slug" | "name" | "region" | "summary" | "notice">;

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

/** Joins the text, stops and trail of one hike, and derives its totals. */
export function buildHike(
  details: Details,
  { alpine, stops: stopRecords }: HikeStopsRecord,
  { legs }: HikeTrailRecord,
  { districts, places }: HikeSurroundings,
): Hike {
  if (legs.length !== stopRecords.length - 1) {
    throw new Error(`${details.slug}: rebuild the trail, its stops changed`);
  }
  const heights = repairElevation(legs.flatMap((leg) => leg.elevation));
  /** Index in `heights` of the last sample before each stop. */
  const stopSample = (index: number) =>
    Math.max(0, sum(legs.slice(0, index).map((l) => l.elevation.length)) - 1);
  const stops = stopRecords.map(({ name, position }, index): HikeStop => ({
    name,
    position: [position[1], position[0]],
    elevation: Math.round(heights[stopSample(index)]),
  }));
  const elevation = summarizeElevation(heights);
  const coordinates = legs.flatMap(
    (leg, index) =>
      // Each leg starts where the last one ended.
      leg.coordinates.slice(index === 0 ? 0 : 1) as [number, number][],
  );
  return {
    slug: details.slug,
    name: details.name,
    region: details.region,
    districts,
    summary: details.summary,
    notice: details.notice,
    alpine,
    distanceKm: sum(legs.map((leg) => leg.distanceKm)),
    walkingMinutes: sum(legs.map((leg) => leg.durationMinutes)),
    highest: elevation.highest,
    pin: coordinates[Math.floor(coordinates.length / 2)],
    stops,
    places,
    legs: legs.map((leg) => ({
      distanceKm: leg.distanceKm,
      walkingMinutes: leg.durationMinutes,
    })),
    coordinates,
    elevation,
  };
}
