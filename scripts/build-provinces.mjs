/**
 * Regenerates src/content/generated/nepal-provinces.json from geoBoundaries.
 * Usage: node scripts/build-provinces.mjs [local.geojson]
 */
import { readFile, writeFile } from "node:fs/promises";

const META_URL = "https://www.geoboundaries.org/api/current/gbOpen/NPL/ADM1/";
const OUTPUT = new URL(
  "../src/content/generated/nepal-provinces.json",
  import.meta.url,
);
/** Douglas-Peucker tolerance in degrees; about 700 m, under 1px on a 1000px map. */
const TOLERANCE = 0.006;

/** The dataset labels two provinces by their capital instead of their name. */
const PROVINCE_SLUGS = {
  Biratnagar: "koshi",
  Janakpur: "madhesh",
  Bagmati: "bagmati",
  Gandaki: "gandaki",
  Lumbini: "lumbini",
  Karnali: "karnali",
  Sudurpaschim: "sudurpashchim",
};

function distanceToSegment([px, py], [ax, ay], [bx, by]) {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared
    ? Math.max(
        0,
        Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSquared),
      )
    : 0;
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function simplify(points) {
  if (points.length < 3) return points;
  let farthest = 0;
  let index = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const d = distanceToSegment(points[i], points[0], points.at(-1));
    if (d > farthest) [farthest, index] = [d, i];
  }
  if (farthest <= TOLERANCE) return [points[0], points.at(-1)];
  return [
    ...simplify(points.slice(0, index + 1)).slice(0, -1),
    ...simplify(points.slice(index)),
  ];
}

/** Rings are closed, so split them in half to give the algorithm two endpoints. */
function simplifyRing(ring) {
  const middle = Math.floor(ring.length / 2);
  return [
    ...simplify(ring.slice(0, middle + 1)).slice(0, -1),
    ...simplify(ring.slice(middle)),
  ].map(([lon, lat]) => [Number(lon.toFixed(3)), Number(lat.toFixed(3))]);
}

async function loadSource() {
  if (process.argv[2])
    return JSON.parse(await readFile(process.argv[2], "utf8"));
  const meta = await (await fetch(META_URL)).json();
  return (await fetch(meta.simplifiedGeometryGeoJSON)).json();
}

const { features } = await loadSource();
const provinces = features.map(({ properties, geometry }) => {
  const slug = PROVINCE_SLUGS[properties.shapeName];
  if (!slug) throw new Error(`Unknown province: ${properties.shapeName}`);
  const polygons =
    geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  return {
    slug,
    rings: polygons
      .map(([outer]) => simplifyRing(outer))
      .filter((ring) => ring.length > 8),
  };
});

await writeFile(OUTPUT, JSON.stringify({ provinces }));
console.log(
  provinces.map((p) => `${p.slug}: ${p.rings.flat().length} points`).join("\n"),
);
