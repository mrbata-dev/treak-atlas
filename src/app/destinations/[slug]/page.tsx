import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SaveButton } from "@/components/account/save-button";
import { DestinationCard } from "@/components/destinations/destination-card";
import { LocatorMap } from "@/components/destinations/locator-map";
import { PhotoCredit } from "@/components/destinations/photo-credit";
import { JsonLd } from "@/components/seo/json-ld";
import { absoluteUrl, breadcrumbs, pageMetadata } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { categoryNouns, provinceLabels } from "@/content/taxonomy";
import { exploreHref } from "@/lib/maps/share-url";
import { formatDistance, formatElevation } from "@/lib/format";
import {
  getDestination,
  getNearbyDestinations,
  listDestinations,
} from "@/services/destination-service";
import { getHikeForDestination } from "@/services/hike-service";
import type { Destination } from "@/types/destination";

export async function generateStaticParams() {
  return (await listDestinations()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/destinations/[slug]">): Promise<Metadata> {
  const destination = await getDestination((await params).slug);
  if (!destination) return { title: "Destination not found" };
  const { name, shortDescription, slug, photo } = destination;
  return pageMetadata({
    title: `${name}, Nepal: guide and map`,
    description: shortDescription,
    path: `/destinations/${slug}`,
    image: { url: `/og/${slug}.jpg`, alt: photo.alt },
  });
}

export default function DestinationPage({
  params,
}: PageProps<"/destinations/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-svh" aria-busy="true" />}>
      <DestinationDetail params={params} />
    </Suspense>
  );
}

function placeSchema(destination: Destination) {
  const { name, slug, shortDescription, coordinates, elevation, photo } =
    destination;
  return {
    "@context": "https://schema.org",
    "@type": "TouristDestination",
    name,
    description: shortDescription,
    url: absoluteUrl(`/destinations/${slug}`),
    image: absoluteUrl(photo.src),
    geo: { "@type": "GeoCoordinates", ...coordinates, elevation },
  };
}

async function DestinationDetail({
  params,
}: Pick<PageProps<"/destinations/[slug]">, "params">) {
  const destination = await getDestination((await params).slug);
  if (!destination) notFound();
  const [nearby, hike] = await Promise.all([
    getNearbyDestinations(destination.slug),
    getHikeForDestination(destination.slug),
  ]);
  const { name, nameNe, photo, coordinates, elevation, elevationNote } =
    destination;

  return (
    <article>
      <JsonLd
        data={[
          placeSchema(destination),
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Destinations", path: "/destinations" },
            { name, path: `/destinations/${destination.slug}` },
          ]),
        ]}
      />
      <div className="shell pt-8 lg:pt-10">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <ol className="flex flex-wrap gap-2">
            <li>
              <Link href="/destinations" className="hover:underline">
                Destinations
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-foreground">
              {name}
            </li>
          </ol>
        </nav>
        <div className="mt-5 flex flex-wrap items-baseline gap-x-6 gap-y-2">
          <h1 className="font-display text-5xl leading-none font-semibold tracking-[-0.02em] lg:text-7xl">
            {name}
          </h1>
          {nameNe && (
            <p
              lang="ne"
              className="font-display text-2xl text-muted-foreground lg:text-4xl"
            >
              {nameNe}
            </p>
          )}
        </div>
      </div>

      <figure className="shell mt-8">
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-muted sm:aspect-[2/1]">
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            preload
            fetchPriority="high"
            sizes="(min-width: 1344px) 1250px, 92vw"
            className="object-cover"
          />
        </div>
        <figcaption className="mt-2 text-xs text-muted-foreground">
          <PhotoCredit photo={photo} />
        </figcaption>
      </figure>

      <div className="shell grid gap-12 py-12 lg:grid-cols-[1fr_22rem] lg:gap-20 lg:py-16">
        <div>
          <div className="max-w-[65ch] space-y-5 text-lg leading-relaxed">
            {destination.description.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <h2 className="mt-12 font-display text-3xl font-medium">
            Highlights
          </h2>
          <ul className="mt-4 max-w-[65ch] divide-y border-y">
            {destination.highlights.map((highlight) => (
              <li key={highlight} className="py-3">
                {highlight}
              </li>
            ))}
          </ul>

          {elevation !== undefined && elevation >= 2500 && (
            <>
              <h2 className="mt-12 font-display text-3xl font-medium">
                Altitude
              </h2>
              <p className="mt-3 max-w-[65ch] leading-relaxed">
                {name} is above 2,500 m, where altitude sickness becomes a real
                risk. Read the{" "}
                <a
                  href="https://www.himalayanrescue.org/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary underline"
                >
                  Himalayan Rescue Association’s advice
                </a>{" "}
                and speak to a doctor before you go.
              </p>
            </>
          )}
        </div>

        <aside>
          <LocatorMap
            name={name}
            coordinates={coordinates}
            province={destination.province}
          />
          <Button asChild size="lg" className="mt-6 w-full">
            <Link href={exploreHref({ to: { name, ...coordinates } })}>
              Get directions
            </Link>
          </Button>
          {hike && (
            <Button
              asChild
              size="lg"
              variant="outline"
              className="mt-2 h-auto min-h-11 w-full py-2.5 whitespace-normal shadow-none"
            >
              <Link href={`/hikes/${hike.slug}`}>
                Hiking route: {hike.name}
              </Link>
            </Button>
          )}
          <div className="mt-2">
            <SaveButton kind="destination" slug={destination.slug} />
          </div>
          <dl className="mt-6 divide-y border-y text-sm">
            <Fact label="Category">{categoryNouns[destination.category]}</Fact>
            <Fact label="Province">{provinceLabels[destination.province]}</Fact>
            <Fact
              label={
                destination.districts.length > 1 ? "Districts" : "District"
              }
            >
              {destination.districts.join(", ")}
            </Fact>
            {(elevation !== undefined || elevationNote) && (
              <Fact label="Elevation">
                {elevation !== undefined && formatElevation(elevation)}
                {elevationNote && (
                  <span className="block text-muted-foreground">
                    {elevationNote}
                  </span>
                )}
              </Fact>
            )}
            <Fact label="Coordinates">
              {coordinates.latitude.toFixed(4)}° N,{" "}
              {coordinates.longitude.toFixed(4)}° E
            </Fact>
            <Fact label="Sources">
              {destination.sources.map(({ label, url }) => (
                <a
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="block py-0.5 text-primary underline"
                >
                  {label}
                </a>
              ))}
            </Fact>
          </dl>
        </aside>
      </div>

      <section className="border-t py-12 lg:py-16">
        <div className="shell">
          <h2 className="font-display text-3xl font-medium">Closest places</h2>
          <p className="mt-1 text-muted-foreground">
            Distances are straight lines, not roads or trails.
          </p>
          <ul className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-3">
            {nearby.map(({ destination: place, distanceKm }) => (
              <li key={place.slug}>
                <p className="mb-2 text-sm tabular-nums">
                  {formatDistance(distanceKm)} away
                </p>
                <DestinationCard
                  destination={place}
                  sizes="(min-width: 640px) 30vw, 92vw"
                />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </article>
  );
}

function Fact(props: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] gap-4 py-3">
      <dt className="text-muted-foreground">{props.label}</dt>
      <dd className="tabular-nums">{props.children}</dd>
    </div>
  );
}
