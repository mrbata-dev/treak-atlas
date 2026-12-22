import provinceData from "@/content/generated/nepal-provinces.json";
import { provinceLabels } from "@/content/taxonomy";
import {
  MAP_HEIGHT,
  MAP_WIDTH,
  project,
  ringsToPath,
} from "@/lib/maps/projection";
import type { Coordinates, ProvinceSlug } from "@/types/destination";

type Props = { name: string; coordinates: Coordinates; province: ProvinceSlug };

export function LocatorMap({ name, coordinates, province }: Props) {
  const { x, y } = project(coordinates);
  return (
    <svg
      viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
      role="img"
      aria-label={`${name} on a map of Nepal, in ${provinceLabels[province]} Province`}
      className="w-full"
    >
      {provinceData.provinces.map(({ slug, rings }) => (
        <path
          key={slug}
          d={ringsToPath(rings)}
          strokeWidth={4}
          strokeLinejoin="round"
          className={
            slug === province
              ? "fill-map-land-active stroke-map-border"
              : "fill-map-land stroke-map-border"
          }
        />
      ))}
      <circle
        cx={x}
        cy={y}
        r={20}
        strokeWidth={7}
        className="fill-highlight stroke-background"
      />
    </svg>
  );
}
