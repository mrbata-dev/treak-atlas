import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center gap-2.5 font-display text-2xl leading-none font-semibold tracking-tight",
        className,
      )}
    >
      <svg viewBox="0 0 32 28" className="h-6 w-7" aria-hidden>
        <path d="M0 28 12 4l6 11 3-5 11 18Z" fill="currentColor" />
        <path
          d="m12 4 4.4 8-2.6 2.4-2.2-2.2L8.300 11.400Z"
          className="fill-highlight"
        />
      </svg>
      <span className="translate-y-0.5">TrekAtlas</span>
    </Link>
  );
}
