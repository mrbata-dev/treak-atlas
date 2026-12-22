import { cacheLife } from "next/cache";
import { z } from "zod";
import { serverEnv } from "@/config/server-env";
import { provinceLabels } from "@/content/taxonomy";
import { normalizeText } from "@/lib/search";
import { NEPAL_BOUNDS } from "@/types/destination";
import type { Place } from "@/types/directions";
import { listDestinations } from "./destination-service";

const photonSchema = z.object({
  features: z.array(
    z.object({
      properties: z.object({
        name: z.string().optional(),
        city: z.string().optional(),
        county: z.string().optional(),
        state: z.string().optional(),
        countrycode: z.string().optional(),
      }),
      geometry: z.object({ coordinates: z.tuple([z.number(), z.number()]) }),
    }),
  ),
});

async function searchPhoton(query: string): Promise<Place[] | null> {
  "use cache";
  const { west, south, east, north } = NEPAL_BOUNDS;
  const url = new URL("/api", serverEnv.PLACES_API_URL);
  url.search = new URLSearchParams({
    q: query,
    limit: "8",
    lang: "en",
    bbox: [west, south, east, north].join(","),
  }).toString();
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!response.ok) throw new Error(`Place search: ${response.status}`);
    const { features } = photonSchema.parse(await response.json());
    cacheLife("days");
    return features.flatMap(({ properties, geometry }) => {
      const { name, city, county, state, countrycode } = properties;
      if (!name || countrycode !== "NP") return [];
      const [longitude, latitude] = geometry.coordinates;
      const detail = [city, county, state]
        .filter((part) => part && part !== name)
        .join(", ");
      return [{ name, detail: detail || undefined, latitude, longitude }];
    });
  } catch {
    cacheLife("seconds");
    return null;
  }
}

/**
 * Our own sourced places first, then OpenStreetMap. `complete` is false when
 * the external search failed, so the interface can say results are partial.
 */
export async function searchPlaces(query: string) {
  const own: Place[] = (await listDestinations({ q: query }))
    .slice(0, 4)
    .map(({ name, districts, province, coordinates }) => ({
      name,
      detail: `${districts[0]}, ${provinceLabels[province]}`,
      ...coordinates,
    }));
  const external = await searchPhoton(normalizeText(query));
  const seen = new Set<string>();
  const places = [...own, ...(external ?? [])].filter(({ name, detail }) => {
    const key = normalizeText(`${name} ${detail?.split(",")[0]}`);
    return !seen.has(key) && seen.add(key);
  });
  return { places: places.slice(0, 8), complete: external !== null };
}
