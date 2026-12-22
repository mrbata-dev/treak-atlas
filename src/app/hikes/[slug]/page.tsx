import { TriangleAlert } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SaveButton } from "@/components/account/save-button";
import { ElevationChart } from "@/components/explore/elevation-chart";
import { HikeLinks } from "@/components/hikes/hike-links";
import { TrailSketch } from "@/components/hikes/trail-sketch";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { hikePlaceLabels } from "@/content/taxonomy";
import {
  formatDuration,
  formatElevation,
  formatRouteDistance,
} from "@/lib/format";
import { hikeWarnings } from "@/lib/hike-warnings";
import { exploreHref } from "@/lib/maps/share-url";
import {
  absoluteUrl,
  breadcrumbs,
  hikeDescription,
  hikeTitle,
  pageMetadata,
} from "@/lib/seo";
import { getHike, listHikes, listNearbyHikes } from "@/services/hike-service";
import type { Hike, HikePlaceKind } from "@/types/hike";

type Props = PageProps<"/hikes/[slug]">;

export async function generateStaticParams() {
  return (await listHikes()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const hike = await getHike((await params).slug);
  if (!hike) return { title: "Hike not found" };
  return pageMetadata({
    title: hikeTitle(hike.name),
    description: hikeDescription(hike),
    path: `/hikes/${hike.slug}`,
    image: null,
  });
}

export default function HikePage({ params }: Props) {
  return (
    <Suspense fallback={<div className="min-h-svh" aria-busy="true" />}>
      <HikeArticle params={params} />
    </Suspense>
  );
}

function tripSchema(hike: Hike) {
  return {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: hike.name,
    description: hike.summary,
    url: absoluteUrl(`/hikes/${hike.slug}`),
    touristType: "Hikers",
    itinerary: {
      "@type": "ItemList",
      itemListElement: hike.stops.map((stop, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "Place",
          name: stop.name,
          geo: {
            "@type": "GeoCoordinates",
            latitude: stop.position[1],
            longitude: stop.position[0],
            elevation: stop.elevation,
          },
        },
      })),
    },
  };
}

