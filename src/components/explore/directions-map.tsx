"use client";

import { Mountain } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Map,
  MapControls,
  MapMarker,
  MapPopup,
  MapRoute,
  MarkerContent,
  MarkerTooltip,
  useMap,
} from "@/components/ui/map";
import { pinName } from "@/lib/maps/share-url";
import { NEPAL_BOUNDS, type DestinationSummary } from "@/types/destination";
import type { Place, RouteOption } from "@/types/directions";
import type { HikePlace, HikeStop, HikeSummary } from "@/types/hike";
import { PlaceIcon } from "./hike-places";
import { RouteArrows } from "./route-arrows";
import { NOTABLE_GAP_KM } from "./route-results";

/** OpenFreeMap: free vector tiles from OpenStreetMap, no key needed. */
const styles = {
  light: "https://tiles.openfreemap.org/styles/liberty",
  dark: "https://tiles.openfreemap.org/styles/fiord",
};
const { west, south, east, north } = NEPAL_BOUNDS;
const nepal: [[number, number], [number, number]] = [
  [west, south],
  [east, north],
];
const ROUTE_COLOR = "#1f7a58";
const ALTERNATIVE_COLOR = "#8a968f";

export type MapLine = Pick<
  RouteOption,
  "coordinates" | "startGapKm" | "endGapKm"
>;
export type MapPoint = { position: [number, number] };

type Props = {
  destinations: DestinationSummary[];
  from: Place | null;
  to: Place | null;
  /** Shown as pins at the middle of their trail while choosing a hike. */
  hikes: HikeSummary[];
  /** Numbered stops of the open hike. */
  stops: HikeStop[];
  /** Places beside the open hike. */
  places: HikePlace[];
  routes: MapLine[];
  selectedIndex: number;
  activeStep: MapPoint | null;
  onSelectRoute: (index: number) => void;
  onSetEnd: (end: "from" | "to", place: Place) => void;
  onSelectHike: (slug: string) => void;
  onSelectStop: (stop: HikeStop | HikePlace) => void;
};

type Focus = Place & { slug?: string };

export default function DirectionsMap({
  destinations,
  hikes,
  stops,
  places,
  from,
  to,
  routes,
  selectedIndex,
  activeStep,
  onSelectRoute,
  onSetEnd,
  onSelectHike,
  onSelectStop,
}: Props) {
  const [focus, setFocus] = useState<Focus | null>(null);
  const route = routes[selectedIndex];

  return (
    <Map
      styles={styles}
      bounds={nepal}
      fitBoundsOptions={{ padding: 24 }}
      maxBounds={[
        [west - 4, south - 3],
        [east + 4, north + 3],
      ]}
      attributionControl={{
        compact: true,
        customAttribution: "Routes: Valhalla",
      }}
    >
      <MapControls position="top-right" showCompass showFullscreen />
      <FitView from={from} to={to} route={route} hikes={hikes} />
      <StepView step={activeStep} />
      <MapClicks onPick={setFocus} />

      {routes.map(
        (option, index) =>
          index !== selectedIndex && (
            <MapRoute
              key={index}
              id={`route-option-${index}`}
              coordinates={option.coordinates}
              color={ALTERNATIVE_COLOR}
              width={5}
              opacity={0.75}
              onClick={() => onSelectRoute(index)}
            />
          ),
      )}
      {route && (
        <>
          <MapRoute
            id="route-option-selected"
            coordinates={route.coordinates}
            color={ROUTE_COLOR}
            width={7}
            opacity={1}
            active
            interactive={false}
          />
          <RouteArrows coordinates={route.coordinates} />
          {from && route.startGapKm > NOTABLE_GAP_KM && (
            <Gap id="gap-start" place={from} end={route.coordinates[0]} />
          )}
          {to && route.endGapKm > NOTABLE_GAP_KM && (
            <Gap
              id="gap-end"
              place={to}
              end={route.coordinates[route.coordinates.length - 1]}
            />
          )}
        </>
      )}

      {destinations.map(({ slug, name, coordinates }) => (
        <MapMarker
          key={slug}
          {...coordinates}
          onClick={() => setFocus({ slug, name, ...coordinates })}
        >
          <MarkerContent>
            <span className="block size-3.5 rounded-full border-2 border-white bg-forest shadow-sm transition-transform hover:scale-125" />
          </MarkerContent>
          <MarkerTooltip>{name}</MarkerTooltip>
        </MapMarker>
      ))}

      {hikes.map(({ slug, name, pin }) => (
        <MapMarker
          key={slug}
          longitude={pin[0]}
          latitude={pin[1]}
          onClick={() => onSelectHike(slug)}
        >
          <MarkerContent>
            <span className="grid size-7 place-items-center rounded-full border-2 border-white bg-forest text-white shadow-md transition-transform hover:scale-110">
              <Mountain className="size-4" aria-hidden />
            </span>
          </MarkerContent>
          <MarkerTooltip>{name}</MarkerTooltip>
        </MapMarker>
      ))}
      {places.map((place) => (
        <MapMarker
          key={`${place.name}/${place.position.join()}`}
          longitude={place.position[0]}
          latitude={place.position[1]}
          onClick={() => onSelectStop(place)}
        >
          <MarkerContent>
            <span className="grid size-6 place-items-center rounded-full border border-forest bg-white text-forest shadow-sm">
              <PlaceIcon kind={place.kind} className="size-3.5" />
            </span>
          </MarkerContent>
          <MarkerTooltip>{place.name}</MarkerTooltip>
        </MapMarker>
      ))}
      {stops.map((stop, index) => (
        <MapMarker
          key={index}
          longitude={stop.position[0]}
          latitude={stop.position[1]}
          onClick={() => onSelectStop(stop)}
        >
          <MarkerContent>
            <span className="grid size-6 place-items-center rounded-full border-2 border-white bg-forest text-xs font-bold text-white tabular-nums shadow-md">
              {index + 1}
            </span>
          </MarkerContent>
          <MarkerTooltip>{stop.name}</MarkerTooltip>
        </MapMarker>
      ))}

      {from && <EndMarker place={from} letter="A" />}
      {to && <EndMarker place={to} letter="B" />}
      {activeStep && (
        <MapMarker
          longitude={activeStep.position[0]}
          latitude={activeStep.position[1]}
        >
          <MarkerContent>
            <span className="block size-4 rounded-full border-3 border-highlight bg-white" />
          </MarkerContent>
        </MapMarker>
      )}

      {focus && (
        <MapPopup
          key={`${focus.latitude},${focus.longitude}`}
          longitude={focus.longitude}
          latitude={focus.latitude}
          onClose={() => setFocus(null)}
          closeButton
        >
          <div className="min-w-44">
            <p className="pr-6 text-sm font-semibold">{focus.name}</p>
            <div className="mt-3 grid gap-1.5">
              {(["from", "to"] as const).map((end) => (
                <Button
                  key={end}
                  size="sm"
                  variant={end === "to" ? "default" : "outline"}
                  onClick={() => {
                    onSetEnd(end, focus);
                    setFocus(null);
                  }}
                >
                  Directions {end} here
                </Button>
              ))}
              {focus.slug && (
                <Button asChild size="sm" variant="link">
                  <Link href={`/destinations/${focus.slug}`}>View details</Link>
                </Button>
              )}
            </div>
          </div>
        </MapPopup>
      )}
    </Map>
  );
}

