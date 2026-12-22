import { env } from "./env";

export const siteConfig = {
  name: "TrekAtlas",
  tagline: "Explore Nepal. Plan Your Journey. Discover Beyond.",
  description:
    "Discover breathtaking destinations, explore Himalayan trails, and plan unforgettable journeys across Nepal.",
  url: env.NEXT_PUBLIC_SITE_URL,
} as const;

/** Only routes and sections that exist. Add entries as phases ship. */
export const mainNav = [
  { label: "Destinations", href: "/destinations" },
  { label: "Map and directions", href: "/explore" },
  { label: "Hiking routes", href: "/explore?hike=all" },
  { label: "Route ideas", href: "/#route-ideas" },
  { label: "Before you go", href: "/#before-you-go" },
] as const;