async function HikeArticle({ params }: Pick<Props, "params">) {
  const hike = await getHike((await params).slug);
  if (!hike) notFound();
  const nearby = await listNearbyHikes(hike.slug);
  const [start] = hike.stops;
  const end = hike.stops[hike.stops.length - 1];
  const [longitude, latitude] = start.position;

  return (
    <article>
      <JsonLd
        data={[
          tripSchema(hike),
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Hiking routes", path: "/hikes" },
            { name: hike.name, path: `/hikes/${hike.slug}` },
          ]),
        ]}
      />
      <div className="shell pt-8 lg:pt-10">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <ol className="flex flex-wrap gap-2">
            <li>
              <Link href="/hikes" className="hover:underline">
                Hiking routes
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-foreground">
              {hike.name}
            </li>
          </ol>
        </nav>
        <h1 className="mt-5 max-w-[20ch] font-display text-5xl leading-none font-semibold tracking-[-0.02em] lg:text-7xl">
          {hike.name}
        </h1>
        <p className="mt-5 max-w-[60ch] text-lg leading-relaxed">
          {hike.summary}
        </p>
      </div>

      <div className="shell grid gap-12 py-10 lg:grid-cols-[1fr_22rem] lg:gap-20 lg:py-12">
        <aside className="lg:order-last">
          <dl className="divide-y border-y text-sm">
            <Fact label="Distance">
              {formatRouteDistance(hike.distanceKm)} one way
            </Fact>
            <Fact label="Walking time">
              {formatDuration(hike.walkingMinutes)}
            </Fact>
            <Fact label="Highest point">{formatElevation(hike.highest)}</Fact>
            <Fact label="Start">{start.name}</Fact>
            <Fact label="End">{end.name}</Fact>
            <Fact label={hike.districts.length > 1 ? "Districts" : "District"}>
              {hike.districts.join(", ")}
            </Fact>
          </dl>
          <div className="mt-6 grid gap-2">
            <Button asChild size="lg">
              <Link href={exploreHref({ hike: hike.slug })}>
                Open the interactive map
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="shadow-none">
              <Link
                href={exploreHref({
                  to: { name: start.name, latitude, longitude },
                })}
              >
                Directions to the start
              </Link>
            </Button>
            <SaveButton kind="hike" slug={hike.slug} />
          </div>
          <h2 className="mt-8 text-base font-semibold">Before you go</h2>
          <ul className="mt-3 space-y-3 text-sm">
            {hikeWarnings(hike).map((warning) => (
              <li key={warning} className="flex gap-2.5">
                <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                <span>{warning}</span>
              </li>
            ))}
          </ul>
        </aside>
        <div className="min-w-0">
          <TrailSketch hike={hike} />

          <h2 className="mt-12 font-display text-3xl font-medium">
            Climb and descent
          </h2>
          <div className="-mx-4 mt-2">
            <ElevationChart profile={hike.elevation} />
          </div>

          <h2 className="mt-12 font-display text-3xl font-medium">
            Stops from {start.name} to {end.name}
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm tabular-nums">
              <thead className="border-b text-muted-foreground">
                <tr>
                  <th className="py-2 pr-4 font-medium">Stop</th>
                  <th className="py-2 pr-4 font-medium">Height</th>
                  <th className="py-2 pr-4 font-medium">To next stop</th>
                  <th className="py-2 font-medium">Walking</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {hike.stops.map((stop, index) => {
                  const leg = hike.legs[index];
                  return (
                    <tr key={index}>
                      <th scope="row" className="py-3 pr-4 font-medium">
                        {index + 1}. {stop.name}
                      </th>
                      <td className="py-3 pr-4 whitespace-nowrap">
                        {formatElevation(stop.elevation)}
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap">
                        {leg && formatRouteDistance(leg.distanceKm)}
                      </td>
                      <td className="py-3 whitespace-nowrap">
                        {leg && formatDuration(leg.walkingMinutes)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <Places hike={hike} />

          <p className="mt-10 max-w-[65ch] text-sm text-muted-foreground">
            The trail and places come from OpenStreetMap and heights from
            terrain data, so they can differ from signs and guidebooks. The
            stops are places on the route, not a day-by-day plan.{" "}
            <Link href="/sources" className="underline">
              See our sources
            </Link>
            .
          </p>
        </div>
      </div>

      {nearby.length > 0 && (
        <section className="border-t py-12 lg:py-16">
          <div className="shell">
            <h2 className="mb-6 font-display text-3xl font-medium">
              Hikes nearby
            </h2>
            <HikeLinks hikes={nearby} />
          </div>
        </section>
      )}
    </article>
  );
}

function Places({ hike }: { hike: Hike }) {
  if (hike.places.length === 0) return null;
  const kinds = Object.entries(hikePlaceLabels) as [HikePlaceKind, string][];
  return (
    <>
      <h2 className="mt-12 font-display text-3xl font-medium">
        Places along the route
      </h2>
      <div className="mt-4 grid gap-x-12 gap-y-6 sm:grid-cols-2">
        {kinds.map(([kind, label]) => {
          const matches = hike.places.filter((place) => place.kind === kind);
          if (matches.length === 0) return null;
          return (
            <section key={kind}>
              <h3 className="font-semibold">{label}</h3>
              <ul className="mt-1.5 text-sm leading-relaxed">
                {matches.map((place) => (
                  <li key={`${place.name}/${place.position.join()}`}>
                    {place.name}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}

function Fact(props: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[7rem_1fr] gap-4 py-3">
      <dt className="text-muted-foreground">{props.label}</dt>
      <dd className="tabular-nums">{props.children}</dd>
    </div>
  );
}
