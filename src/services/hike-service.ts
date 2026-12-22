import trails from "@/content/generated/hikes.json";
import surroundings from "@/content/generated/hike-places.json";
import stops from "@/content/hike-stops.json";
import { hikeDetails } from "@/content/hikes";
import { straightLineKm } from "@/lib/maps/geo";
import { buildHike, type HikeSurroundings } from "@/lib/maps/hikes";
import type { Hike, HikeSummary } from "@/types/hike";

/** Read access to hikes. Async so a database can replace the content files. */

const nearby = surroundings as unknown as Record<string, HikeSurroundings>;

const hikes: Hike[] = hikeDetails.map((details) => {
  const places = stops.find(({ slug }) => slug === details.slug);
  const trail = trails.find(({ slug }) => slug === details.slug);
  const around = nearby[details.slug];
  if (!places || !trail || !around)
    throw new Error(`No trail data for ${details.slug}`);
  return buildHike(details, places, trail, around);
});

function toSummary(hike: Hike): HikeSummary {
  return {
    slug: hike.slug,
    name: hike.name,
    region: hike.region,
    districts: hike.districts,
    summary: hike.summary,
    notice: hike.notice,
    alpine: hike.alpine,
    distanceKm: hike.distanceKm,
    walkingMinutes: hike.walkingMinutes,
    highest: hike.highest,
    pin: hike.pin,
  };
}

export async function listHikes(): Promise<HikeSummary[]> {
  return hikes.map(toSummary);
}

export async function getHike(slug: string): Promise<Hike | null> {
  return hikes.find((hike) => hike.slug === slug) ?? null;
}

/** The hikes whose trails are centred closest to this one. */
export async function listNearbyHikes(slug: string, limit = 4) {
  const origin = hikes.find((hike) => hike.slug === slug);
  if (!origin) return [];
  const point = ([longitude, latitude]: [number, number]) => ({
    longitude,
    latitude,
  });
  const distance = (hike: Hike) =>
    straightLineKm(point(origin.pin), point(hike.pin));
  return hikes
    .filter((hike) => hike !== origin)
    .sort((a, b) => distance(a) - distance(b))
    .slice(0, limit)
    .map(toSummary);
}

export async function getHikesBySlug(slugs: readonly string[]) {
  return hikes.filter(({ slug }) => slugs.includes(slug)).map(toSummary);
}

export async function getHikeForDestination(slug: string) {
  const match = hikeDetails.find(({ destinations }) =>
    (destinations as readonly string[]).includes(slug),
  );
  return match ? { slug: match.slug, name: match.name } : null;
}
