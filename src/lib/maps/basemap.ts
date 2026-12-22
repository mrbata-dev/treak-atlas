import { NEPAL_BOUNDS, type Coordinates } from "@/types/destination";

/** OpenFreeMap: free vector tiles from OpenStreetMap, no key needed. */
export const mapStyles = {
  light: "https://tiles.openfreemap.org/styles/liberty",
  dark: "https://tiles.openfreemap.org/styles/fiord",
};

const { west, south, east, north } = NEPAL_BOUNDS;
type Bounds = [[number, number], [number, number]];

export const nepalBounds: Bounds = [
  [west, south],
  [east, north],
];

/** Room to move around, without losing the country altogether. */
export const nepalPannable: Bounds = [
  [west - 4, south - 3],
  [east + 4, north + 3],
];

export const isInBounds = ({ latitude, longitude }: Coordinates) =>
  longitude > west && longitude < east && latitude > south && latitude < north;
