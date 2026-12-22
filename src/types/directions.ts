import { z } from "zod";
import { coordinatesSchema, type Coordinates } from "./destination";

export const travelModes = ["driving", "walking", "cycling"] as const;
export type TravelMode = (typeof travelModes)[number];

export type Place = Coordinates & { name: string; detail?: string };

export type StepKind =
  | "start"
  | "arrive"
  | "straight"
  | "slight-left"
  | "left"
  | "sharp-left"
  | "slight-right"
  | "right"
  | "sharp-right"
  | "u-turn"
  | "roundabout"
  | "merge"
  | "ferry";

export type RouteStep = {
  kind: StepKind;
  instruction: string;
  distanceKm: number;
  durationMinutes: number;
  /** [longitude, latitude] where the step begins. */
  position: [number, number];
};

export type ElevationProfile = {
  /** Metres above sea level at even spacing along the route. */
  samples: number[];
  ascent: number;
  descent: number;
  highest: number;
};

export type RouteOption = {
  via: string | null;
  distanceKm: number;
  durationMinutes: number;
  coordinates: [number, number][];
  steps: RouteStep[];
  elevation: ElevationProfile | null;
  /** Straight-line gap between a requested point and the mapped network. */
  startGapKm: number;
  endGapKm: number;
};

export type DirectionsErrorCode =
  | "invalid-request"
  | "no-route"
  | "leaves-nepal"
  | "too-far"
  | "rate-limited"
  | "unavailable";

export type DirectionsResult =
  | { ok: true; routes: RouteOption[] }
  | { ok: false; code: DirectionsErrorCode };

/** Parses "28.2097,83.9853". */
export const coordinateParamSchema = z
  .string()
  .regex(/^-?\d{1,3}(\.\d+)?,-?\d{1,3}(\.\d+)?$/)
  .transform((value) => {
    const [latitude, longitude] = value.split(",").map(Number);
    return { latitude, longitude };
  })
  .pipe(coordinatesSchema);

export const directionsQuerySchema = z.object({
  from: coordinateParamSchema,
  to: coordinateParamSchema,
  mode: z.enum(travelModes),
});

export type DirectionsQuery = z.infer<typeof directionsQuerySchema>;
