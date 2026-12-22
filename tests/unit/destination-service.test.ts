import { describe, expect, it } from "vitest";
import { destinationFiltersSchema } from "@/lib/validations/destination-filters";
import {
  getDestination,
  getNearbyDestinations,
  listDestinations,
} from "@/services/destination-service";

const slugs = async (filters: Parameters<typeof listDestinations>[0]) =>
  (await listDestinations(filters)).map((d) => d.slug);

describe("listDestinations", () => {
  it("combines filters", async () => {
    expect(await slugs({ category: "lakes", province: "karnali" })).toEqual([
      "phoksundo-lake",
      "rara-lake",
    ]);
  });

  it("matches district names, Nepali names and any word order", async () => {
    expect(await slugs({ q: "solukhumbu" })).toEqual(["everest-base-camp"]);
    expect(await slugs({ q: "पोखरा" })).toEqual(["pokhara"]);
    expect(await slugs({ q: "camp everest" })).toEqual(["everest-base-camp"]);
    expect(await slugs({ q: "atlantis" })).toEqual([]);
  });

  it("sorts by elevation and keeps places without one last in both directions", async () => {
    const highest = await listDestinations({ sort: "highest" });
    const lowest = await listDestinations({ sort: "lowest" });
    expect(highest[0].slug).toBe("everest-base-camp");
    expect(lowest[0].slug).toBe("janakpur");
    expect(highest.at(-1)?.elevation).toBeUndefined();
    expect(lowest.at(-1)?.elevation).toBeUndefined();
  });
});

describe("getNearbyDestinations", () => {
  it("excludes the origin and orders by distance", async () => {
    const nearby = await getNearbyDestinations("gosaikunda");
    expect(nearby[0].destination.slug).toBe("langtang-valley");
    expect(nearby.map((n) => n.destination.slug)).not.toContain("gosaikunda");
    expect(nearby[0].distanceKm).toBeLessThan(nearby[1].distanceKm);
  });

  it("returns nothing for an unknown place", async () => {
    expect(await getDestination("nope")).toBeNull();
    expect(await getNearbyDestinations("nope")).toEqual([]);
  });
});

describe("destinationFiltersSchema", () => {
  it("drops invalid URL values instead of throwing", () => {
    expect(
      destinationFiltersSchema.parse({
        category: "volcanoes",
        province: ["gandaki", "koshi"],
        sort: "",
        q: "x".repeat(500),
      }),
    ).toEqual({ province: "gandaki", sort: "name" });
  });
});
