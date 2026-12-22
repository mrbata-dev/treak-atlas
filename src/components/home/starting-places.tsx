import { DestinationCard } from "@/components/destinations/destination-card";
import type { DestinationSummary } from "@/types/destination";

/** One wide lead image, then four in a row: the lead sets the scale. */
export function StartingPlaces({ places }: { places: DestinationSummary[] }) {
  const [lead, ...rest] = places;
  return (
    <div className="space-y-12">
      <DestinationCard
        destination={lead}
        sizes="(min-width: 1344px) 1250px, 92vw"
        imageClassName="sm:aspect-[21/9]"
      />
      <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {rest.map((place) => (
          <DestinationCard
            key={place.slug}
            destination={place}
            sizes="(min-width: 1024px) 23vw, (min-width: 640px) 45vw, 92vw"
          />
        ))}
      </div>
    </div>
  );
}
