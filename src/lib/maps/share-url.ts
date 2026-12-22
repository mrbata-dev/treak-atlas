import {
  coordinateParamSchema,
  travelModes,
  type Place,
  type TravelMode,
} from "@/types/directions";

/** Value of `hike` that shows the list instead of one hike. */
export const ALL_HIKES = "all";

type RouteState = {
  from: Place | null;
  to: Place | null;
  mode: TravelMode;
  /** A hike's slug, ALL_HIKES, or null when planning directions. */
  hike: string | null;
};

function readPlace(params: URLSearchParams, key: "from" | "to"): Place | null {
  const position = coordinateParamSchema.safeParse(params.get(key));
  if (!position.success) return null;
  const name = params.get(`${key}Name`)?.trim().slice(0, 80);
  return { ...position.data, name: name || pinName(position.data) };
}

export function pinName(point: { latitude: number; longitude: number }) {
  return `Pin at ${point.latitude.toFixed(4)}, ${point.longitude.toFixed(4)}`;
}

export function readRouteState(params: URLSearchParams): RouteState {
  const mode = travelModes.find((option) => option === params.get("mode"));
  const hike = params.get("hike") ?? "";
  return {
    from: readPlace(params, "from"),
    to: readPlace(params, "to"),
    mode: mode ?? "driving",
    hike: /^[a-z0-9-]{1,60}$/.test(hike) ? hike : null,
  };
}

export function exploreHref({ from, to, mode, hike }: Partial<RouteState>) {
  const params = new URLSearchParams();
  for (const [key, place] of [
    ["from", from],
    ["to", to],
  ] as const) {
    if (!place) continue;
    params.set(key, `${place.latitude},${place.longitude}`);
    params.set(`${key}Name`, place.name);
  }
  if (mode && mode !== "driving") params.set("mode", mode);
  if (hike) params.set("hike", hike);
  const query = params.toString();
  return query ? `/explore?${query}` : "/explore";
}
