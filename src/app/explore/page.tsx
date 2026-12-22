import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbs, pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { Explore } from "@/components/explore/explore";
import { listHikes } from "@/services/hike-service";
import { listDestinations } from "@/services/destination-service";

export const metadata = pageMetadata({
  title: "Map and directions",
  description:
    "Follow hiking routes and get driving, walking and cycling directions across Nepal, with distance, time, elevation and step-by-step instructions.",
  path: "/explore",
});

export default async function ExplorePage() {
  const [destinations, hikes] = await Promise.all([
    listDestinations(),
    listHikes(),
  ]);
  return (
    <>
      <JsonLd
        data={breadcrumbs([
          { name: "Home", path: "/" },
          { name: "Map and directions", path: "/explore" },
        ])}
      />
      <h1 className="sr-only">
        Map of Nepal with directions and hiking routes
      </h1>
      <Suspense
        fallback={
          <div className="h-[calc(100svh-4rem)] bg-muted" aria-busy="true" />
        }
      >
        <Explore destinations={destinations} hikes={hikes} />
      </Suspense>
    </>
  );
}
