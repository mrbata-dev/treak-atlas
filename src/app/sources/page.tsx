import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbs, pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { PhotoCredit } from "@/components/destinations/photo-credit";
import { heroPhoto } from "@/content/photos";
import { listPhotoCredits } from "@/services/destination-service";

export const metadata = pageMetadata({
  title: "Sources and photo credits",
  description:
    "Where TrekAtlas gets its coordinates, elevations, boundaries and photographs.",
  path: "/sources",
});

export default async function SourcesPage() {
  const credits = await listPhotoCredits();
  return (
    <div className="shell py-12 lg:py-16">
      <JsonLd
        data={breadcrumbs([
          { name: "Home", path: "/" },
          { name: "Sources", path: "/sources" },
        ])}
      />
      <h1 className="max-w-[18ch] font-display text-5xl leading-none font-semibold tracking-[-0.02em] lg:text-6xl">
        Sources and photo credits
      </h1>

      <div className="mt-8 max-w-[65ch] space-y-4 text-lg leading-relaxed">
        <p>
          Coordinates and elevations come from Wikidata and Wikipedia. Each
          destination page links to the exact entries used. These are good
          references for planning, but don’t navigate by them.
        </p>
        <p>
          Province boundaries come from the Survey Department of Nepal through{" "}
          <a
            href="https://www.geoboundaries.org/"
            target="_blank"
            rel="noreferrer"
            className="text-primary underline"
          >
            geoBoundaries
          </a>{" "}
          under{" "}
          <a
            href="https://creativecommons.org/licenses/by/3.0/igo/"
            target="_blank"
            rel="license noreferrer"
            className="text-primary underline"
          >
            CC BY 3.0 IGO
          </a>
          . We simplified the outlines to load faster, so they are not suitable
          for legal or survey use.
        </p>
        <p>
          Roads, trails and place names on the map come from{" "}
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noreferrer"
            className="text-primary underline"
          >
            OpenStreetMap contributors
          </a>{" "}
          under the Open Database License. Map tiles are from{" "}
          <a
            href="https://openfreemap.org/"
            target="_blank"
            rel="noreferrer"
            className="text-primary underline"
          >
            OpenFreeMap
          </a>
          , directions from{" "}
          <a
            href="https://github.com/valhalla/valhalla"
            target="_blank"
            rel="noreferrer"
            className="text-primary underline"
          >
            Valhalla
          </a>{" "}
          and place search from{" "}
          <a
            href="https://photon.komoot.io/"
            target="_blank"
            rel="noreferrer"
            className="text-primary underline"
          >
            Photon
          </a>
          .
        </p>
      </div>

      <h2 className="mt-14 font-display text-3xl font-medium">Photographs</h2>
      <ul className="mt-4 divide-y border-y">
        <li className="grid gap-1 py-3 sm:grid-cols-[18rem_1fr] sm:gap-8">
          <span className="font-medium">Home page</span>
          <span className="text-sm text-muted-foreground">
            <PhotoCredit photo={heroPhoto} />
          </span>
        </li>
        {credits.map(({ slug, name, photo }) => (
          <li
            key={slug}
            className="grid gap-1 py-3 sm:grid-cols-[18rem_1fr] sm:gap-8"
          >
            <Link
              href={`/destinations/${slug}`}
              className="font-medium underline-offset-4 hover:underline"
            >
              {name}
            </Link>
            <span className="text-sm text-muted-foreground">
              <PhotoCredit photo={photo} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
