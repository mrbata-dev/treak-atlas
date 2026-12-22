"use client";

import {
  Binoculars,
  Flower2,
  Landmark,
  Tent,
  TreePine,
  type LucideIcon,
} from "lucide-react";
import { formatRouteDistance } from "@/lib/format";
import type { HikePlace, HikePlaceKind } from "@/types/hike";

const kinds: { kind: HikePlaceKind; label: string; Icon: LucideIcon }[] = [
  { kind: "view", label: "Viewpoints, peaks and passes", Icon: Binoculars },
  { kind: "nature", label: "Lakes, waterfalls and parks", Icon: TreePine },
  { kind: "temple", label: "Temples and monasteries", Icon: Flower2 },
  { kind: "heritage", label: "Heritage and sights", Icon: Landmark },
  { kind: "stay", label: "Camps and huts", Icon: Tent },
];

export function PlaceIcon(props: { kind: HikePlaceKind; className?: string }) {
  const match = kinds.find(({ kind }) => kind === props.kind);
  return match ? <match.Icon className={props.className} aria-hidden /> : null;
}

export function HikePlaces(props: {
  places: HikePlace[];
  onSelect: (place: HikePlace) => void;
}) {
  const { places, onSelect } = props;
  if (places.length === 0) return null;
  return (
    <section aria-labelledby="hike-places" className="mt-3 border-t">
      <h3 id="hike-places" className="px-4 pt-4 text-base font-semibold">
        Places along the route
      </h3>
      <p className="px-4 pt-0.5 text-sm text-muted-foreground">
        Within a short walk of the trail, in walking order.
      </p>
      {kinds.map(({ kind, label, Icon }) => {
        const matches = places.filter((place) => place.kind === kind);
        if (matches.length === 0) return null;
        return (
          <div key={kind} className="pt-4">
            <h4 className="flex items-center gap-2 px-4 text-sm font-medium">
              <Icon className="size-4 text-primary" aria-hidden />
              {label}
            </h4>
            <ul className="mt-1">
              {matches.map((place) => (
                <li key={`${place.name}/${place.position.join()}`}>
                  <button
                    type="button"
                    onClick={() => onSelect(place)}
                    className="flex min-h-9 w-full items-baseline justify-between gap-4 py-1.5 pr-4 pl-10 text-left text-sm hover:bg-muted"
                  >
                    <span>{place.name}</span>
                    <span className="shrink-0 text-muted-foreground tabular-nums">
                      {place.atKm < 0.05
                        ? "at the start"
                        : `at ${formatRouteDistance(place.atKm)}`}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
