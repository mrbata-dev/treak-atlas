import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { destinations } from "@/content/destinations";
import { groupHikes } from "@/lib/hike-filters";
import { hikeDescription, hikeTitle } from "@/lib/seo";
import { proxy } from "@/proxy";
import { listHikes, listNearbyHikes } from "@/services/hike-service";

describe("search results", () => {
  it("gives every hike a unique title and description that fit", async () => {
    const hikes = await listHikes();
    const titles = hikes.map(({ name }) => hikeTitle(name));
    const descriptions = hikes.map(hikeDescription);
    expect(new Set(titles).size).toBe(hikes.length);
    expect(new Set(descriptions).size).toBe(hikes.length);
    for (const title of titles) expect(title.length).toBeLessThanOrEqual(53);
    for (const text of descriptions) {
      expect(text.length).toBeGreaterThanOrEqual(70);
      expect(text.length).toBeLessThanOrEqual(160);
    }
  });

  it("lists every hike and destination once in the sitemap", async () => {
    const urls = (await sitemap()).map(({ url }) => url);
    const hikes = await listHikes();
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls.filter((url) => url.includes("/hikes/"))).toHaveLength(
      hikes.length,
    );
    expect(urls.filter((url) => url.includes("/destinations/"))).toHaveLength(
      destinations.length,
    );
  });
});

describe("hike links", () => {
  it("puts every hike in exactly one group", async () => {
    const hikes = await listHikes();
    const grouped = groupHikes(hikes).flatMap((group) => group.hikes);
    expect(grouped).toHaveLength(hikes.length);
    expect(new Set(grouped).size).toBe(hikes.length);
  });

  it("suggests nearby hikes but not the hike itself", async () => {
    const nearby = await listNearbyHikes("shivapuri-peak");
    expect(nearby).toHaveLength(4);
    expect(nearby.map(({ slug }) => slug)).not.toContain("shivapuri-peak");
  });
});

describe("unknown addresses", () => {
  const rewrite = (path: string) =>
    proxy(new NextRequest(`http://localhost${path}`)).headers.get(
      "x-middleware-rewrite",
    );

  it("sends only unknown slugs to the 404 page", () => {
    expect(rewrite("/hikes/shivapuri-peak")).toBeNull();
    expect(rewrite("/destinations/pokhara")).toBeNull();
    expect(rewrite("/hikes/nope")).toContain("/404-not-found");
    expect(rewrite("/destinations/nope")).toContain("/404-not-found");
  });
});
