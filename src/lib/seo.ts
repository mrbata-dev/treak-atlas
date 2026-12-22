import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { heroPhoto } from "@/content/photos";
import {
  formatDuration,
  formatElevation,
  formatRouteDistance,
} from "@/lib/format";
import type { HikeSummary } from "@/types/hike";

/** Search results cut titles near 60 characters; the template adds 12. */
const MAX_TITLE = 48;
const MAX_DESCRIPTION = 160;

type PageSeo = {
  title: string;
  description: string;
  path: string;
  /** Site-relative image, 1200 by 630. Omit when the route draws its own. */
  image?: { url: string; alt: string } | null;
};

const defaultImage = { url: "/og/home.jpg", alt: heroPhoto.alt };

/** One canonical address, title and share card per page. */
export function pageMetadata({
  title,
  description,
  path,
  image = defaultImage,
}: PageSeo): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: siteConfig.name,
      type: "website",
      locale: "en_US",
      ...(image && { images: [{ ...image, width: 1200, height: 630 }] }),
    },
    twitter: { card: "summary_large_image" },
  };
}

/** The most descriptive title that still fits in a search result. */
export function hikeTitle(name: string) {
  const options = [
    `${name} hike: route map and distance`,
    `${name} hike: route map`,
    `${name} hike`,
  ];
  return options.find((title) => title.length <= MAX_TITLE) ?? name;
}

export function hikeDescription(hike: HikeSummary) {
  const distance = formatRouteDistance(hike.distanceKm);
  const time = formatDuration(hike.walkingMinutes);
  const highest = formatElevation(hike.highest);
  const options = [
    `${hike.summary} ${distance}, ${time} walking, up to ${highest}.`,
    `${hike.summary} ${distance}, up to ${highest}.`,
  ];
  return options.find((text) => text.length <= MAX_DESCRIPTION) ?? hike.summary;
}

export const absoluteUrl = (path: string) => new URL(path, siteConfig.url).href;

/** Trail of links shown above a result in Google. */
export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(({ name, path }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: absoluteUrl(path),
    })),
  };
}

export function itemList(
  name: string,
  items: { name: string; path: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: absoluteUrl(item.path),
    })),
  };
}
