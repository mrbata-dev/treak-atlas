import Link from "next/link";
import { HikeLinks } from "@/components/hikes/hike-links";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { groupHikes } from "@/lib/hike-filters";
import { exploreHref } from "@/lib/maps/share-url";
import { breadcrumbs, itemList, pageMetadata } from "@/lib/seo";
import { listHikes } from "@/services/hike-service";

export const metadata = pageMetadata({
  title: "Hiking routes in Nepal, with maps",
  description:
    "Day hikes around Kathmandu, Bhaktapur, Lalitpur, Kavre and Nuwakot, and Himalayan treks, with trail maps, distances, walking times and climbs.",
  path: "/hikes",
});

export default async function HikesPage() {
  const hikes = await listHikes();
  const groups = groupHikes(hikes);

  return (
    <div className="shell py-12 lg:py-16">
      <JsonLd
        data={[
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Hiking routes", path: "/hikes" },
          ]),
          itemList(
            "Hiking routes in Nepal",
            hikes.map(({ name, slug }) => ({ name, path: `/hikes/${slug}` })),
          ),
        ]}
      />
      <h1 className="font-display text-5xl leading-none font-semibold tracking-[-0.02em] lg:text-6xl">
        Hiking routes in Nepal
      </h1>
      <p className="mt-5 max-w-[65ch] text-lg leading-relaxed">
        {hikes.length} routes, from half-day walks on the rim of the Kathmandu
        Valley to long treks under the highest mountains. Every trail follows
        paths mapped in OpenStreetMap.
      </p>
      <Button asChild size="lg" className="mt-6">
        <Link href={exploreHref({ hike: "all" })}>See them on the map</Link>
      </Button>

      <nav aria-label="Areas" className="mt-10 border-y py-4">
        <ul className="flex flex-wrap gap-x-6 gap-y-1">
          {groups.map(({ id, title, hikes: matches }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className="inline-block py-1.5 text-sm font-medium underline-offset-4 hover:underline"
              >
                {title}{" "}
                <span className="font-normal text-muted-foreground tabular-nums">
                  {matches.length}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {groups.map(({ id, title, hikes: matches }) => (
        <section key={id} id={id} className="scroll-mt-20 pt-14">
          <h2 className="mb-5 font-display text-4xl font-semibold">
            Hikes in {title}
          </h2>
          <HikeLinks hikes={matches} />
        </section>
      ))}
    </div>
  );
}
