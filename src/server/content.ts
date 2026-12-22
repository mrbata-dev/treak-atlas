import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Hike as HikeRow } from "@/generated/prisma/client";
import type { Destination } from "@/types/destination";
import type { Hike, HikeSummary } from "@/types/hike";
import { getDb } from "./db";
import { toDestination } from "./destination-row";

/**
 * Published content from the database. Cached until an admin changes it or the
 * site is deployed, so visitors to prebuilt pages never wait for a query.
 */

export type HikeListing = HikeSummary & { destinationSlugs: string[] };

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
    where: { published: true },
    orderBy: { position: "asc" },
  });
  return rows.map(toDestination);
}

export async function loadHikes(): Promise<HikeListing[]> {
  "use cache";
  cacheLife("max");
  cacheTag("hikes");
  const rows = await getDb().hike.findMany({
    where: { published: true },
    omit: { trail: true },
    orderBy: { position: "asc" },
  });
  return rows.map(toListing);
}

export async function loadHike(slug: string): Promise<Hike | null> {
  "use cache";
  cacheLife("max");
  cacheTag("hikes");
  const row = await getDb().hike.findUnique({
    where: { slug, published: true },
  });
  if (!row) return null;
  // Only the seed writes this column, from the same type.
  const trail = row.trail as unknown as Omit<Hike, keyof HikeSummary>;
  const { destinationSlugs: _, ...summary } = toListing(row);
  return { ...summary, ...trail };
}
