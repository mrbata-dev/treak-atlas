import { describe, expect, it } from "vitest";
import { parseEnv } from "@/config/env";
import { straightLineKm } from "@/lib/maps/geo";
import { MAP_HEIGHT, MAP_WIDTH, project } from "@/lib/maps/projection";
import { buildSearchIndex, searchEntries } from "@/lib/search";

describe("geo", () => {
  it("computes great-circle distance", () => {
    // One degree of latitude is about 111.2 km everywhere.
    const km = straightLineKm(
      { latitude: 27, longitude: 85 },
      { latitude: 28, longitude: 85 },
    );
    expect(km).toBeCloseTo(111.2, 1);
  });

  it("projects Nepal inside the map with north up and east right", () => {
    const west = project({ latitude: 29.27, longitude: 80.99 });
    const east = project({ latitude: 26.73, longitude: 85.92 });
    expect(east.x).toBeGreaterThan(west.x);
    expect(east.y).toBeGreaterThan(west.y);
    expect(east.x).toBeLessThan(MAP_WIDTH);
    expect(east.y).toBeLessThan(MAP_HEIGHT);
  });
});

describe("searchEntries", () => {
  const index = buildSearchIndex({
    destinations: [
      {
        slug: "pokhara",
        name: "Pokhara",
        nameNe: "पोखरा",
        province: "gandaki",
        districts: ["Kaski"],
      },
      {
        slug: "poon-hill",
        name: "Poon Hill",
        province: "gandaki",
        districts: ["Myagdi"],
      },
    ],
    categories: [
      { slug: "lakes", label: "Lakes", count: 0 },
      { slug: "cities", label: "Cities", count: 1 },
    ],
    provinces: {
      koshi: "Koshi",
      madhesh: "Madhesh",
      bagmati: "Bagmati",
      gandaki: "Gandaki",
      lumbini: "Lumbini",
      karnali: "Karnali",
      sudurpashchim: "Sudurpashchim",
    },
  });

  it("ranks prefixes above later words and inner matches", () => {
    expect(searchEntries(index, "ka").map((r) => r.id)).toEqual([
      "province-karnali",
      "destination-pokhara",
    ]);
    expect(searchEntries(index, "हि")).toEqual([]);
    expect(searchEntries(index, "पोख")[0].href).toBe("/destinations/pokhara");
  });

  it("ignores empty queries and leaves out empty categories", () => {
    expect(searchEntries(index, "   ")).toEqual([]);
    expect(index.some((entry) => entry.id === "category-lakes")).toBe(false);
  });
});

describe("parseEnv", () => {
  it("applies the default and names the invalid variable without its value", () => {
    expect(parseEnv({}).NEXT_PUBLIC_SITE_URL).toBe("http://localhost:3000");
    expect(() => parseEnv({ NEXT_PUBLIC_SITE_URL: "secret-ish" })).toThrow(
      /^Invalid environment variables: NEXT_PUBLIC_SITE_URL$/,
    );
  });
});
