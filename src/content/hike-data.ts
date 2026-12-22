import trails from "@/content/generated/hikes.json";
import surroundings from "@/content/generated/hike-places.json";
import stops from "@/content/hike-stops.json";
import { hikeDetails } from "@/content/hikes";
import { buildHike, type HikeSurroundings } from "@/lib/maps/hikes";
import type { Hike } from "@/types/hike";

/** Hikes assembled from the content files, for the database seed and tests. */

const nearby = surroundings as unknown as Record<string, HikeSurroundings>;

export type SourceHike = Hike & { destinationSlugs: string[] };

export const sourceHikes: SourceHike[] = hikeDetails.map((details) => {
  const places = stops.find(({ slug }) => slug === details.slug);
  const trail = trails.find(({ slug }) => slug === details.slug);
  const around = nearby[details.slug];
  if (!places || !trail || !around)
    throw new Error(`No trail data for ${details.slug}`);
  return {
    ...buildHike(details, places, trail, around),
    destinationSlugs: [...details.destinations],
  };
});
