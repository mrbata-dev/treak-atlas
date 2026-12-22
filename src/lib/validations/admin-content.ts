import { z } from "zod";
import { provinceLabels } from "@/content/taxonomy";
import { provincesNear } from "@/lib/maps/provinces";
import { isUploaded, photoHost } from "@/lib/photo-store";
import {
  categorySlugs,
  destinationSchema,
  provinceSlugs,
  type Destination,
  type ProvinceSlug,
} from "@/types/destination";
import { photoLicenses } from "./photo-licenses";

/** One message per form field, keyed by the field's name. */
export type FieldErrors = Record<string, string>;
export type Parsed<T> =
  { ok: true; data: T } | { ok: false; errors: FieldErrors };

const text = (min: number, max: number, message: string) =>
  z.string().min(min, message).max(max, message);

const inputSchema = destinationSchema.extend({
  slug: z
    .string()
    .max(80, "Use a shorter address.")
    .regex(
      /^[a-z0-9]+(-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers and single hyphens.",
    ),
  name: text(2, 60, "Enter a name of 2 to 60 characters."),
  nameNe: z.string().max(80, "Use a shorter name.").optional(),
  category: z.enum(categorySlugs, "Choose a category."),
  province: z.enum(provinceSlugs, "Choose a province."),
  districts: z.array(text(2, 40, "Check the district names.")).min(1, {
    error: "Enter at least one district.",
  }),
  coordinates: z.object(
    { latitude: z.number(), longitude: z.number() },
    "Choose the place on the map.",
  ),
  elevation: z
    .number("Enter metres as a number.")
    .positive("Enter metres above sea level.")
    .max(8849, "Nothing in Nepal is higher than 8,849 m.")
    .optional(),
  elevationNote: z.string().max(200, "Use 200 characters or fewer.").optional(),
  shortDescription: text(70, 160, "Use 70 to 160 characters."),
  description: z
    .array(
      text(40, 2000, "Write at least 40 characters in each paragraph."),
      "Write a description.",
    )
    .min(1, "Write a description."),
  highlights: z
    .array(text(3, 160, "Keep each highlight under 160 characters."))
    .min(1, "Add at least one highlight."),
  sources: destinationSchema.shape.sources.min(1, "Add at least one source."),
});

function toErrors(error: z.ZodError): FieldErrors {
  const errors: FieldErrors = {};
  for (const { path, message } of error.issues) {
    const [field, detail] = path;
    const key = field === "photo" ? `photo.${String(detail)}` : String(field);
    errors[key] ??= message;
  }
  return errors;
}

const list = (value: string, separator: RegExp) =>
  value
    .split(separator)
    .map((entry) => entry.trim())
    .filter(Boolean);

export function parseDestinationForm(form: FormData): Parsed<Destination> {
  const read = (name: string) => String(form.get(name) ?? "").trim();
  const number = (name: string) =>
    read(name) ? Number(read(name)) : undefined;
  const urls = form.getAll("sourceUrl").map((url) => String(url).trim());
  const license = photoLicenses.find(({ name }) => name === read("license"));

  const result = inputSchema.safeParse({
    slug: read("slug"),
    name: read("name"),
    nameNe: read("nameNe") || undefined,
    category: read("category"),
    province: read("province"),
    districts: list(read("districts"), /,/),
    coordinates:
      number("latitude") === undefined || number("longitude") === undefined
        ? undefined
        : { latitude: number("latitude"), longitude: number("longitude") },
    elevation: number("elevation"),
    elevationNote: read("elevationNote") || undefined,
    shortDescription: read("shortDescription"),
    description: list(read("description"), /\r?\n\s*\r?\n/),
    highlights: list(read("highlights"), /\r?\n/),
    sources: form
      .getAll("sourceLabel")
      .map((label, index) => ({
        label: String(label).trim(),
        url: urls[index] ?? "",
      }))
      .filter(({ label, url }) => label || url),
    photo: {
      src: read("photoSrc"),
      width: number("photoWidth"),
      height: number("photoHeight"),
      alt: read("alt"),
      author: read("author"),
      license: license?.name ?? "",
      licenseUrl: license?.url,
      sourceUrl: read("photoSourceUrl") || undefined,
    },
  });

  const errors = result.success ? {} : toErrors(result.error);
  // Clearer than the generic wording for the parts of a photo.
  if (errors["photo.alt"])
    errors["photo.alt"] = "Describe the photo in at least 10 characters.";
  if (errors["photo.author"])
    errors["photo.author"] = "Enter the photographer’s name.";
  if (errors["photo.license"])
    errors["photo.license"] = "Choose how the photo may be used.";
  if (errors.sources)
    errors.sources = "Give each source a name and a full web address.";
  if (license?.needsSource && !read("photoSourceUrl"))
    errors["photo.sourceUrl"] = "This licence needs a link to the original.";

  if (result.success) {
    const { coordinates, province, photo } = result.data;
    const near = provincesNear(coordinates);
    if (near.length === 0) errors.coordinates = "That point is outside Nepal.";
    else if (!near.includes(province))
      errors.province = `That point is in ${near
        .map((slug) => provinceLabels[slug as ProvinceSlug])
        .join(" or ")} Province.`;
    if (isUploaded(photo.src) && new URL(photo.src).host !== photoHost())
      errors["photo.src"] = "Upload the photo here first.";
  }
  if (!result.success || Object.keys(errors).length > 0)
    return { ok: false, errors };
  return { ok: true, data: result.data };
}

const hikeSchema = z.object({
  name: text(2, 60, "Enter a name of 2 to 60 characters."),
  summary: text(40, 160, "Use 40 to 160 characters."),
  notice: z.string().max(300, "Use 300 characters or fewer.").nullable(),
});

export type HikeText = z.infer<typeof hikeSchema>;

export function parseHikeForm(form: FormData): Parsed<HikeText> {
  const read = (name: string) => String(form.get(name) ?? "").trim();
  const result = hikeSchema.safeParse({
    name: read("name"),
    summary: read("summary"),
    notice: read("notice") || null,
  });
  return result.success
    ? { ok: true, data: result.data }
    : { ok: false, errors: toErrors(result.error) };
}
