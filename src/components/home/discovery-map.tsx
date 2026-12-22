"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { categoryNouns, provinceLabels } from "@/content/taxonomy";
import { formatElevation } from "@/lib/format";
import { MAP_HEIGHT, MAP_WIDTH, project } from "@/lib/maps/projection";
import { cn } from "@/lib/utils";
import type {
  CategorySlug,
  DestinationSummary,
  ProvinceSlug,
} from "@/types/destination";

/** Rounded because browsers shorten long values, which breaks hydration. */
const toPercent = (ratio: number) => `${(ratio * 100).toFixed(2)}%`;

type Props = {
  destinations: DestinationSummary[];
  categories: { slug: CategorySlug; label: string; count: number }[];
  provinces: { slug: ProvinceSlug; path: string }[];
  initialSlug: string;
};

export function DiscoveryMap({
  destinations,
  categories,
  provinces,
  initialSlug,
}: Props) {
  const [category, setCategory] = useState<CategorySlug | null>(null);
  const [selectedSlug, setSelectedSlug] = useState(initialSlug);

  const visible = destinations.filter(
    (d) => category === null || d.category === category,
  );
  const selected =
    visible.find((d) => d.slug === selectedSlug) ??
    visible[0] ??
    destinations[0];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-12">
      <div className="min-w-0">
        <div
          role="group"
          aria-label="Filter the map by category"
          className="flex flex-wrap gap-2"
        >
          <FilterButton
            pressed={category === null}
            onClick={() => setCategory(null)}
          >
            All places
          </FilterButton>
          {categories.map(({ slug, label }) => (
            <FilterButton
              key={slug}
              pressed={category === slug}
              onClick={() => setCategory(slug)}
            >
              {label}
            </FilterButton>
          ))}
        </div>

        <div className="relative mt-6">
          <svg
            viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
            className="block w-full"
            role="img"
            aria-label={`Map of Nepal's seven provinces with ${provinceLabels[selected.province]} Province highlighted`}
          >
            {provinces.map(({ slug, path }) => (
              <path
                key={slug}
                d={path}
                className={cn(
                  "stroke-map-border transition-colors duration-300",
                  slug === selected.province
                    ? "fill-map-land-active"
                    : "fill-map-land",
                )}
                strokeWidth={2}
                strokeLinejoin="round"
              />
            ))}
          </svg>
          {visible.map((destination) => {
            const { x, y } = project(destination.coordinates);
            const isSelected = destination.slug === selected.slug;
            return (
              <button
                key={destination.slug}
                type="button"
                aria-pressed={isSelected}
                aria-label={destination.name}
                title={destination.name}
                onClick={() => setSelectedSlug(destination.slug)}
                style={{
                  left: toPercent(x / MAP_WIDTH),
                  top: toPercent(y / MAP_HEIGHT),
                }}
                className={cn(
                  "group absolute grid size-6 -translate-1/2 place-items-center rounded-full hover:z-10 focus-visible:z-10",
                  isSelected && "z-10",
                )}
              >
                <span
                  className={cn(
                    "rounded-full border-2 border-background transition-all duration-300 ease-out-expo",
                    isSelected
                      ? "size-5 bg-highlight"
                      : "size-3 bg-map-pin group-hover:size-4 sm:size-3.5",
                  )}
                />
              </button>
            );
          })}
        </div>

        {/* Names in text: the comfortable target on touch, where pins sit close. */}
        <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-1">
          {visible.map((destination) => (
            <li key={destination.slug}>
              <button
                type="button"
                aria-pressed={destination.slug === selected.slug}
                onClick={() => setSelectedSlug(destination.slug)}
                className="py-1.5 text-sm text-muted-foreground underline-offset-4 hover:text-foreground aria-pressed:font-medium aria-pressed:text-foreground aria-pressed:underline aria-pressed:decoration-highlight aria-pressed:decoration-2"
              >
                {destination.name}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <SelectedPlace destination={selected} />
    </div>
  );
}

function FilterButton(props: {
  pressed: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Button
      type="button"
      variant={props.pressed ? "default" : "outline"}
      aria-pressed={props.pressed}
      onClick={props.onClick}
      className="shadow-none"
    >
      {props.children}
    </Button>
  );
}

function SelectedPlace({ destination }: { destination: DestinationSummary }) {
  const { name, nameNe, photo, districts, province, category, elevation } =
    destination;
  return (
    <div
      aria-live="polite"
      className="sm:max-lg:grid sm:max-lg:grid-cols-2 sm:max-lg:gap-6"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-muted">
        <Image
          key={photo.src}
          src={photo.src}
          alt={photo.alt}
          fill
          sizes="(min-width: 1024px) 20rem, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      <div>
        <h3 className="mt-5 font-display text-3xl leading-none font-medium sm:max-lg:mt-0">
          {name}
        </h3>
        {nameNe && (
          <p
            lang="ne"
            className="mt-1 font-display text-lg text-muted-foreground"
          >
            {nameNe}
          </p>
        )}
        <p className="mt-2 text-sm">
          {categoryNouns[category]} in {districts[0]},{" "}
          {provinceLabels[province]}
          {elevation !== undefined && (
            <span className="tabular-nums">, {formatElevation(elevation)}</span>
          )}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {destination.shortDescription}
        </p>
        <Button asChild className="mt-5">
          <Link href={`/destinations/${destination.slug}`}>View details</Link>
        </Button>
      </div>
    </div>
  );
}
