import type { CategorySlug, ProvinceSlug } from "@/types/destination";

export const categoryLabels: Record<CategorySlug, string> = {
  trekking: "Trekking",
  lakes: "Lakes",
  cultural: "Cultural",
  wildlife: "Wildlife",
  viewpoints: "Viewpoints",
  cities: "Cities",
};

/** For describing one place, where the plural filter label reads wrongly. */
export const categoryNouns: Record<CategorySlug, string> = {
  trekking: "Trekking area",
  lakes: "Lake",
  cultural: "Cultural site",
  wildlife: "Wildlife area",
  viewpoints: "Viewpoint",
  cities: "City",
};

export const provinceLabels: Record<ProvinceSlug, string> = {
  koshi: "Koshi",
  madhesh: "Madhesh",
  bagmati: "Bagmati",
  gandaki: "Gandaki",
  lumbini: "Lumbini",
  karnali: "Karnali",
  sudurpashchim: "Sudurpashchim",
};
