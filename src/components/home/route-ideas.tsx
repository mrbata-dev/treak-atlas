import Link from "next/link";
import { formatElevation } from "@/lib/format";
import type { DestinationSummary } from "@/types/destination";

type Idea = { title: string; summary: string; stops: DestinationSummary[] };

export function RouteIdeas({ ideas }: { ideas: Idea[] }) {
  return (
    <div className="divide-y border-y">
      {ideas.map((idea) => (
        <div
          key={idea.title}
          className="grid gap-6 py-8 lg:grid-cols-[minmax(0,24rem)_1fr] lg:gap-16"
        >
          <div>
            <h3 className="font-display text-2xl font-medium">{idea.title}</h3>
            <p className="mt-1.5 leading-relaxed text-muted-foreground">
              {idea.summary}
            </p>
          </div>
          <ol className="grid gap-x-6 sm:grid-cols-3">
            {idea.stops.map((stop, position) => (
              <li
                key={stop.slug}
                className="relative flex gap-4 pb-5 sm:block sm:pt-7 sm:pb-0"
              >
                {position < idea.stops.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute top-4 left-[5px] h-full border-l border-dashed border-input sm:top-[5px] sm:left-0 sm:h-auto sm:w-[calc(100%+1.5rem)] sm:border-t sm:border-l-0"
                  />
                )}
                <span
                  aria-hidden
                  className="relative mt-1.5 block size-[11px] shrink-0 rounded-full bg-highlight sm:absolute sm:top-0 sm:mt-0"
                />
                <span>
                  <Link
                    href={`/destinations/${stop.slug}`}
                    className="font-medium underline-offset-4 hover:underline"
                  >
                    {stop.name}
                  </Link>
                  {stop.elevation !== undefined && (
                    <span className="block text-sm text-muted-foreground tabular-nums">
                      {formatElevation(stop.elevation)}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}
