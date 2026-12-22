import Link from "next/link";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbs, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy: what TrekAtlas stores",
  description:
    "What TrekAtlas stores when you create an account, use the map or search for places, which services receive it, and how to delete your data.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div className="shell py-12 lg:py-16">
      <JsonLd
        data={breadcrumbs([
          { name: "Home", path: "/" },
          { name: "Privacy", path: "/privacy" },
        ])}
      />
      <h1 className="font-display text-5xl leading-none font-semibold tracking-[-0.02em]">
        Privacy
      </h1>
      <div className="mt-8 max-w-[65ch] space-y-10 leading-relaxed">
        <section>
          <h2 className="font-display text-3xl font-medium">Your account</h2>
          <p className="mt-3">
            You can use TrekAtlas without an account. If you create one, we
            store your name, your email, a scrambled form of your password that
            can’t be read back, and the hikes and places you save. For each
            sign-in we also keep the IP address and browser type, and a cookie
            keeps you signed in. We count sign-in attempts by IP address to stop
            password guessing.
          </p>
          <p className="mt-3">
            This is kept in a database run by Neon in Singapore. The website
            runs on Vercel, which handles every request to it.
          </p>
        </section>
        <section>
          <h2 className="font-display text-3xl font-medium">
            Map, search and directions
          </h2>
          <p className="mt-3">
            Your browser loads map images from OpenFreeMap, which can see your
            IP address. When you search for a place or ask for directions, our
            server passes on the words or the start and end points, without your
            name or IP address. Place searches go to Photon and directions to
            Valhalla. If you use “my location” for directions, that point is
            part of the request. We don’t save it to your account.
          </p>
        </section>
        <section>
          <h2 className="font-display text-3xl font-medium">
            Deleting your data
          </h2>
          <p className="mt-3">
            Delete your account at any time from{" "}
            <Link href="/account" className="text-primary underline">
              your account page
            </Link>
            . Your details and saved items are removed from our database
            straight away. The database service may hold them in its short-term
            recovery history for a while longer.
          </p>
        </section>
      </div>
    </div>
  );
}
