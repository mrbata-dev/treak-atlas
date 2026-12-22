/**
 * Regenerates src/content/generated/hikes.json.
 *
 * Stops are OpenStreetMap places listed in src/content/hike-stops.json. The
 * line, distance, time and elevation between them come from Valhalla, routed
 * along paths in OpenStreetMap.
 * Usage: node scripts/build-hikes.mjs [--all | slug...]
 * Without arguments, only hikes that have no trail yet are built.
 */
import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";

const API = process.env.ROUTING_API_URL ?? "https://valhalla1.openstreetmap.de";
const file = (name) => new URL(`../src/content/${name}`, import.meta.url);
/** Degrees; about 5 m, so switchbacks survive. */
const TOLERANCE = 0.00005;

function decode(shape) {
  const points = [];
  let index = 0;
  const position = [0, 0];
  while (index < shape.length) {
    for (const axis of [0, 1]) {
      let shift = 0;
      let value = 0;
      let byte;
      do {
        byte = shape.charCodeAt(index++) - 63;
        value |= (byte & 31) << shift;
        shift += 5;
      } while (byte >= 32);
      position[axis] += value & 1 ? ~(value >> 1) : value >> 1;
    }
    points.push([position[1] / 1e6, position[0] / 1e6]);
  }
  return points;
}

function offset([px, py], [ax, ay], [bx, by]) {
  const [dx, dy] = [bx - ax, by - ay];
  const squared = dx * dx + dy * dy;
  const t = squared
    ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / squared))
    : 0;
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}

function simplify(points) {
  if (points.length < 3) return points;
  let [farthest, index] = [0, 0];
  for (let i = 1; i < points.length - 1; i++) {
    const distance = offset(points[i], points[0], points.at(-1));
    if (distance > farthest) [farthest, index] = [distance, i];
  }
  if (farthest <= TOLERANCE) return [points[0], points.at(-1)];
  return [
    ...simplify(points.slice(0, index + 1)).slice(0, -1),
    ...simplify(points.slice(index)),
  ];
}

/** Great enough for switchbacks, small enough to catch a wrong way round. */
const MAX_DETOUR = 4;
const MAX_STOP_GAP_KM = 0.5;

function kilometres([aLon, aLat], [bLon, bLat]) {
  const scale = Math.cos((aLat * Math.PI) / 180);
  return 111.2 * Math.hypot((aLon - bLon) * scale, aLat - bLat);
}

/** Fails the build instead of publishing a detour or a line that stops short. */
function check(slug, stops, legs) {
  const problems = legs.flatMap(({ distanceKm, coordinates }, i) => {
    const [from, to] = [stops[i], stops[i + 1]];
    const ends = [from, to].map(({ position: [lat, lon] }) => [lon, lat]);
    const gap = Math.max(
      kilometres(ends[0], coordinates[0]),
      kilometres(ends[1], coordinates.at(-1)),
    );
    if (
      gap > MAX_STOP_GAP_KM ||
      distanceKm > MAX_DETOUR * kilometres(...ends) + 1
    ) {
      const direct = kilometres(...ends).toFixed(1);
      return `${from.name} > ${to.name}: ${distanceKm} km for ${direct} km direct, ${gap.toFixed(1)} km gap`;
    }
    return [];
  });
  if (problems.length > 0) throw new Error(`${slug}: ${problems.join("; ")}`);
}

const round = (value, digits) => Number(value.toFixed(digits));

async function build({ slug, stops, alpine }) {
  const response = await fetch(new URL("/route", API), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      locations: stops.map(({ position: [lat, lon] }) => ({ lat, lon })),
      costing: "pedestrian",
      costing_options: {
        pedestrian: { max_hiking_difficulty: alpine ? 4 : 3 },
      },
      elevation_interval: 100,
      units: "kilometers",
    }),
    signal: AbortSignal.timeout(30_000),
  });
  const body = await response.json();
  if (!response.ok) throw new Error(`${slug}: ${body.error}`);
  const legs = body.trip.legs.map((leg) => ({
    distanceKm: round(leg.summary.length, 2),
    durationMinutes: Math.round(leg.summary.time / 60),
    coordinates: simplify(decode(leg.shape)).map((point) =>
      point.map((value) => round(value, 5)),
    ),
    elevation: leg.elevation.map(Math.round),
  }));
  check(slug, stops, legs);
  return { slug, legs };
}

const only = process.argv.slice(2);
const output = file("generated/hikes.json");
const saved = existsSync(output)
  ? JSON.parse(await readFile(output, "utf8"))
  : [];
const definitions = JSON.parse(await readFile(file("hike-stops.json"), "utf8"));
const wanted = ({ slug }) =>
  only.length > 0
    ? only.includes("--all") || only.includes(slug)
    : !saved.some((hike) => hike.slug === slug);

const built = new Map(saved.map((hike) => [hike.slug, hike]));
const failures = [];
// One request at a time: the public server is shared.
for (const hike of definitions.filter(wanted)) {
  try {
    const { legs } = await build(hike);
    built.set(hike.slug, { slug: hike.slug, legs });
    const total = legs.reduce((sum, leg) => sum + leg.distanceKm, 0);
    console.log(`${hike.slug}: ${total.toFixed(1)} km, ${legs.length} legs`);
  } catch (error) {
    failures.push(error.message);
    console.error(`FAILED ${error.message}`);
  }
  await new Promise((resolve) => setTimeout(resolve, 1200));
}

await writeFile(
  output,
  JSON.stringify(definitions.flatMap(({ slug }) => built.get(slug) ?? [])),
);
if (failures.length > 0) process.exitCode = 1;
