"use client";

import { Button } from "@/components/ui/button";
import {
  formatDuration,
  formatElevation,
  formatRouteDistance,
} from "@/lib/format";
import {
  mainDistricts,
  noFilters,
  otherDistricts,
  type HikeFilters,
} from "@/lib/hike-filters";
import type { HikeSummary } from "@/types/hike";

const fieldClass =
  "h-11 w-full rounded-md border border-input bg-card px-3 text-base sm:text-sm";

export function HikeFilterForm(props: {
  hikes: HikeSummary[];
  filters: HikeFilters;
  onChange: (filters: HikeFilters) => void;
}) {
  const { hikes, filters, onChange } = props;
  return (
    <div className="mt-3 grid grid-cols-2 gap-2">
      <input
        type="search"
        name="hike-search"
        aria-label="Search hiking routes"
        placeholder="Search hiking routes"
        maxLength={80}
        value={filters.query}
        onChange={(event) =>
          onChange({ ...filters, query: event.target.value })
        }
        className={`${fieldClass} col-span-2 placeholder:text-muted-foreground`}
      />
      <select
        name="hike-district"
        aria-label="District"
        value={filters.district}
        onChange={(event) =>
          onChange({ ...filters, district: event.target.value })
        }
        className={fieldClass}
      >
        <option value="">All districts</option>
        <optgroup label="Around Kathmandu">
          {mainDistricts.map((district) => (
            <option key={district}>{district}</option>
          ))}
        </optgroup>
        <optgroup label="Other districts">
          {otherDistricts(hikes).map((district) => (
            <option key={district}>{district}</option>
          ))}
        </optgroup>
      </select>
      <select
        name="hike-length"
        aria-label="Length"
        value={filters.length}
        onChange={(event) =>
          onChange({
            ...filters,
            length: event.target.value as HikeFilters["length"],
          })
        }
        className={fieldClass}
      >
        <option value="">Any length</option>
        <option value="day">Day hikes</option>
        <option value="long">Longer treks</option>
      </select>
    </div>
  );
}

export function HikeList(props: {
  hikes: HikeSummary[];
  onSelect: (slug: string) => void;
  onFilter: (filters: HikeFilters) => void;
}) {
  const { hikes, onSelect, onFilter } = props;
  return (
    <>
      <p role="status" className="border-b px-4 py-2 text-sm">
        {hikes.length === 0
          ? "No hiking route matches."
          : `${hikes.length} hiking ${hikes.length === 1 ? "route" : "routes"}`}
      </p>
      {hikes.length === 0 && (
        <Button className="m-4" onClick={() => onFilter(noFilters)}>
          Show all routes
        </Button>
      )}
      <ul aria-label="Hiking routes" className="divide-y">
        {hikes.map((hike) => (
          <li key={hike.slug}>
            <button
              type="button"
              onClick={() => onSelect(hike.slug)}
              className="w-full px-4 py-3 text-left hover:bg-muted"
            >
              <span className="block font-semibold">{hike.name}</span>
              <span className="mt-0.5 block text-sm tabular-nums">
                {formatRouteDistance(hike.distanceKm)},{" "}
                {formatDuration(hike.walkingMinutes)}, up to{" "}
                {formatElevation(hike.highest)}
              </span>
              <span className="block text-sm text-muted-foreground">
                {hike.districts.join(", ")}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
