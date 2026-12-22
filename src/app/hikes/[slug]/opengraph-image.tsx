import { ImageResponse } from "next/og";
import {
  formatDuration,
  formatElevation,
  formatRouteDistance,
} from "@/lib/format";
import { getHike } from "@/services/hike-service";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Hike name, distance and elevation profile";

const CHART_HEIGHT = 230;

/** Share card: the hike's figures above its real elevation profile. */
export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const hike = await getHike((await params).slug);
  if (!hike) return new Response("Not found", { status: 404 });
  const { samples } = hike.elevation;
  const lowest = Math.min(...samples);
  const range = Math.max(...samples) - lowest || 1;
  const points = samples.map((metres, index) => {
    const x = (index / (samples.length - 1)) * size.width;
    const y = CHART_HEIGHT - 40 - ((metres - lowest) / range) * 180;
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  });

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#174c3c",
        color: "#f7f5ef",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          padding: "56px 64px 0",
        }}
      >
        <div style={{ fontSize: 30, color: "#e89a55" }}>TrekAtlas</div>
        <div
          style={{
            marginTop: 20,
            fontSize: hike.name.length > 30 ? 64 : 84,
            lineHeight: 1.05,
            letterSpacing: "-0.02em",
          }}
        >
          {hike.name}
        </div>
        <div style={{ marginTop: 24, fontSize: 34 }}>
          {`${formatRouteDistance(hike.distanceKm)}, ${formatDuration(hike.walkingMinutes)} walking, up to ${formatElevation(hike.highest)}`}
        </div>
      </div>
      <svg
        width={size.width}
        height={CHART_HEIGHT}
        viewBox={`0 0 ${size.width} ${CHART_HEIGHT}`}
      >
        <path
          d={`M0 ${CHART_HEIGHT}L${points.join("L")}L${size.width} ${CHART_HEIGHT}Z`}
          fill="#256b50"
        />
        <path
          d={`M${points.join("L")}`}
          fill="none"
          stroke="#e89a55"
          strokeWidth={5}
        />
      </svg>
    </div>,
    size,
  );
}
