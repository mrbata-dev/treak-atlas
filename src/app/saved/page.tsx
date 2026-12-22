import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Loading } from "@/components/account/loading";
import { DestinationCard } from "@/components/destinations/destination-card";
import { HikeLinks } from "@/components/hikes/hike-links";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/server/session";
import { getDestinationsBySlug } from "@/services/destination-service";
import { listHikes } from "@/services/hike-service";
import { listSaved } from "@/services/saved-service";

export const metadata: Metadata = {
  title: "Saved hikes and places",
  robots: { index: false },
};

export default function SavedPage() {
  return (
    <div className="shell py-12 lg:py-16">
      <h1 className="font-display text-5xl leading-none font-semibold tracking-[-0.02em]">
        Saved
      </h1>
      <Suspense fallback={<Loading />}>
        <Saved />
      </Suspense>
    </div>
  );
}

async function Saved() {
  const user = await requireUser("/saved");
  const slugs = await listSaved(user.id);
  const [allHikes, places] = await Promise.all([
    listHikes(),
    getDestinationsBySlug(slugs.destination),
  ]);
  const hikes = slugs.hike.flatMap(
    (slug) => allHikes.find((hike) => hike.slug === slug) ?? [],
  );

  if (hikes.length + places.length === 0) {
    return (
      <div className="mt-6">
        <p className="max-w-[60ch] text-lg">
          Nothing saved yet. Open a hike or a destination and choose Save to
          keep it here.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button asChild size="lg">
            <Link href="/hikes">Browse hiking routes</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="shadow-none">
            <Link href="/destinations">Browse destinations</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      {hikes.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-5 font-display text-3xl font-medium">Hikes</h2>
          <HikeLinks hikes={hikes} />
        </section>
      )}
      {places.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-6 font-display text-3xl font-medium">Places</h2>
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {places.map((destination) => (
              <DestinationCard
                key={destination.slug}
                destination={destination}
                as="h3"
                sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
              />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
