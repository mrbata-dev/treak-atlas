import { getHike } from "@/services/hike-service";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/hikes/[slug]">,
) {
  const hike = await getHike((await params).slug);
  if (!hike) return Response.json({ error: "not-found" }, { status: 404 });
  return Response.json(hike, {
    headers: { "Cache-Control": "public, max-age=0, s-maxage=3600" },
  });
}
