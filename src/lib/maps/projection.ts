import type { Coordinates } from "@/types/destination";

const BOUNDS = { west: 80.0, east: 88.25, south: 26.3, north: 30.5 };
/** Longitude degrees shrink towards the poles; correct for Nepal's mid-latitude. */
const LONGITUDE_SCALE = Math.cos((28.4 * Math.PI) / 180);

export const MAP_WIDTH = 1000;
const UNITS_PER_DEGREE =
  MAP_WIDTH / ((BOUNDS.east - BOUNDS.west) * LONGITUDE_SCALE);
export const MAP_HEIGHT = Math.round(
  (BOUNDS.north - BOUNDS.south) * UNITS_PER_DEGREE,
);

/** Equirectangular projection into the overview map's SVG units. */
export function project({ latitude, longitude }: Coordinates) {
  return {
    x: (longitude - BOUNDS.west) * LONGITUDE_SCALE * UNITS_PER_DEGREE,
    y: (BOUNDS.north - latitude) * UNITS_PER_DEGREE,
  };
}

export function ringsToPath(rings: number[][][]) {
  return rings
    .map((ring) => {
      const points = ring.map(([longitude, latitude]) => {
        const { x, y } = project({ latitude, longitude });
        return `${x.toFixed(1)} ${y.toFixed(1)}`;
      });
      return `M${points.join("L")}Z`;
    })
    .join("");
}
