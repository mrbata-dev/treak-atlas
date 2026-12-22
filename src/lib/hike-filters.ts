import { normalizeText } from "@/lib/search";
import type { HikeSummary } from "@/types/hike";

/** Listed first: the districts most visitors can reach from Kathmandu. */
export const mainDistricts = [
  "Kathmandu",
  "Lalitpur",
  "Bhaktapur",
  "Kavre",
  "Nuwakot",
] as const;

/** Up to this much walking fits in one day for most people. */
const DAY_WALK_MINUTES = 7 * 60;

export type HikeFilters = {
  query: string;
  district: string;
  length: "" | "day" | "long";
};

export const noFilters: HikeFilters = { query: "", district: "", length: "" };

export function filterHikes(hikes: HikeSummary[], filters: HikeFilters) {
  const { query, district, length } = filters;
  const terms = normalizeText(query).split(" ").filter(Boolean);
  return hikes.filter((hike) => {
    if (district && !hike.districts.includes(district)) return false;
    const isDayWalk = hike.walkingMinutes <= DAY_WALK_MINUTES;
    if (length && (length === "day") !== isDayWalk) return false;
    const text = normalizeText(
      [hike.name, hike.region, hike.summary, ...hike.districts].join(" "),
    );
    return terms.every((term) => text.includes(term));
  });
}

/** Every other district that has a hike, in alphabetical order. */
export function otherDistricts(hikes: HikeSummary[]) {
  const main: readonly string[] = mainDistricts;
  return [...new Set(hikes.flatMap(({ districts }) => districts))]
    .filter((district) => !main.includes(district))
    .sort((a, b) => a.localeCompare(b));
}
