import type { Hike } from "@/types/hike";

const WIDTH = 640;
const HEIGHT = 420;
const PADDING = 36;

/** The trail's true shape, north up. The interactive map has the terrain. */
export function TrailSketch({ hike }: { hike: Hike }) {
  const { coordinates, stops } = hike;
  const points = [...coordinates, ...stops.map(({ position }) => position)];
  const longitudes = points.map(([longitude]) => longitude);
  const latitudes = points.map(([, latitude]) => latitude);
  const [west, east] = [Math.min(...longitudes), Math.max(...longitudes)];
  const [south, north] = [Math.min(...latitudes), Math.max(...latitudes)];
  const squeeze = Math.cos((((south + north) / 2) * Math.PI) / 180);
  const scale = Math.min(
    (WIDTH - 2 * PADDING) / ((east - west) * squeeze),
    (HEIGHT - 2 * PADDING) / (north - south),
  );
  const left = (WIDTH - (east - west) * squeeze * scale) / 2;
  const top = (HEIGHT - (north - south) * scale) / 2;
  const project = ([longitude, latitude]: [number, number]) => ({
    x: left + (longitude - west) * squeeze * scale,
    y: top + (north - latitude) * scale,
  });
  const path = coordinates
    .map(project)
    .map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`)
    .filter((point, index, all) => point !== all[index - 1])
    .join("L");

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label={`Shape of the ${hike.name} trail, from ${stops[0].name} to ${stops[stops.length - 1].name}`}
      className="w-full rounded-lg bg-map-land"
    >
      <path
        d={`M${path}`}
        fill="none"
        strokeWidth={5}
        strokeLinejoin="round"
        strokeLinecap="round"
        className="stroke-primary"
      />
      {stops.map((stop, index) => {
        const { x, y } = project(stop.position);
        return (
          <g key={index}>
            <circle
              cx={x}
              cy={y}
              r={12}
              strokeWidth={2.5}
              className="fill-forest stroke-white"
            />
            <text
              x={x}
              y={y + 4.5}
              textAnchor="middle"
              className="fill-white text-[13px] font-bold"
            >
              {index + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
