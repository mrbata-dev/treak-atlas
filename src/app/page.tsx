import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Ascent } from "@/components/home/ascent";
import { DiscoveryMap } from "@/components/home/discovery-map";
import { FeaturedTreks } from "@/components/home/featured-treks";
import { Hero } from "@/components/home/hero";
import { RouteIdeas } from "@/components/home/route-ideas";
import { Section } from "@/components/home/section";
import { StartingPlaces } from "@/components/home/starting-places";
import { HikeLinks } from "@/components/hikes/hike-links";
import { JsonLd } from "@/components/seo/json-ld";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/seo";
import { getHikesBySlug } from "@/services/hike-service";
import { Button } from "@/components/ui/button";
import provinceData from "@/content/generated/nepal-provinces.json";
import {
  featuredTreks,
  planningResources,
  routeIdeas,
  startingPlaces,
} from "@/content/home";
import { provinceLabels } from "@/content/taxonomy";
import { ringsToPath } from "@/lib/maps/projection";
import { buildSearchIndex } from "@/lib/search";
import {
  getCategoryCounts,
  getDestinationsBySlug,
  listDestinations,
} from "@/services/destination-service";
import type { ProvinceSlug } from "@/types/destination";

const nearKathmandu = [
  "shivapuri-peak",
  "champadevi",
  "chandragiri",
  "nagarkot-changunarayan",
  "dhulikhel-namobuddha-panauti",
  "nuwakot-durbar",
];

export const metadata: Metadata = {
  ...pageMetadata({
    title: siteConfig.title,
    description: siteConfig.description,
    path: "/",
  }),
  title: { absolute: siteConfig.title },
};

const siteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: siteConfig.name,
  url: siteConfig.url,
  description: siteConfig.description,
  inLanguage: "en",
};

const provincePaths = provinceData.provinces.map(({ slug, rings }) => ({
  slug: slug as ProvinceSlug,
  path: ringsToPath(rings),
}));

export default async function HomePage() {
  const [destinations, categoryCounts, places, treks, hikes, ideas] =
    await Promise.all([
      listDestinations(),
      getCategoryCounts(),
      getDestinationsBySlug(startingPlaces),
      getDestinationsBySlug(featuredTreks),
      getHikesBySlug(nearKathmandu),
      Promise.all(
        routeIdeas.map(async (idea) => ({
          title: idea.title,
          summary: idea.summary,
          stops: await getDestinationsBySlug(idea.stops),
        })),
      ),
    ]);
  const completeIdeas = ideas.filter(({ stops }) => stops.length > 1);
  const categories = categoryCounts.filter(({ count }) => count > 0);
  const searchIndex = buildSearchIndex({
    destinations,
    categories,
    provinces: provinceLabels,
  });

  return (
    <>
      <JsonLd data={siteSchema} />
      <Hero searchIndex={searchIndex} />

      <Section
        id="map"
        title="Find your part of Nepal"
        intro="Seven provinces, from the plains to the Tibetan border. Pick a place to see what’s there."
      >
        <DiscoveryMap
          destinations={destinations}
          categories={categories}
          provinces={provincePaths}
          initialSlug="everest-base-camp"
        />
      </Section>

      <Section
        title="From the plains to base camp"
        intro="Every column is drawn to scale. Janakpur sits 74 m above the sea; Everest Base Camp is at 5,364 m, and the summit is another 3,485 m above that."
        className="bg-secondary/60 pb-0 lg:pb-0"
      >
        <Ascent destinations={destinations} />
      </Section>

      <Section
        title="Places to start"
        intro="A lake, a pilgrimage site, a city, a walled town and a national park. An editor’s pick to show the range."
      >
        {places.length > 0 && <StartingPlaces places={places} />}
      </Section>

      <section className="bg-forest py-16 text-cream lg:py-24">
        <div className="shell">
          <h2 className="mb-10 font-display text-4xl leading-[1.05] font-semibold tracking-[-0.015em] lg:text-5xl">
            Trekking country
          </h2>
          <FeaturedTreks treks={treks} />
        </div>
      </section>

      <Section
        title="Hikes near Kathmandu"
        intro="Day walks you can start from the capital, each with its trail, stops and climb."
      >
        <HikeLinks hikes={hikes} />
        <Button asChild size="lg" className="mt-8">
          <Link href="/hikes">See all hiking routes</Link>
        </Button>
      </Section>

      <Section title="Explore by what you love" className="pt-0 lg:pt-0">
        <ul className="grid sm:grid-cols-2 sm:gap-x-12 lg:grid-cols-3">
          {categories.map(({ slug, label, count }) => (
            <li key={slug} className="border-t">
              <Link
                href={`/destinations?category=${slug}`}
                className="group flex items-baseline justify-between gap-4 py-5"
              >
                <span className="font-display text-3xl font-medium underline-offset-8 group-hover:text-primary group-hover:underline">
                  {label}
                </span>
                <span className="text-sm text-muted-foreground tabular-nums">
                  {count === 1 ? "1 place" : `${count} places`}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        id="route-ideas"
        title="Route ideas"
        intro="Places that go well together, to get your planning started. These are illustrations, not tested itineraries: check transport, permits, season and acclimatisation before you commit."
        className="pt-0 lg:pt-0"
      >
        <RouteIdeas ideas={completeIdeas} />
      </Section>

      <Section
        id="before-you-go"
        title="Before you go"
        intro="Permits, weather and safety advice change. Get them from the organisations responsible."
        className="bg-secondary/60"
      >
        <ul className="grid gap-x-12 md:grid-cols-2">
          {planningResources.map(({ question, name, url }) => (
            <li key={url} className="border-t">
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="group flex items-start justify-between gap-6 py-5"
              >
                <span>
                  <span className="block text-lg font-medium">{question}</span>
                  <span className="mt-0.5 block text-sm text-muted-foreground underline-offset-4 group-hover:underline">
                    {name}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </span>
                </span>
                <ArrowUpRight
                  className="mt-1 size-5 shrink-0 text-muted-foreground group-hover:text-foreground"
                  aria-hidden
                />
              </a>
            </li>
          ))}
        </ul>
      </Section>

      <section className="py-20 lg:py-28">
        <div className="shell grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
          <h2 className="max-w-[16ch] font-display text-4xl leading-[1.02] font-semibold tracking-[-0.02em] lg:text-6xl">
            Every number here has a source
          </h2>
          <div className="lg:pt-2">
            <p className="max-w-[60ch] text-lg leading-relaxed">
              TrekAtlas lists the source for each coordinate and elevation, says
              when sources disagree, and leaves a figure out when it can’t be
              verified. There are no invented ratings, prices or trail lines.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/destinations">Browse destinations</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="shadow-none"
              >
                <Link href="/sources">See our sources</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
