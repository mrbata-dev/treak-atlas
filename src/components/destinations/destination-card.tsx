import Image from "next/image";
import Link from "next/link";
import { categoryNouns, provinceLabels } from "@/content/taxonomy";
import { formatElevation } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { DestinationSummary } from "@/types/destination";

type Props = {
  destination: DestinationSummary;
  sizes: string;
  /** Heading level that fits the surrounding outline. */
  as?: "h2" | "h3";
  /** Set for cards visible on load, so the largest paint is not lazy. */
  eager?: boolean;
  className?: string;
  imageClassName?: string;
};

export function DestinationCard({
  destination,
  sizes,
  as: Heading = "h3",
  eager = false,
  className,
  imageClassName,
}: Props) {
  const { name, slug, photo, districts, province, category, elevation } =
    destination;
  return (
    <article className={cn("group relative flex flex-col", className)}>
      <div
        className={cn(
          "relative aspect-[4/3] overflow-hidden rounded-md bg-muted",
          imageClassName,
        )}
      >
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes={sizes}
          loading={eager ? "eager" : "lazy"}
          className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
        />
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <Heading className="font-display text-2xl leading-tight font-medium">
          <Link
            href={`/destinations/${slug}`}
            className="group-hover:text-primary after:absolute after:inset-0"
          >
            {name}
          </Link>
        </Heading>
        {elevation !== undefined && (
          <span className="shrink-0 text-sm tabular-nums">
            {formatElevation(elevation)}
          </span>
        )}
      </div>
      <p className="mt-0.5 text-sm text-muted-foreground">
        {categoryNouns[category]} in {districts[0]}, {provinceLabels[province]}
      </p>
      <p className="mt-2 max-w-[60ch] text-sm leading-relaxed">
        {destination.shortDescription}
      </p>
    </article>
  );
}
