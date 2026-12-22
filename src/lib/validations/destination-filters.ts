import { z } from "zod";
import { categorySlugs, provinceSlugs } from "@/types/destination";

export const sortOptions = {
  name: "Name, A to Z",
  highest: "Highest first",
  lowest: "Lowest first",
} as const;

const first = (value: unknown) => (Array.isArray(value) ? value[0] : value);

/** URL input is untrusted: unknown values are dropped rather than rejected. */
export const destinationFiltersSchema = z.object({
  q: z.preprocess(first, z.string().trim().max(80).optional().catch(undefined)),
  category: z.preprocess(
    first,
    z.enum(categorySlugs).optional().catch(undefined),
  ),
  province: z.preprocess(
    first,
    z.enum(provinceSlugs).optional().catch(undefined),
  ),
  sort: z.preprocess(
    first,
    z.enum(["name", "highest", "lowest"]).catch("name"),
  ),
});

export type DestinationFilters = z.infer<typeof destinationFiltersSchema>;
