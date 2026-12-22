"use client";

import { ArrowUpDown, Bike, Car, Footprints, Mountain } from "lucide-react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { useDirections } from "@/hooks/use-directions";
import { useHike } from "@/hooks/use-hike";
import { filterHikes, noFilters } from "@/lib/hike-filters";
import { ALL_HIKES, exploreHref, readRouteState } from "@/lib/maps/share-url";
import {
  coordinatesSchema,
  type DestinationSummary,
} from "@/types/destination";
import type { Place, TravelMode } from "@/types/directions";
import type { HikePlace, HikeStop, HikeSummary } from "@/types/hike";
import { CopyLink } from "./copy-link";
import type { MapLine, MapPoint } from "./directions-map";
import { HikeFilterForm, HikeList } from "./hike-list";
import { HikeDetails, HikeError, HikeHeading } from "./hike-panel";
import { PlaceInput } from "./place-input";
import { RouteError, RouteResults } from "./route-results";

const DirectionsMap = dynamic(() => import("./directions-map"), {
  ssr: false,
  loading: () => <div className="h-full animate-pulse bg-muted" />,
});

const modes = [
  { value: "driving", label: "Drive", Icon: Car },
  { value: "walking", label: "Walk", Icon: Footprints },
  { value: "cycling", label: "Cycle", Icon: Bike },
] as const;

/** Stable empties, so the map does not refit on every render. */
const noHikes: HikeSummary[] = [];
const noStops: HikeStop[] = [];
const noPlaces: HikePlace[] = [];

