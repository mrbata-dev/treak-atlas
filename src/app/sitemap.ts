import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { listHikes } from "@/services/hike-service";
import { listDestinations } from "@/services/destination-service";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [destinations, hikes] = await Promise.all([
    listDestinations(),
    listHikes(),
  ]);
  return [
    "/",
    "/destinations",
    "/hikes",
    "/explore",
    "/sources",
    "/privacy",
    ...hikes.map(({ slug }) => `/hikes/${slug}`),
    ...destinations.map(({ slug }) => `/destinations/${slug}`),
  ].map((path) => ({ url: new URL(path, siteConfig.url).href }));
}
