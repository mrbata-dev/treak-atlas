import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { listDestinations } from "@/services/destination-service";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const destinations = await listDestinations();
  return [
    "/",
    "/destinations",
    "/explore",
    "/sources",
    ...destinations.map(({ slug }) => `/destinations/${slug}`),
  ].map((path) => ({ url: new URL(path, siteConfig.url).href }));
}
