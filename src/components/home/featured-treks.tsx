import Image from "next/image";
import Link from "next/link";
import { provinceLabels } from "@/content/taxonomy";
import { formatElevation } from "@/lib/format";
import type { DestinationSummary } from "@/types/destination";

export function FeaturedTreks({ treks }: { treks: DestinationSummary[] }) {
  return (
    <ul className="border-t border-cream/25">
      {treks.map((trek) => (
        <li key={trek.slug} className="border-b border-cream/25">
          <Link
            href={`/destinations/${trek.slug}`}
            className="group grid items-center gap-x-8 gap-y-4 py-6 sm:grid-cols-[14rem_1fr] lg:grid-cols-[18rem_1fr_minmax(0,24rem)]"
          >
            <span className="relative block aspect-[16/9] overflow-hidden rounded-md">
              <Image
                src={trek.photo.src}
                alt={trek.photo.alt}
                fill
                sizes="(min-width: 1024px) 18rem, (min-width: 640px) 14rem, 92vw"
                className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
              />
            </span>
            <span>
              <span className="block font-display text-3xl leading-tight font-medium transition-colors group-hover:text-highlight lg:text-4xl">
                {trek.name}
              </span>
              <span className="mt-1 block text-sm text-cream/80 tabular-nums">
                {trek.districts[0]}, {provinceLabels[trek.province]}
                {trek.elevation !== undefined &&
                  `, ${formatElevation(trek.elevation)}`}
              </span>
            </span>
            <span className="leading-relaxed text-cream/85 sm:max-lg:col-start-2">
              {trek.shortDescription}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
