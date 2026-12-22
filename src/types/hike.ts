import type { ElevationProfile } from "./directions";

export type HikeStop = {
  name: string;
  /** [longitude, latitude] */
  position: [number, number];
  /** Metres, from terrain data where the trail passes the stop. */
  elevation: number;
};

export type HikePlaceKind = "view" | "nature" | "temple" | "heritage" | "stay";

/** A named place beside the trail. */
export type HikePlace = {
  name: string;
  kind: HikePlaceKind;
  /** [longitude, latitude] */
  position: [number, number];
  offTrailKm: number;
  /** How far along the trail its nearest point is. */
  atKm: number;
};

export type HikeSummary = {
  slug: string;
  name: string;
  region: string;
  /** Districts the trail crosses, the longest share first. */
  districts: string[];
  summary: string;
  /** Something to settle before planning, such as a restricted area. */
  notice?: string;
  /** Part of the trail is mapped as alpine hiking: steep, exposed ground. */
  alpine: boolean;
  distanceKm: number;
  walkingMinutes: number;
  highest: number;
  /** Middle of the trail, which marks the hike on the overview map. */
  pin: [number, number];
};

export type Hike = HikeSummary & {
  stops: HikeStop[];
  places: HikePlace[];
  /** Trail between consecutive stops, so one fewer than there are stops. */
  legs: { distanceKm: number; walkingMinutes: number }[];
  coordinates: [number, number][];
  elevation: ElevationProfile;
};
