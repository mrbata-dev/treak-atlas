import { z } from "zod";

/** Server-only settings. The defaults are public demo servers: see README. */
export const serverEnv = z
  .object({
    ROUTING_API_URL: z.url().default("https://valhalla1.openstreetmap.de"),
    PLACES_API_URL: z.url().default("https://photon.komoot.io"),
  })
  .parse({
    ROUTING_API_URL: process.env.ROUTING_API_URL || undefined,
    PLACES_API_URL: process.env.PLACES_API_URL || undefined,
  });
