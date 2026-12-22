"use client";

import { ArrowLeft, Navigation, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  formatDuration,
  formatElevation,
  formatRouteDistance,
} from "@/lib/format";
import type { Hike, HikePlace, HikeStop } from "@/types/hike";
import { CopyLink } from "./copy-link";
import { ElevationChart } from "./elevation-chart";
import { HikePlaces } from "./hike-places";

const ALTITUDE_RISK_M = 2500;

export function HikeDetails(props: {
  hike: Hike;
  onStop: (stop: HikeStop | HikePlace) => void;
  onDirections: (start: HikeStop) => void;
}) {
  const { hike, onStop, onDirections } = props;
  const [start] = hike.stops;
  const end = hike.stops[hike.stops.length - 1];

  return (
    <div>
      <div className="border-b px-4 py-4">
        <h2 className="font-display text-2xl leading-tight font-semibold">
          {hike.name}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed">{hike.summary}</p>
        <p className="mt-3 text-lg font-semibold tabular-nums">
          {formatRouteDistance(hike.distanceKm)},{" "}
          {formatDuration(hike.walkingMinutes)} walking
        </p>
        <p className="text-sm text-muted-foreground">
          One way, {start.name} to {end.name}
        </p>
        <p className="text-sm text-muted-foreground">
          {hike.districts.length === 1 ? "District" : "Districts"}:{" "}
          {hike.districts.join(", ")}
        </p>
        <Button className="mt-4" onClick={() => onDirections(start)}>
          <Navigation aria-hidden />
          Directions to the start
        </Button>
      </div>

      <ul className="space-y-2 border-b bg-highlight/15 px-4 py-3 text-sm">
        {getWarnings(hike).map((warning) => (
          <li key={warning} className="flex gap-2.5">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>{warning}</span>
          </li>
        ))}
      </ul>

      <ElevationChart profile={hike.elevation} />

      <h3 className="px-4 pt-4 pb-1 text-base font-semibold">
        Stops along the way
      </h3>
      <ol>
        {hike.stops.map((stop, index) => {
          const leg = hike.legs[index];
          return (
            <li key={index}>
              <button
                type="button"
                onClick={() => onStop(stop)}
                className="flex w-full items-center gap-3 px-4 py-2 text-left text-sm hover:bg-muted"
              >
                <span
                  aria-hidden
                  className="grid size-6 shrink-0 place-items-center rounded-full bg-forest text-xs font-bold text-white tabular-nums"
                >
                  {index + 1}
                </span>
                <span className="flex-1 font-medium">{stop.name}</span>
                <span className="text-muted-foreground tabular-nums">
                  {formatElevation(stop.elevation)}
                </span>
              </button>
              {leg && (
                <p className="ml-7 border-l-2 border-dotted border-input py-1.5 pl-6 text-sm text-muted-foreground tabular-nums">
                  {formatRouteDistance(leg.distanceKm)},{" "}
                  {formatDuration(leg.walkingMinutes)}
                </p>
              )}
            </li>
          );
        })}
      </ol>

      <HikePlaces places={hike.places} onSelect={onStop} />
      <p className="mt-3 border-t px-4 py-4 text-xs leading-relaxed text-muted-foreground">
        The trail and places come from OpenStreetMap and heights from terrain
        data, so they can differ from signs and guidebooks. The stops are places
        on the route, not a day-by-day plan. Don’t navigate by this map alone.
      </p>
      <div className="px-4 pb-6">
        <CopyLink key={hike.slug} />
      </div>
    </div>
  );
}

function getWarnings(hike: Hike) {
  return [
    hike.notice,
    hike.alpine &&
      "Part of this trail is mapped as alpine hiking, with steep or exposed ground. Snow can close the pass.",
    hike.highest >= ALTITUDE_RISK_M &&
      "This route goes above 2,500 m, where altitude sickness is a real risk. Plan days to acclimatise.",
    "Walking time leaves out rest and nights. Trail conditions aren’t checked, and permits may apply.",
  ].filter((warning): warning is string => Boolean(warning));
}

export function HikeError(props: { onRetry: () => void }) {
  return (
    <div role="alert" className="px-4 py-6">
      <p className="text-sm">This hike couldn’t be loaded.</p>
      <Button className="mt-4" onClick={props.onRetry}>
        Try again
      </Button>
    </div>
  );
}

export function HikeHeading(props: { onBack: (() => void) | null }) {
  if (props.onBack) {
    return (
      <Button variant="ghost" className="mt-3 -ml-2" onClick={props.onBack}>
        <ArrowLeft aria-hidden />
        All hiking routes
      </Button>
    );
  }
  return (
    <h2 className="mt-4 text-base font-semibold">Hiking routes in Nepal</h2>
  );
}
