import Image from "next/image";
import Link from "next/link";
import { formatElevation } from "@/lib/format";
import type { DestinationSummary } from "@/types/destination";

type Props = { destinations: DestinationSummary[] };

/** Column heights are true to scale: each is elevation over the highest place. */
export function Ascent({ destinations }: Props) {
  const steps = destinations
    .filter((d) => d.elevation !== undefined)
    .map((d) => ({ ...d, elevation: d.elevation as number }))
    .sort((a, b) => a.elevation - b.elevation);
  const highest = steps.at(-1)?.elevation ?? 1;

  return (
    <div
      className="-mx-5 overflow-x-auto px-5 pb-4 focus-visible:outline-ring lg:mx-0 lg:px-0 lg:pb-0"
      tabIndex={0}
      role="region"
      aria-label="Places by elevation, scrolls sideways on small screens"
    >
      <ol className="flex h-[25rem] min-w-[68rem] items-end gap-1.5 sm:h-[32rem]">
        {steps.map((step) => (
          <li
            key={step.slug}
            className="flex h-full min-w-0 flex-1 flex-col justify-end"
          >
            <Link
              href={`/destinations/${step.slug}`}
              className="group contents"
            >
              <span className="block pr-1 font-display text-lg leading-tight font-medium group-hover:underline">
                {step.name}
              </span>
              <span className="mt-0.5 mb-2 block text-sm text-muted-foreground tabular-nums">
                {formatElevation(step.elevation)}
              </span>
              <span
                className="ascent-column relative block w-full overflow-hidden rounded-t-sm bg-muted"
                style={{
                  height: `${((step.elevation / highest) * 80).toFixed(2)}%`,
                }}
              >
                <Image
                  src={step.photo.src}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 45vw, 40rem"
                  className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
                />
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <div className="h-px min-w-[68rem] bg-foreground" aria-hidden />
    </div>
  );
}
