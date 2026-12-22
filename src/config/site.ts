import { env } from "./env";

export const siteConfig = {
  name: "TrekAtlas",
  title: "TrekAtlas: Nepal hiking routes, treks and map",
  tagline: "Explore Nepal. Plan Your Journey. Discover Beyond.",
  description:
    "Plan trekking and hiking in Nepal: trail maps, distances and climbs for day hikes near Kathmandu and Himalayan treks, plus places to visit.",
  url: env.NEXT_PUBLIC_SITE_URL,
} as const;

/** Only routes and sections that exist. Add entries as phases ship. */
export const mainNav = [
  { label: "Destinations", href: "/destinations" },
  { label: "Map and directions", href: "/explore" },
  { label: "Hiking routes", href: "/hikes" },
  { label: "Route ideas", href: "/#route-ideas" },
  { label: "Before you go", href: "/#before-you-go" },
] as const;
