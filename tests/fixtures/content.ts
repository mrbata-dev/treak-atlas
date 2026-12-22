import { destinations } from "@/content/destinations";
import { sourceHikes } from "@/content/hike-data";

/** Stands in for src/server/content.ts, from the files the seed uses. */

export const loadDestinations = async () => destinations;

export const loadHikes = async () =>
  sourceHikes.map(
    ({
      stops: _s,
      places: _p,
      legs: _l,
      coordinates: _c,
      elevation: _e,
      ...hike
    }) => hike,
  );

export const loadHike = async (slug: string) => {
  const match = sourceHikes.find((hike) => hike.slug === slug);
  if (!match) return null;
  const { destinationSlugs: _, ...hike } = match;
  return hike;
};