function EndMarker({ place, letter }: { place: Place; letter: "A" | "B" }) {
  return (
    <MapMarker
      longitude={place.longitude}
      latitude={place.latitude}
      anchor="bottom"
    >
      <MarkerContent>
        <svg viewBox="0 0 32 42" className="h-10 w-8 drop-shadow-md">
          <path
            d="M16 41C10 31 2 24 2 15a14 14 0 1 1 28 0c0 9-8 16-14 26Z"
            strokeWidth={2}
            className={
              letter === "A"
                ? "fill-forest stroke-white"
                : "fill-highlight stroke-white"
            }
          />
          <text
            x={16}
            y={21}
            textAnchor="middle"
            className={
              letter === "A"
                ? "fill-white text-[15px] font-bold"
                : "fill-highlight-foreground text-[15px] font-bold"
            }
          >
            {letter}
          </text>
        </svg>
      </MarkerContent>
      <MarkerTooltip>{place.name}</MarkerTooltip>
    </MapMarker>
  );
}

/** Joins a place to the network. Dotted, because it is not a real path. */
function Gap(props: { id: string; place: Place; end: [number, number] }) {
  return (
    <MapRoute
      id={props.id}
      coordinates={[props.end, [props.place.longitude, props.place.latitude]]}
      color={ALTERNATIVE_COLOR}
      width={4}
      dashArray={[0.5, 2]}
      interactive={false}
    />
  );
}

function FitView(props: {
  from: Place | null;
  to: Place | null;
  route: MapLine | undefined;
  hikes: HikeSummary[];
}) {
  const { from, to, route, hikes } = props;
  const { map, isLoaded } = useMap();

  useEffect(() => {
    if (!map || !isLoaded) return;
    const points: [number, number][] = [from, to].flatMap((place) =>
      place ? [[place.longitude, place.latitude] as [number, number]] : [],
    );
    if (route) points.push(...route.coordinates);
    points.push(...hikes.map(({ pin }) => pin));
    if (points.length === 0) return;
    if (points.length === 1) {
      map.easeTo({ center: points[0], zoom: Math.max(map.getZoom(), 10) });
      return;
    }
    const longitudes = points.map(([longitude]) => longitude);
    const latitudes = points.map(([, latitude]) => latitude);
    map.fitBounds(
      [
        [
          longitudes.reduce((a, b) => Math.min(a, b)),
          latitudes.reduce((a, b) => Math.min(a, b)),
        ],
        [
          longitudes.reduce((a, b) => Math.max(a, b)),
          latitudes.reduce((a, b) => Math.max(a, b)),
        ],
      ],
      { padding: 64, maxZoom: 15 },
    );
  }, [map, isLoaded, from, to, route, hikes]);

  return null;
}

function StepView({ step }: { step: MapPoint | null }) {
  const { map } = useMap();
  useEffect(() => {
    if (map && step) map.easeTo({ center: step.position, zoom: 15 });
  }, [map, step]);
  return null;
}

/** Offers directions for any point, except when a marker or route was hit. */
function MapClicks({ onPick }: { onPick: (place: Focus) => void }) {
  const { map, isLoaded } = useMap();
  useEffect(() => {
    if (!map || !isLoaded) return;
    const handleClick = (event: {
      point: { x: number; y: number };
      lngLat: { lng: number; lat: number };
      originalEvent: MouseEvent;
    }) => {
      const target = event.originalEvent.target as Element;
      if (target.closest(".maplibregl-marker, .maplibregl-popup")) return;
      const hitRoute = map
        .queryRenderedFeatures([event.point.x, event.point.y])
        .some(({ layer }) => layer.id.includes("route-option"));
      const { lng: longitude, lat: latitude } = event.lngLat;
      const inside =
        longitude > west &&
        longitude < east &&
        latitude > south &&
        latitude < north;
      if (hitRoute || !inside) return;
      onPick({ longitude, latitude, name: pinName({ latitude, longitude }) });
    };
    map.on("click", handleClick);
    return () => {
      map.off("click", handleClick);
    };
  }, [map, isLoaded, onPick]);
  return null;
}
