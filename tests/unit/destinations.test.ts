import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { destinations } from "@/content/destinations";
import provinceData from "@/content/generated/nepal-provinces.json";
import {
  featuredTreks,
  heroPhoto,
  routeIdeas,
  startingPlaces,
} from "@/content/home";
import { isInsideRing } from "@/lib/maps/geo";
import {
  destinationSchema,
  photoSchema,
  provinceSlugs,
} from "@/types/destination";

describe("destination content", () => {
  it.each(destinations.map((d) => [d.slug, d] as const))(
    "%s is valid, lies in its stated province and has its photo on disk",
    (_, destination) => {
      expect(destinationSchema.safeParse(destination).error).toBeUndefined();
      const containing = provinceData.provinces
        .filter(({ rings }) =>
          rings.some((ring) => isInsideRing(destination.coordinates, ring)),
        )
        .map(({ slug }) => slug);
      expect(containing).toEqual([destination.province]);
      expect(existsSync(`public${destination.photo.src}`)).toBe(true);
    },
  );

  it("has unique slugs and covers all seven provinces", () => {
    expect(new Set(destinations.map((d) => d.slug)).size).toBe(
      destinations.length,
    );
    expect(new Set(destinations.map((d) => d.province))).toEqual(
      new Set(provinceSlugs),
    );
  });

  it("only features destinations that exist on the home page", () => {
    const slugs = new Set(destinations.map((d) => d.slug));
    const used = [
      ...startingPlaces,
      ...featuredTreks,
      ...routeIdeas.flatMap((i) => i.stops),
    ];
    expect(used.filter((slug) => !slugs.has(slug))).toEqual([]);
    expect(photoSchema.safeParse(heroPhoto).success).toBe(true);
    expect(existsSync(`public${heroPhoto.src}`)).toBe(true);
  });
});
