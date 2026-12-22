import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="shell py-24 lg:py-36">
      <h1 className="font-display text-5xl font-semibold">
        This path isn’t on the map
      </h1>
      <p className="mt-4 max-w-prose text-lg text-muted-foreground">
        The page may have moved, or the address may have a typo.
      </p>
      <Button asChild size="lg" className="mt-8">
        <Link href="/destinations">Browse destinations</Link>
      </Button>
    </div>
  );
}
