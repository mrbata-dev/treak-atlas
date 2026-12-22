import { z } from "zod";

export const categorySlugs = [
  "trekking",
  "lakes",
  "cultural",
  "wildlife",
  "viewpoints",
  "cities",
] as const;

export const provinceSlugs = [
  "koshi",
  "madhesh",
  "bagmati",
  "gandaki",
  "lumbini",
  "karnali",
  "sudurpashchim",
] as const;

/** Bounding box of Nepal, with a small margin for coordinates on the border. */
export const NEPAL_BOUNDS = {
  west: 80.0,
  south: 26.3,
  east: 88.3,
  north: 30.5,
} as const;

export const coordinatesSchema = z.object({
  latitude: z.number().min(NEPAL_BOUNDS.south).max(NEPAL_BOUNDS.north),
  longitude: z.number().min(NEPAL_BOUNDS.west).max(NEPAL_BOUNDS.east),
});

const webUrl = z.url({
  protocol: /^https?$/,
  error: "Use a full web address.",
});

/** Shipped with the site, or uploaded in the admin area. */
const PHOTO_SRC =
  /^(\/images\/[a-z0-9/-]+|https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/destinations\/[0-9a-f-]{36})\.webp$/;

export const photoSchema = z.object({
  src: z.string().regex(PHOTO_SRC, "Add a photo."),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  alt: z.string().min(10),
  author: z.string().min(1),
  license: z.string().min(1),
  licenseUrl: webUrl.optional(),
  /** Where the original is published. Absent for photos given to us. */
  sourceUrl: webUrl.optional(),
});

export const destinationSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  name: z.string().min(1),
  /** Name in Nepali, when the source records one. */
  nameNe: z.string().min(1).optional(),
  category: z.enum(categorySlugs),
  province: z.enum(provinceSlugs),
  districts: z.array(z.string().min(1)).min(1),
  coordinates: coordinatesSchema,
  /** Metres above sea level. Omitted for areas that span a range. */
  elevation: z.number().positive().max(8849).optional(),
  elevationNote: z.string().optional(),
  shortDescription: z.string().min(20).max(160),
  description: z.array(z.string().min(40)).min(1),
  highlights: z.array(z.string()).min(1),
  sources: z.array(z.object({ label: z.string().min(1), url: webUrl })).min(1),
  photo: photoSchema,
});

export type CategorySlug = (typeof categorySlugs)[number];
export type ProvinceSlug = (typeof provinceSlugs)[number];
export type Coordinates = z.infer<typeof coordinatesSchema>;
export type Photo = z.infer<typeof photoSchema>;
export type Destination = z.infer<typeof destinationSchema>;

/** The fields client components need; keeps prose out of the browser bundle. */
export type DestinationSummary = Pick<
  Destination,
  | "slug"
  | "name"
  | "nameNe"
  | "category"
  | "province"
  | "districts"
  | "coordinates"
  | "elevation"
  | "shortDescription"
> & { photo: Pick<Photo, "src" | "alt" | "width" | "height"> };
