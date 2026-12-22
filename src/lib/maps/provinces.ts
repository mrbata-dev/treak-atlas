import provinceData from "@/content/generated/nepal-provinces.json";
import type { Coordinates } from "@/types/destination";
import { isInsideRing } from "./geo";

/** About 3 km. The outlines are simplified, so borders are only that exact. */
const TOLERANCE = 0.03;

/** Provinces a point is in, or close enough to that the outline can't tell. */
export function provincesNear({ latitude, longitude }: Coordinates) {
  const offsets = [-TOLERANCE, 0, TOLERANCE];
  const points = offsets.flatMap((north) =>
    offsets.map((east) => ({
      latitude: latitude + north,
      longitude: longitude + east,
    })),
  );
  return provinceData.provinces
    .filter(({ rings }) =>
      rings.some((ring) => points.some((point) => isInsideRing(point, ring))),
    )
    .map(({ slug }) => slug);
}
