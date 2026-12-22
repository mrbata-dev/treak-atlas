import Link from "next/link";
import {
  formatDuration,
  formatElevation,
  formatRouteDistance,
} from "@/lib/format";
import type { HikeSummary } from "@/types/hike";

export function HikeLinks(props: { hikes: HikeSummary[]; as?: "h2" | "h3" }) {
  const { hikes, as: Heading = "h3" } = props;
  return (
    <ul className="grid gap-x-12 md:grid-cols-2">
      {hikes.map((hike) => (
        <li key={hike.slug} className="border-t">
          <Link href={`/hikes/${hike.slug}`} className="group block py-5">
            <Heading className="font-display text-2xl font-medium underline-offset-4 group-hover:text-primary group-hover:underline">
              {hike.name}
            </Heading>
            <span className="mt-1 block text-sm tabular-nums">
              {formatRouteDistance(hike.distanceKm)},{" "}
              {formatDuration(hike.walkingMinutes)} walking, up to{" "}
              {formatElevation(hike.highest)}
            </span>
            <span className="mt-1.5 block max-w-[60ch] text-muted-foreground">
              {hike.summary}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
