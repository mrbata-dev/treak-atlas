"use client";

import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDuration, formatRouteDistance } from "@/lib/format";
import type {
  DirectionsErrorCode,
  Place,
  RouteOption,
  RouteStep,
  TravelMode,
} from "@/types/directions";
import { ElevationChart } from "./elevation-chart";
import { StepIcon } from "./step-icon";

/** Beyond this, the end of the line is visibly not the place asked for. */
export const NOTABLE_GAP_KM = 0.3;
const ALTITUDE_RISK_M = 2500;
const LONG_WALK_MINUTES = 8 * 60;

type ResultsProps = {
  routes: RouteOption[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  onStep: (step: RouteStep) => void;
  from: Place;
  to: Place;
  mode: TravelMode;
};

export function RouteResults({
  routes,
  selectedIndex,
  onSelect,
  onStep,
  from,
  to,
  mode,
}: ResultsProps) {
  const route = routes[selectedIndex];
  const warnings = getWarnings(route, from, to, mode);

  return (
    <div>
      <ul aria-label="Routes" className="divide-y border-b">
        {routes.map((option, index) => (
          <li key={index}>
            <button
              type="button"
              aria-pressed={index === selectedIndex}
              onClick={() => onSelect(index)}
              className="flex w-full items-baseline justify-between gap-4 px-4 py-3 text-left hover:bg-muted aria-pressed:bg-accent"
            >
              <span className="min-w-0">
                <span className="block text-xl font-semibold tabular-nums">
                  {formatDuration(option.durationMinutes)}
                </span>
                <span className="block truncate text-sm text-muted-foreground">
                  {option.via ? `via ${option.via}` : "Unnamed roads or trails"}
                </span>
              </span>
              <span className="shrink-0 text-sm font-medium tabular-nums">
                {formatRouteDistance(option.distanceKm)}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {warnings.length > 0 && (
        <ul className="space-y-2 border-b bg-highlight/15 px-4 py-3 text-sm">
          {warnings.map((warning) => (
            <li key={warning} className="flex gap-2.5">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>{warning}</span>
            </li>
          ))}
        </ul>
      )}

      {route.elevation && <ElevationChart profile={route.elevation} />}

      <h2 className="px-4 pt-4 pb-1 text-base font-semibold">Steps</h2>
      <ol className="divide-y">
        {route.steps.map((step, index) => (
          <li key={index}>
            <button
              type="button"
              onClick={() => onStep(step)}
              className="flex w-full gap-3 px-4 py-3 text-left text-sm hover:bg-muted"
            >
              <StepIcon kind={step.kind} />
              <span className="min-w-0">
                <span className="block">{step.instruction}</span>
                {step.distanceKm > 0 && (
                  <span className="mt-0.5 block text-muted-foreground tabular-nums">
                    {formatRouteDistance(step.distanceKm)},{" "}
                    {formatDuration(step.durationMinutes)}
                  </span>
                )}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <p className="border-t px-4 py-4 text-xs leading-relaxed text-muted-foreground">
        Times are estimates from map data. They don’t include live traffic, road
        closures, landslides or weather. Ask locally before you travel.
      </p>
    </div>
  );
}

function getWarnings(
  route: RouteOption,
  from: Place,
  to: Place,
  mode: TravelMode,
) {
  const warnings: string[] = [];
  const network = mode === "driving" ? "mapped road" : "mapped path";
  if (route.startGapKm > NOTABLE_GAP_KM) {
    warnings.push(
      `The route starts ${formatRouteDistance(route.startGapKm)} from ${from.name}, at the nearest ${network}.`,
    );
  }
  if (route.endGapKm > NOTABLE_GAP_KM) {
    warnings.push(
      `The route ends ${formatRouteDistance(route.endGapKm)} short of ${to.name}, at the nearest ${network}. The dotted line is not a path.`,
    );
  }
  if (mode === "walking" && route.durationMinutes > LONG_WALK_MINUTES) {
    warnings.push(
      "This is walking time only, without rest, nights or acclimatisation days. Trails are not checked for current condition, and permits may apply.",
    );
  }
  if (route.elevation && route.elevation.highest >= ALTITUDE_RISK_M) {
    warnings.push(
      "This route goes above 2,500 m, where altitude sickness is a real risk. Plan time to acclimatise.",
    );
  }
  return warnings;
}

const errorMessages: Record<DirectionsErrorCode, string> = {
  "invalid-request": "Choose two places inside Nepal.",
  "no-route": "No connected route was found between these places.",
  "leaves-nepal":
    "The only route found leaves Nepal, so it isn’t shown. The mapped roads may not reach this place from inside the country.",
  "too-far":
    "These places are too far apart for one walking or cycling route. Pick a starting point closer to your destination, such as the town where the road ends.",
  "rate-limited": "Too many requests just now. Wait a minute, then try again.",
  unavailable: "The routing service didn’t respond.",
};

export function RouteError(props: {
  code: DirectionsErrorCode;
  mode: TravelMode;
  onRetry: () => void;
  onModeChange: (mode: TravelMode) => void;
}) {
  const { code, mode, onRetry, onModeChange } = props;
  const canRetry = code === "unavailable" || code === "rate-limited";
  const alternative: TravelMode | null = canRetry
    ? null
    : code === "too-far"
      ? mode === "driving"
        ? null
        : "driving"
      : mode === "walking"
        ? null
        : "walking";
  return (
    <div role="alert" className="px-4 py-6">
      <p className="text-sm leading-relaxed">{errorMessages[code]}</p>
      {canRetry && (
        <Button className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      )}
      {alternative && (
        <Button className="mt-4" onClick={() => onModeChange(alternative)}>
          {alternative === "walking" ? "Try walking" : "Try driving"}
        </Button>
      )}
    </div>
  );
}
