import { categoryLabels, provinceLabels } from "@/content/taxonomy";
import { straightLineKm } from "@/lib/maps/geo";
import { normalizeText } from "@/lib/search";
import { loadDestinations } from "@/server/content";
import type { DestinationFilters } from "@/lib/validations/destination-filters";
import {
  categorySlugs,
  type Destination,
  type DestinationSummary,
} from "@/types/destination";

/** Read access to destinations. */

function toSummary(destination: Destination): DestinationSummary {
  const { src, alt, width, height } = destination.photo;
  return {
    slug: destination.slug,
    name: destination.name,
    nameNe: destination.nameNe,
    category: destination.category,
    province: destination.province,
    districts: destination.districts,
    coordinates: destination.coordinates,
    elevation: destination.elevation,
    shortDescription: destination.shortDescription,
    photo: { src, alt, width, height },
  };
}

function matchesQuery(destination: Destination, query: string) {
  const haystack = normalizeText(
    [
      destination.name,
      destination.nameNe,
      categoryLabels[destination.category],
      provinceLabels[destination.province],
      ...destination.districts,
      destination.shortDescription,
    ].join(" "),
  );
  return normalizeText(query)
    .split(" ")
    .every((term) => haystack.includes(term));
}

/** Places without a single elevation always sort last. */
function compareElevation(a: Destination, b: Destination, direction: 1 | -1) {
  if (a.elevation === undefined) return b.elevation === undefined ? 0 : 1;
  if (b.elevation === undefined) return -1;
  return (a.elevation - b.elevation) * direction;
}

export async function listDestinations(
  filters: Partial<DestinationFilters> = {},
): Promise<DestinationSummary[]> {
  const { q, category, province, sort = "name" } = filters;
  return (await loadDestinations())
    .filter(
      (destination) =>
        (!category || destination.category === category) &&
        (!province || destination.province === province) &&
        (!q || matchesQuery(destination, q)),
    )
    .sort((a, b) =>
      sort === "name"
        ? a.name.localeCompare(b.name)
        : compareElevation(a, b, sort === "highest" ? -1 : 1),
    )
    .map(toSummary);
}

export async function getDestination(slug: string) {
  const destinations = await loadDestinations();
  return destinations.find((destination) => destination.slug === slug) ?? null;
}

/** In the order given, without any that are hidden or gone. */
export async function getDestinationsBySlug(slugs: readonly string[]) {
  const destinations = await loadDestinations();
  return slugs.flatMap((slug) => {
    const match = destinations.find((destination) => destination.slug === slug);
    return match ? toSummary(match) : [];
  });
}

export async function getNearbyDestinations(slug: string, limit = 3) {
  const origin = await getDestination(slug);
  if (!origin) return [];
  return (await loadDestinations())
    .filter((destination) => destination.slug !== slug)
    .map((destination) => ({
      destination: toSummary(destination),
      distanceKm: straightLineKm(origin.coordinates, destination.coordinates),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);
}

export async function getCategoryCounts() {
  const destinations = await loadDestinations();
  return categorySlugs.map((slug) => ({
    slug,
    label: categoryLabels[slug],
    count: destinations.filter((d) => d.category === slug).length,
  }));
}

export async function listPhotoCredits() {
  const destinations = await loadDestinations();
  return destinations.map(({ slug, name, photo }) => ({ slug, name, photo }));
}
