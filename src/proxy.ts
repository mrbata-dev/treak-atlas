import { NextResponse, type NextRequest } from "next/server";
import { destinations } from "@/content/destinations";
import { hikeDetails } from "@/content/hikes";

const known: Record<string, Set<string>> = {
  destinations: new Set(destinations.map(({ slug }) => slug)),
  hikes: new Set(hikeDetails.map(({ slug }) => slug)),
};

/**
 * These pages stream, so by the time they find nothing the status is already
 * 200. Sending unknown addresses to a route that doesn't exist gives a true
 * 404, which search engines need to drop a page.
 */
export function proxy(request: NextRequest) {
  const [, section, slug] = request.nextUrl.pathname.split("/");
  if (known[section]?.has(slug)) return NextResponse.next();
  return NextResponse.rewrite(new URL("/404-not-found", request.url));
}

export const config = { matcher: ["/destinations/:slug", "/hikes/:slug"] };
