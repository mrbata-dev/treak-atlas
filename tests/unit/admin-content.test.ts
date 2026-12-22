import { afterEach, describe, expect, it, vi } from "vitest";
import { destinations } from "@/content/destinations";
import { sourceHikes } from "@/content/hike-data";
import { photoHost, shareImage } from "@/lib/photo-store";
import { suggestSlug } from "@/lib/slug";
import {
  parseDestinationForm,
  parseHikeForm,
} from "@/lib/validations/admin-content";
import type { Destination } from "@/types/destination";

/** The form an admin would send if they opened this place and pressed Save. */
function toForm(place: Destination, changes: Record<string, string> = {}) {
  const form = new FormData();
  const values = {
    slug: place.slug,
    name: place.name,
    nameNe: place.nameNe ?? "",
    category: place.category,
    province: place.province,
    districts: place.districts.join(", "),
    latitude: String(place.coordinates.latitude),
    longitude: String(place.coordinates.longitude),
    elevation: String(place.elevation ?? ""),
    elevationNote: place.elevationNote ?? "",
    shortDescription: place.shortDescription,
    description: place.description.join("\r\n\r\n"),
    highlights: place.highlights.join("\r\n"),
    photoSrc: place.photo.src,
    photoWidth: String(place.photo.width),
    photoHeight: String(place.photo.height),
    alt: place.photo.alt,
    author: place.photo.author,
    license: place.photo.license,
    photoSourceUrl: place.photo.sourceUrl ?? "",
    ...changes,
  };
  for (const [name, value] of Object.entries(values)) form.set(name, value);
  for (const { label, url } of place.sources) {
    form.append("sourceLabel", label);
    form.append("sourceUrl", changes.badSource ?? url);
  }
  return form;
}

const [kathmandu] = destinations;
const errorsFor = (changes: Record<string, string>) => {
  const result = parseDestinationForm(toForm(kathmandu, changes));
  return result.ok ? {} : result.errors;
};

afterEach(() => vi.unstubAllEnvs());

describe("destination form", () => {
  it.each(destinations.map((place) => [place.slug, place] as const))(
    "saves %s unchanged",
    (_, place) => {
      expect(parseDestinationForm(toForm(place))).toEqual({
        ok: true,
        data: place,
      });
    },
  );

  it.each([
    ["slug", { slug: "../admin" }],
    ["name", { name: "" }],
    ["category", { category: "hotels" }],
    ["province", { province: "gandaki" }],
    ["coordinates", { latitude: "" }],
    ["coordinates", { latitude: "abc" }],
    ["coordinates", { latitude: "28.6", longitude: "80.02" }],
    ["elevation", { elevation: "9000" }],
    ["shortDescription", { shortDescription: "Too short." }],
    ["description", { description: "" }],
    ["highlights", { highlights: " \n " }],
    ["sources", { badSource: "javascript:alert(1)" }],
    ["photo.src", { photoSrc: "" }],
    ["photo.src", { photoSrc: "https://evil.example/a.webp" }],
    ["photo.author", { author: "" }],
    ["photo.license", { license: "CC BY-NC 4.0" }],
    ["photo.sourceUrl", { photoSourceUrl: "" }],
    ["photo.sourceUrl", { photoSourceUrl: "javascript:alert(1)" }],
  ])("explains a wrong %s", (field, changes) => {
    expect(
      errorsFor(changes as unknown as Record<string, string>),
    ).toHaveProperty([field]);
  });

  it("accepts uploads from our own photo store only", () => {
    vi.stubEnv("BLOB_READ_WRITE_TOKEN", "vercel_blob_rw_AbC123_secret");
    const file = "destinations/0b8f7a52-9d0a-4c0e-8a49-0d8f3a6f1c11.webp";
    const upload = (store: string) => ({
      photoSrc: `https://${store}.public.blob.vercel-storage.com/${file}`,
      license: "used with permission",
      photoSourceUrl: "",
    });
    expect(errorsFor(upload("abc123"))).toEqual({});
    expect(errorsFor(upload("other"))).toHaveProperty(["photo.src"]);
  });
});

describe("hike form", () => {
  it("accepts the text of every hike", () => {
    for (const { slug, name, summary, notice } of sourceHikes) {
      const form = new FormData();
      form.set("name", name);
      form.set("summary", summary);
      form.set("notice", notice ?? "");
      expect([slug, parseHikeForm(form)]).toEqual([
        slug,
        { ok: true, data: { name, summary, notice: notice ?? null } },
      ]);
    }
  });
});

describe("photo addresses", () => {
  it("finds the store and the link preview image", () => {
    expect(photoHost("vercel_blob_rw_AbC_x")).toBe(
      "abc.public.blob.vercel-storage.com",
    );
    expect(photoHost("")).toBeNull();
    expect(shareImage("/images/destinations/pokhara.webp")).toBe(
      "/og/pokhara.jpg",
    );
    expect(shareImage("https://s.example/destinations/a.webp")).toBe(
      "https://s.example/destinations/a-share.jpg",
    );
  });
});

describe("web address", () => {
  it("is made from the name", () => {
    expect(suggestSlug("Rara Lake")).toBe("rara-lake");
    expect(suggestSlug("  Lo Manthang’s Café! ")).toBe("lo-manthangs-cafe");
    expect(suggestSlug("पोखरा")).toBe("");
  });
});
