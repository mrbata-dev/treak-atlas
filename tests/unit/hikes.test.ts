import { describe, expect, it } from "vitest";
import { destinations } from "@/content/destinations";
import { hikeDetails } from "@/content/hikes";
import {
  filterHikes,
  mainDistricts,
  noFilters,
  type HikeFilters,
} from "@/lib/hike-filters";
import { leavesNepal } from "@/lib/maps/directions";
import { straightLineKm } from "@/lib/maps/geo";
import {
  getHike,
  getHikeForDestination,
  listHikes,
} from "@/services/hike-service";

const point = ([longitude, latitude]: [number, number]) => ({
  longitude,
  latitude,
});

describe("hikes", () => {
  it.each(hikeDetails.map(({ slug }) => slug))(
    "%s follows a continuous trail through its stops",
    async (slug) => {
      const hike = await getHike(slug);
      if (!hike) throw new Error("missing");
      expect(hike.legs).toHaveLength(hike.stops.length - 1);
      expect(leavesNepal(hike.coordinates)).toBe(false);

      // No jumps: a straight line across a gap would not be a real trail.
      for (let i = 1; i < hike.coordinates.length; i++) {
        const [a, b] = [hike.coordinates[i - 1], hike.coordinates[i]];
        expect(straightLineKm(point(a), point(b))).toBeLessThan(1.5);
      }
      for (const stop of hike.stops) {
        const nearest = Math.min(
          ...hike.coordinates.map((c) =>
            straightLineKm(point(c), point(stop.position)),
          ),
        );
        expect(nearest).toBeLessThan(0.5);
      }
      for (const { position } of hike.places) {
        const nearest = Math.min(
          ...hike.coordinates.map((c) =>
            straightLineKm(point(c), point(position)),
          ),
        );
        expect(nearest).toBeLessThan(2);
      }
      // A wrong way round shows up as a leg far longer than the direct line.
      hike.legs.forEach(({ distanceKm }, i) => {
        const direct = straightLineKm(
          point(hike.stops[i].position),
          point(hike.stops[i + 1].position),
        );
        expect(distanceKm).toBeGreaterThan(direct * 0.9 - 0.5);
        expect(distanceKm).toBeLessThan(direct * 4 + 1);
      });
    },
  );

  it("lists summaries without the heavy trail data", async () => {
    const [first] = await listHikes();
    expect(first).not.toHaveProperty("coordinates");
    expect(first).not.toHaveProperty("places");
    expect(first.districts).toEqual(["Solukhumbu"]);
  });

  it("covers the districts around Kathmandu", async () => {
    const hikes = await listHikes();
    for (const district of mainDistricts) {
      const count = filterHikes(hikes, { ...noFilters, district }).length;
      expect(count, district).toBeGreaterThanOrEqual(5);
    }
  });

  it("filters by words, district and length", async () => {
    const hikes = await listHikes();
    const slugs = (filters: Partial<HikeFilters>) =>
      filterHikes(hikes, { ...noFilters, ...filters }).map(({ slug }) => slug);
    expect(slugs({})).toHaveLength(hikes.length);
    expect(slugs({ query: "namobuddha kavre" })).toContain(
      "dhulikhel-namobuddha-panauti",
    );
    expect(slugs({ query: "zzz" })).toEqual([]);
    const short = slugs({ length: "day" });
    expect(short).toContain("chandragiri");
    expect(short).not.toContain("everest-base-camp");
    expect(short.length + slugs({ length: "long" }).length).toBe(hikes.length);
  });

  it("links only to destinations that exist", async () => {
    const known = destinations.map(({ slug }) => slug as string);
    for (const hike of hikeDetails) {
      for (const slug of hike.destinations) expect(known).toContain(slug);
    }
    expect((await getHikeForDestination("poon-hill"))?.slug).toBe(
      "ghorepani-poon-hill",
    );
    expect(await getHikeForDestination("lumbini")).toBeNull();
  });

  it("returns null for an unknown hike", async () => {
    expect(await getHike("nope")).toBeNull();
  });
});
