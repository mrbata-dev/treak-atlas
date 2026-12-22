import { formatElevation } from "@/lib/format";
import type { ElevationProfile } from "@/types/directions";

const WIDTH = 320;
const HEIGHT = 72;

export function ElevationChart({ profile }: { profile: ElevationProfile }) {
  const { samples, ascent, descent, highest } = profile;
  const lowest = Math.min(...samples);
  const range = Math.max(highest - lowest, 50);
  const points = samples.map((metres, index) => {
    const x = (index / (samples.length - 1)) * WIDTH;
    const y = HEIGHT - ((metres - lowest) / range) * (HEIGHT - 6);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  });

  return (
    <figure className="border-b px-4 py-4">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={`Elevation along the route, from ${formatElevation(samples[0])} to ${formatElevation(samples[samples.length - 1])}, highest ${formatElevation(highest)}`}
        className="h-18 w-full border-b"
      >
        <path
          d={`M0 ${HEIGHT}L${points.join("L")}L${WIDTH} ${HEIGHT}Z`}
          className="fill-map-land-active"
        />
        <path
          d={`M${points.join("L")}`}
          fill="none"
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
          className="stroke-primary"
        />
      </svg>
      <figcaption className="mt-2 flex flex-wrap justify-between gap-x-4 text-sm tabular-nums">
        <span>Climb {formatElevation(ascent)}</span>
        <span>Descent {formatElevation(descent)}</span>
        <span>Highest {formatElevation(highest)}</span>
      </figcaption>
    </figure>
  );
}
