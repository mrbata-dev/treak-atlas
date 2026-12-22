import { describe, expect, it } from "vitest";
import {
  leavesNepal,
  summarizeElevation,
  toDirections,
} from "@/lib/maps/directions";
import { decodePolyline } from "@/lib/maps/polyline";
import { exploreHref, readRouteState } from "@/lib/maps/share-url";
import { createRateLimiter } from "@/lib/rate-limit";
import { formatDuration, formatRouteDistance } from "@/lib/format";
import { directionsQuerySchema } from "@/types/directions";

function encode(points: [number, number][]) {
  let output = "";
  let previous = [0, 0];
  for (const [longitude, latitude] of points) {
    const current = [Math.round(latitude * 1e6), Math.round(longitude * 1e6)];
    current.forEach((value, index) => {
      const delta = value - previous[index];
      let bits = delta < 0 ? ~(delta << 1) : delta << 1;
      while (bits >= 32) {
        output += String.fromCharCode((32 | (bits & 31)) + 63);
        bits >>= 5;
      }
      output += String.fromCharCode(bits + 63);
    });
    previous = current;
  }
  return output;
}

const kathmandu: [number, number] = [85.32, 27.71];
const pokhara: [number, number] = [83.985, 28.21];
const tibet: [number, number] = [86.85, 28.9];

function trip(points: [number, number][], elevation?: number[]) {
  return {
    summary: { time: 3600, length: 100 },
    legs: [
      {
        shape: encode(points),
        elevation,
        maneuvers: [
          {
            type: 2,
            instruction: "Drive west.",
            time: 3600,
            length: 90,
            begin_shape_index: 0,
            street_names: ["NH17"],
          },
          {
            type: 4,
            instruction: "You have arrived.",
            time: 0,
            length: 0,
            begin_shape_index: points.length - 1,
          },
        ],
      },
    ],
  };
}

const query = {
  from: { latitude: 27.71, longitude: 85.32 },
  to: { latitude: 28.21, longitude: 83.985 },
  mode: "driving" as const,
};

describe("toDirections", () => {
  it("maps a trip to steps, geometry and gaps", () => {
    const result = toDirections({ trip: trip([kathmandu, pokhara]) }, query);
    if (!result.ok) throw new Error(result.code);
    const [route] = result.routes;
    expect(route.via).toBe("NH17");
    expect(route.durationMinutes).toBe(60);
    expect(route.steps.map((step) => step.kind)).toEqual(["start", "arrive"]);
    expect(route.steps[1].position).toEqual(pokhara);
    expect(route.endGapKm).toBeCloseTo(0, 3);
  });

  it("reports how far short a route stops", () => {
    const result = toDirections(
      { trip: trip([kathmandu, [83.985, 28.11]]) },
      query,
    );
    if (!result.ok) throw new Error(result.code);
    expect(result.routes[0].endGapKm).toBeCloseTo(11.1, 1);
  });

  it("drops routes that leave Nepal and keeps the ones that don't", () => {
    const abroad = trip([kathmandu, tibet, pokhara]);
    expect(toDirections({ trip: abroad }, query)).toEqual({
      ok: false,
      code: "leaves-nepal",
    });
    const mixed = toDirections(
      { trip: abroad, alternates: [{ trip: trip([kathmandu, pokhara]) }] },
      query,
    );
    expect(mixed.ok && mixed.routes).toHaveLength(1);
  });

  it("treats an unexpected response as unavailable", () => {
    expect(toDirections({ nope: true }, query)).toEqual({
      ok: false,
      code: "unavailable",
    });
  });
});

describe("route helpers", () => {
  it("decodes what it encodes, including negatives", () => {
    const points: [number, number][] = [kathmandu, pokhara, [-1.5, -2.25]];
    expect(decodePolyline(encode(points))).toEqual(points);
  });

  it("allows routes that stay inside", () => {
    expect(leavesNepal([kathmandu, pokhara])).toBe(false);
    expect(leavesNepal([kathmandu, tibet])).toBe(true);
  });

  it("ignores terrain noise when adding up climbs", () => {
    const profile = summarizeElevation([100, 104, 99, 150, 146, 200, 120]);
    expect(profile).toMatchObject({ ascent: 100, descent: 80, highest: 200 });
  });

  it("bridges cliffs the terrain model mistakes for the path", () => {
    const glitch = [2700, 2710, 2600, 2480, 2900, 3300, 3280, 3180, 2790, 2800];
    const profile = summarizeElevation(glitch);
    expect(profile.highest).toBe(2800);
    expect(profile.ascent).toBeLessThanOrEqual(100);
    const steep = [1000, 1060, 1130, 1190];
    expect(summarizeElevation(steep).samples).toEqual(steep);
  });

  it("formats distance and time", () => {
    expect(formatRouteDistance(0.004)).toBe("10 m");
    expect(formatRouteDistance(0.219)).toBe("220 m");
    expect(formatRouteDistance(3.94)).toBe("3.9 km");
    expect(formatRouteDistance(200.155)).toBe("200 km");
    expect(formatDuration(0.1)).toBe("1 min");
    expect(formatDuration(120)).toBe("2 h");
    expect(formatDuration(358.4)).toBe("5 h 58 min");
  });
});

describe("request handling", () => {
  it("accepts only coordinates inside Nepal and known modes", () => {
    const valid = { from: "27.71,85.32", to: "28.21,83.98", mode: "walking" };
    expect(directionsQuerySchema.safeParse(valid).success).toBe(true);
    for (const change of [
      { from: "51.5,-0.12" },
      { from: "27.71" },
      { to: "abc,def" },
      { mode: "flying" },
    ]) {
      expect(
        directionsQuerySchema.safeParse({ ...valid, ...change }).success,
      ).toBe(false);
    }
  });

  it("round-trips a shared link and ignores bad values", () => {
    const from = { latitude: 27.71, longitude: 85.32, name: "Kathmandu & co" };
    const href = exploreHref({ from, to: null, mode: "walking" });
    const read = (url: string) =>
      readRouteState(new URL(url, "http://x").searchParams);
    expect(read(href)).toEqual({
      from,
      to: null,
      mode: "walking",
      hike: null,
    });
    expect(read("/explore?from=0,0&mode=rocket&hike=../x")).toEqual({
      from: null,
      to: null,
      mode: "driving",
      hike: null,
    });
  });

  it("limits each client separately and resets after the window", () => {
    const isAllowed = createRateLimiter(2, 1000);
    expect([isAllowed("a", 0), isAllowed("a", 1), isAllowed("a", 2)]).toEqual([
      true,
      true,
      false,
    ]);
    expect(isAllowed("b", 3)).toBe(true);
    expect(isAllowed("a", 1001)).toBe(true);
  });
});
