import Image from "next/image";
import Link from "next/link";
import { DestinationSearch } from "@/components/search/destination-search";
import { Button } from "@/components/ui/button";
import { heroPhoto } from "@/content/home";
import type { SearchEntry } from "@/lib/search";

export function Hero({ searchIndex }: { searchIndex: SearchEntry[] }) {
  return (
    <section className="relative isolate flex min-h-[min(46rem,calc(100svh-4rem))] flex-col bg-forest text-cream">
      <Image
        src={heroPhoto.src}
        alt={heroPhoto.alt}
        fill
        preload
        fetchPriority="high"
        sizes="100vw"
        className="-z-10 object-cover object-[50%_60%]"
      />
      {/* Scrim: holds text contrast over the bright parts of the photograph. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(12_30_24/0.88),rgb(12_30_24/0.5)_45%,rgb(12_30_24/0.1)_80%)]"
      />
      <div className="shell mt-auto grid grid-cols-[minmax(0,1fr)] items-end gap-8 pt-40 pb-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16 lg:pb-14">
        <div>
          <h1 className="max-w-[13ch] font-display text-[clamp(2.75rem,6.5vw,5.5rem)] leading-[0.98] font-semibold tracking-[-0.025em]">
            Your Next Adventure Begins in Nepal.
          </h1>
        </div>
        <div className="lg:pb-2">
          <p className="max-w-[46ch] text-lg leading-relaxed">
            Discover breathtaking destinations, explore Himalayan trails, and
            plan unforgettable journeys across Nepal.
          </p>
          <DestinationSearch index={searchIndex} className="mt-6" />
          <div className="mt-4 flex flex-wrap gap-3">
            <Button
              asChild
              size="lg"
              className="h-11 bg-highlight text-highlight-foreground hover:bg-highlight/90"
            >
              <Link href="/explore">Explore Nepal</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-11 border-cream/60 bg-transparent text-cream shadow-none hover:bg-cream hover:text-forest dark:border-cream/60 dark:bg-transparent dark:hover:bg-cream dark:hover:text-forest"
            >
              <Link href="#route-ideas">Plan Your Trip</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
