import { straightLineKm } from "@/lib/maps/geo";
import { loadHike, loadHikes, type HikeListing } from "@/server/content";
import type { HikeSummary } from "@/types/hike";

/** Read access to hikes. */

function toSummary({ destinationSlugs: _, ...hike }: HikeListing): HikeSummary {
  return hike;
}

export async function listHikes(): Promise<HikeSummary[]> {
  return (await loadHikes()).map(toSummary);
}

export async function getHike(slug: string) {
  // The cached list answers for made-up addresses without a query each.
  const isKnown = (await loadHikes()).some((hike) => hike.slug === slug);
  return isKnown ? loadHike(slug) : null;
}

/** The hikes whose trails are centred closest to this one. */
export async function listNearbyHikes(slug: string, limit = 4) {
  const hikes = await loadHikes();
  const origin = hikes.find((hike) => hike.slug === slug);
  if (!origin) return [];
  const point = ([longitude, latitude]: [number, number]) => ({
    longitude,
    latitude,
  });
  const distance = (hike: HikeSummary) =>
    straightLineKm(point(origin.pin), point(hike.pin));
  return hikes
    .filter((hike) => hike !== origin)
    .sort((a, b) => distance(a) - distance(b))
    .slice(0, limit)
    .map(toSummary);
}

export async function getHikesBySlug(slugs: readonly string[]) {
  return (await listHikes()).filter(({ slug }) => slugs.includes(slug));
}

export async function getHikeForDestination(slug: string) {
  const match = (await loadHikes()).find(({ destinationSlugs }) =>
    destinationSlugs.includes(slug),
  );
  return match ? { slug: match.slug, name: match.name } : null;
}
