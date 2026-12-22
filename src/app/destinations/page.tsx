import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbs, pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { Suspense } from "react";
import { DestinationCard } from "@/components/destinations/destination-card";
import { DestinationFiltersForm } from "@/components/destinations/destination-filters";
import { Button } from "@/components/ui/button";
import { destinationFiltersSchema } from "@/lib/validations/destination-filters";
import { listDestinations } from "@/services/destination-service";

export const metadata = pageMetadata({
  title: "Destinations in Nepal",
  description:
    "Browse lakes, trekking areas, national parks, cities and cultural sites across Nepal's seven provinces.",
  path: "/destinations",
});

export default function DestinationsPage({
  searchParams,
}: PageProps<"/destinations">) {
  return (
    <div className="shell py-12 lg:py-16">
      <JsonLd
        data={breadcrumbs([
          { name: "Home", path: "/" },
          { name: "Destinations", path: "/destinations" },
        ])}
      />
      <h1 className="font-display text-5xl leading-none font-semibold tracking-[-0.02em] lg:text-6xl">
        Destinations
      </h1>
      <Suspense fallback={<ResultsSkeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Results({
  searchParams,
}: Pick<PageProps<"/destinations">, "searchParams">) {
  const filters = destinationFiltersSchema.parse(await searchParams);
  const destinations = await listDestinations(filters);
  const isFiltered = Boolean(filters.q || filters.category || filters.province);

  return (
    <>
      <div className="mt-8 border-y py-6">
        <DestinationFiltersForm filters={filters} />
      </div>
      <div className="mt-6 flex items-center gap-4 text-sm">
        <p role="status">
          {destinations.length === 1
            ? "1 place"
            : `${destinations.length} places`}
          {filters.q && ` matching “${filters.q}”`}
        </p>
        {isFiltered && (
          <Link href="/destinations" className="text-primary underline">
            Clear filters
          </Link>
        )}
      </div>
      {destinations.length > 0 ? (
        <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((destination, index) => (
            <DestinationCard
              key={destination.slug}
              destination={destination}
              as="h2"
              eager={index < 3}
              sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
            />
          ))}
        </div>
      ) : (
        <div className="py-20">
          <h2 className="font-display text-3xl font-medium">
            No places match those filters
          </h2>
          <p className="mt-2 max-w-prose text-muted-foreground">
            Remove a filter, or search for a district or province instead.
          </p>
          <Button asChild className="mt-6">
            <Link href="/destinations">Show all places</Link>
          </Button>
        </div>
      )}
    </>
  );
}

function ResultsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading destinations">
      <div className="mt-8 h-32 border-y" />
      <div className="mt-20 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="animate-pulse">
            <div className="aspect-[4/3] rounded-md bg-muted" />
            <div className="mt-4 h-7 w-3/5 rounded-sm bg-muted" />
            <div className="mt-2 h-4 w-2/5 rounded-sm bg-muted" />
          </div>
        ))}
      </div>
    </div>
  );
}
