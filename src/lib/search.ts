import type { CategorySlug, ProvinceSlug } from "@/types/destination";

/** Lowercases and strips Latin diacritics, leaving Devanagari vowel signs intact. */
export function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export type SearchEntry = {
  id: string;
  group: "Destinations" | "Provinces" | "Categories";
  label: string;
  detail?: string;
  keywords: string;
  href: string;
};

type IndexInput = {
  destinations: {
    slug: string;
    name: string;
    nameNe?: string;
    province: ProvinceSlug;
    districts: string[];
  }[];
  categories: { slug: CategorySlug; label: string; count: number }[];
  provinces: Record<ProvinceSlug, string>;
};

export function buildSearchIndex({
  destinations,
  categories,
  provinces,
}: IndexInput): SearchEntry[] {
  return [
    ...destinations.map((d) => ({
      id: `destination-${d.slug}`,
      group: "Destinations" as const,
      label: d.name,
      detail: `${d.districts[0]}, ${provinces[d.province]}`,
      keywords: normalizeText([d.name, d.nameNe, ...d.districts].join(" ")),
      href: `/destinations/${d.slug}`,
    })),
    ...categories
      .filter(({ count }) => count > 0)
      .map(({ slug, label, count }) => ({
        id: `category-${slug}`,
        group: "Categories" as const,
        label,
        detail: count === 1 ? "1 place" : `${count} places`,
        keywords: normalizeText(label),
        href: `/destinations?category=${slug}`,
      })),
    ...Object.entries(provinces).map(([slug, label]) => ({
      id: `province-${slug}`,
      group: "Provinces" as const,
      label: `${label} Province`,
      keywords: normalizeText(label),
      href: `/destinations?province=${slug}`,
    })),
  ];
}

/** Matches that start a word rank ahead of matches inside one. */
export function searchEntries(
  index: SearchEntry[],
  query: string,
  limit = 7,
): SearchEntry[] {
  const needle = normalizeText(query);
  if (!needle) return [];
  return index
    .map((entry) => {
      const position = ` ${entry.keywords}`.indexOf(` ${needle}`);
      if (position === 0) return { entry, rank: 0 };
      if (position > 0) return { entry, rank: 1 };
      return { entry, rank: entry.keywords.includes(needle) ? 2 : -1 };
    })
    .filter(({ rank }) => rank >= 0)
    .sort((a, b) => a.rank - b.rank)
    .slice(0, limit)
    .map(({ entry }) => entry);
}