/** The URL is the state, so every route can be shared, bookmarked and undone. */
export function Explore({
  destinations,
  hikes,
}: {
  destinations: DestinationSummary[];
  hikes: HikeSummary[];
}) {
  const searchParams = useSearchParams();
  const state = readRouteState(new URLSearchParams(searchParams));
  // Rebuilt from the URL on every render; keep identity stable for effects.
  const [stable, setStable] = useState(state);
  if (JSON.stringify(stable) !== JSON.stringify(state)) setStable(state);
  const { from, to, mode } = stable;
  const hiking = stable.hike !== null;
  const hikeSlug = stable.hike === ALL_HIKES ? null : stable.hike;

  const directions = useDirections(
    hiking ? null : from,
    hiking ? null : to,
    mode,
  );
  const { result, isLoading, retry } = directions;
  const trail = useHike(hikeSlug);
  const { hike } = trail;
  const key = hiking ? stable.hike : directions.key;
  const [selection, setSelection] = useState<{
    key: string | null;
    index: number;
    step: MapPoint | null;
  }>({ key: null, index: 0, step: null });
  const current =
    selection.key === key ? selection : { key, index: 0, step: null };

  const [locationError, setLocationError] = useState<string | null>(null);

  function update(changes: Partial<typeof stable>) {
    setLocationError(null);
    window.history.pushState(null, "", exploreHref({ ...stable, ...changes }));
  }

  function locate(end: "from" | "to") {
    if (!navigator.geolocation) {
      setLocationError("This browser can’t share your location.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const { latitude, longitude } = coords;
        if (coordinatesSchema.safeParse({ latitude, longitude }).success) {
          update({ [end]: { latitude, longitude, name: "My location" } });
        } else {
          setLocationError(
            "You appear to be outside Nepal. Search for a place, or click the map.",
          );
        }
      },
      () =>
        setLocationError(
          "Your location isn’t available. Allow access in the browser, or search for a place.",
        ),
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  }

  const routes = result?.ok ? result.routes : [];
  const lines = useMemo<MapLine[]>(
    () =>
      hike
        ? [{ coordinates: hike.coordinates, startGapKm: 0, endGapKm: 0 }]
        : [],
    [hike],
  );
  const [filters, setFilters] = useState(noFilters);
  const matchingHikes = useMemo(
    () => filterHikes(hikes, filters),
    [hikes, filters],
  );
  const showStop = ({ position }: MapPoint) =>
    setSelection({ key, index: 0, step: { position } });

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] lg:h-[calc(100svh-4rem)] lg:grid-cols-[24rem_minmax(0,1fr)] lg:grid-rows-[auto_minmax(0,1fr)]">
      <section aria-label="Plan a route" className="border-b p-4 lg:border-r">
        <h1 className="sr-only">Map and directions</h1>
        <div
          role="group"
          aria-label="Way of travelling"
          className="grid grid-cols-4 gap-1.5"
        >
          {modes.map(({ value, label, Icon }) => (
            <Button
              key={value}
              variant={!hiking && mode === value ? "default" : "outline"}
              aria-pressed={!hiking && mode === value}
              onClick={() => update({ mode: value, hike: null })}
              className="gap-1.5 px-2 shadow-none"
            >
              <Icon aria-hidden />
              {label}
            </Button>
          ))}
          <Button
            variant={hiking ? "default" : "outline"}
            aria-pressed={hiking}
            onClick={() => update({ hike: ALL_HIKES })}
            className="gap-1.5 px-2 shadow-none"
          >
            <Mountain aria-hidden />
            Hike
          </Button>
        </div>
        {hiking ? (
          <>
            <HikeHeading
              onBack={hikeSlug ? () => update({ hike: ALL_HIKES }) : null}
            />
            {!hikeSlug && (
              <HikeFilterForm
                hikes={hikes}
                filters={filters}
                onChange={setFilters}
              />
            )}
          </>
        ) : (
          <div className="mt-3 flex items-center gap-2">
            <div className="min-w-0 flex-1 space-y-2">
              <PlaceInput
                label="From"
                placeholder="Choose a starting point"
                value={from}
                onChange={(place) => update({ from: place })}
                onUseLocation={() => locate("from")}
              />
              <PlaceInput
                label="To"
                placeholder="Choose a destination"
                value={to}
                onChange={(place) => update({ to: place })}
                onUseLocation={() => locate("to")}
              />
            </div>
            <Button
              variant="ghost"
              size="icon-lg"
              aria-label="Swap start and destination"
              disabled={!from && !to}
              onClick={() => update({ from: to, to: from })}
            >
              <ArrowUpDown aria-hidden />
            </Button>
          </div>
        )}
        {locationError && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {locationError}
          </p>
        )}
      </section>

      <div className="h-[55svh] min-h-80 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:h-auto">
        <DirectionsMap
          destinations={hiking ? [] : destinations}
          hikes={hiking && !hikeSlug ? matchingHikes : noHikes}
          stops={hike?.stops ?? noStops}
          places={hike?.places ?? noPlaces}
          onSelectHike={(slug) => update({ hike: slug })}
          onSelectStop={showStop}
          from={hiking ? null : from}
          to={hiking ? null : to}
          routes={hiking ? lines : routes}
          selectedIndex={current.index}
          activeStep={current.step}
          onSelectRoute={(index) => setSelection({ key, index, step: null })}
          onSetEnd={(end, { latitude, longitude, name }) =>
            update({ hike: null, [end]: { latitude, longitude, name } })
          }
        />
      </div>

      <section
        aria-label="Route details"
        aria-busy={isLoading || trail.isLoading}
        className="lg:overflow-y-auto lg:border-r"
      >
        {from && to && result?.ok && (
          <>
            <RouteResults
              routes={routes}
              selectedIndex={current.index}
              onSelect={(index) => setSelection({ key, index, step: null })}
              onStep={(step) =>
                setSelection({ key, index: current.index, step: { ...step } })
              }
              from={from}
              to={to}
              mode={mode}
            />
            <div className="px-4 pb-6">
              <CopyLink key={`${key}/${current.index}`} />
            </div>
          </>
        )}
        {result && !result.ok && (
          <RouteError
            code={result.code}
            mode={mode}
            onRetry={retry}
            onModeChange={(next: TravelMode) => update({ mode: next })}
          />
        )}
        {(isLoading || trail.isLoading) && <ResultsSkeleton />}
        {hiking && !hikeSlug && (
          <HikeList
            hikes={matchingHikes}
            onSelect={(slug) => update({ hike: slug })}
            onFilter={setFilters}
          />
        )}
        {hike && (
          <HikeDetails
            hike={hike}
            onStop={showStop}
            onDirections={({ name, position: [longitude, latitude] }) =>
              update({
                hike: null,
                mode: "driving",
                to: { name, latitude, longitude },
              })
            }
          />
        )}
        {trail.failed && <HikeError onRetry={trail.retry} />}
        {!key && (
          <Suggestions
            hasStart={from !== null}
            onPick={update}
            destinations={destinations}
          />
        )}
      </section>
    </div>
  );
}

function ResultsSkeleton() {
  return (
    <div role="status" className="animate-pulse p-4">
      <span className="sr-only">Finding routes</span>
      {[1, 2, 3, 4].map((row) => (
        <div key={row} className="mb-5">
          <div className="h-5 w-2/5 rounded-sm bg-muted" />
          <div className="mt-2 h-4 w-3/5 rounded-sm bg-muted" />
        </div>
      ))}
    </div>
  );
}

function Suggestions(props: {
  hasStart: boolean;
  destinations: DestinationSummary[];
  onPick: (changes: { from?: Place; to?: Place }) => void;
}) {
  const { hasStart, destinations, onPick } = props;
  return (
    <div className="px-4 py-4">
      <h2 className="text-base font-semibold">
        {hasStart ? "Where to?" : "Where are you starting?"}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Search above, click anywhere on the map, or pick a place.
      </p>
      <ul className="mt-3 divide-y border-y">
        {destinations.map(({ slug, name, districts, coordinates }) => (
          <li key={slug}>
            <button
              type="button"
              onClick={() =>
                onPick({ [hasStart ? "to" : "from"]: { name, ...coordinates } })
              }
              className="flex w-full items-baseline justify-between gap-4 py-2.5 text-left text-sm hover:text-primary"
            >
              <span className="font-medium">{name}</span>
              <span className="text-xs text-muted-foreground">
                {districts[0]}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
