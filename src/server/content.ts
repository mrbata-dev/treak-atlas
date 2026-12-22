import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type {
  Destination as DestinationRow,
  Hike as HikeRow,
} from "@/generated/prisma/client";
import { destinationSchema, type Destination } from "@/types/destination";
import type { Hike, HikeSummary } from "@/types/hike";
import { getDb } from "./db";

/**
 * Public content from the database. Cached until the next deployment or tag
 * update, so visitors to prebuilt pages never wait for a query.
 */

export type HikeListing = HikeSummary & { destinationSlugs: string[] };

function toDestination(row: DestinationRow): Destination {
  const { latitude, longitude } = row;
  return destinationSchema.parse({
    ...row,
    nameNe: row.nameNe ?? undefined,
    elevation: row.elevation ?? undefined,
    elevationNote: row.elevationNote ?? undefined,
    coordinates: { latitude, longitude },
  });
}

function toListing(row: Omit<HikeRow, "trail">): HikeListing {
  return {
    slug: row.slug,
    name: row.name,
    region: row.region,
    districts: row.districts,
    summary: row.summary,
    notice: row.notice ?? undefined,
    alpine: row.alpine,
    distanceKm: row.distanceKm,
    walkingMinutes: row.walkingMinutes,
    highest: row.highest,
    pin: [row.pinLongitude, row.pinLatitude],
    destinationSlugs: row.destinationSlugs,
  };
}

export async function loadDestinations(): Promise<Destination[]> {
  "use cache";
  cacheLife("max");
  cacheTag("destinations");
  const rows = await getDb().destination.findMany({
    orderBy: { position: "asc" },
  });
  return rows.map(toDestination);
}

export async function loadHikes(): Promise<HikeListing[]> {
  "use cache";
  cacheLife("max");
  cacheTag("hikes");
  const rows = await getDb().hike.findMany({
    omit: { trail: true },
    orderBy: { position: "asc" },
  });
  return rows.map(toListing);
}

export async function loadHike(slug: string): Promise<Hike | null> {
  "use cache";
  cacheLife("max");
  cacheTag("hikes");
  const row = await getDb().hike.findUnique({ where: { slug } });
  if (!row) return null;
  // Only the seed writes this column, from the same type.
  const trail = row.trail as unknown as Omit<Hike, keyof HikeSummary>;
  const { destinationSlugs: _, ...summary } = toListing(row);
  return { ...summary, ...trail };
}
