# TrekAtlas

Explore Nepal. Plan Your Journey. Discover Beyond.

A Nepal travel discovery and trekking platform built as one Next.js app.
Progress and known limitations are in [TASKS.md](./TASKS.md).

## Setup

Needs Node.js 22 or later and pnpm 11.

```bash
pnpm install
cp .env.example .env.local   # then fill in the database and secret
pnpm db:migrate && pnpm db:seed
pnpm dev
```

| Command               | What it does                                 |
| --------------------- | -------------------------------------------- |
| `pnpm dev`            | Development server                           |
| `pnpm build`          | Production build                             |
| `pnpm typecheck`      | Generate route types, then run TypeScript    |
| `pnpm lint`           | ESLint                                       |
| `pnpm test`           | Unit tests                                   |
| `pnpm format`         | Prettier                                     |
| `pnpm data:provinces` | Rebuild province outlines from geoBoundaries |

## Environment

Variables are validated in `src/config/env.ts`, and `.env.example` lists all of
them. `NEXT_PUBLIC_SITE_URL` must be set in production, or canonical URLs and
the sitemap will point at localhost.

## Architecture

```text
src/app         routes, metadata, sitemap
src/components  ui (shadcn), layout, and one folder per feature
src/services    all data access and business rules
src/server      database client, cached content, sign-in, sessions
src/content     sourced data that seeds the database
prisma          schema, migrations and seed
src/lib         pure helpers: search, map projection, validation
src/types       Zod schemas and the types inferred from them
```

- Pages call services, which read hikes and destinations from the database
  through `src/server/content.ts`. Results are cached until an admin changes
  something or the site is deployed.
- Cache Components is on, so request-time reads (`searchParams`, `params`) sit
  inside `<Suspense>`.
- The home page map is a light SVG. MapLibre loads only on `/explore`.

## Database and accounts

PostgreSQL on Neon, with Prisma 7 and Better Auth. Prisma 8 is a pre-release and
Better Auth doesn't support it yet, so check both before upgrading.

| Database         | Used by                               |
| ---------------- | ------------------------------------- |
| `trekatlas-live` | Production only                       |
| `trekatlas-dev`  | Local development and Vercel previews |

- Every Vercel build applies new migrations, runs the seed, then builds the pages.
  The seed fills an empty database and refreshes trail data. It never changes
  text, photos or visibility, which belong to the admin area.
- To change the schema, edit `prisma/schema.prisma`, add a migration folder, and
  run `pnpm db:migrate`.
- Public pages are prebuilt and hold nothing personal. The header and Save button
  load the visitor's state afterwards.
- Check access on the server with `requireUser` or `requireAdmin` from
  `src/server/session.ts`. Roles can't be set through the website; use
  `pnpm user:role someone@example.com admin`.

## Admin area

`/admin` lets admins add, edit, hide and delete destinations, and edit or hide
hikes. Public pages, the map and the sitemap update within a few seconds. Each change is
listed on the overview with who made it.

- New places start hidden. Only hidden places can be deleted.
- Forms are checked in `src/lib/validations/admin-content.ts`, including whether
  the point is in the chosen province.
- Photos go to Vercel Blob (`trekatlas-photos-live` and `trekatlas-photos-dev`).
  They are redrawn on the server, which removes the camera's location, and get a
  link preview image. A photo uploaded but never saved stays in the store.
- Every action and admin page must call `requireAdmin` itself.

## Directions

`/explore` gives driving, walking and cycling directions. The browser calls only
our own `/api/directions` and `/api/places`, which validate, cache and rate limit
requests before passing them to Valhalla (routes) and Photon (place search).

**Before launch, point `ROUTING_API_URL` and `PLACES_API_URL` at servers you host
or pay for.** The defaults are public demo servers meant for development and light
use. The rate limiter counts per server instance, so use a shared store at scale.

Routes that leave Nepal are rejected, and a gap between the end of a route and the
requested place is reported and drawn dotted. Map tiles come from OpenFreeMap, and
map data is from OpenStreetMap contributors.

## Hiking routes

`/explore?hike=all` lists the hikes. Text is in `src/content/hikes.ts` and stops,
each an OpenStreetMap place, are in `src/content/hike-stops.json`. After changing a
stop, rebuild its trail and commit the result. Text in this file is only used for
new hikes; edit existing ones at `/admin/hikes`.

```bash
node scripts/build-hikes.mjs            # hikes that have no trail yet
node scripts/build-hikes.mjs --all      # every hike
node scripts/build-hikes.mjs gosaikunda # one hike
```

The script routes between stops along mapped paths and fails if a section makes a
long detour or misses a stop. Heights come from a terrain model; impossible jumps
are smoothed, so climb totals are estimates.

Districts and the places beside each trail come from an OpenStreetMap extract.
Rebuild them after adding a hike; the steps are at the top of
`scripts/build-hike-places.py`.

## Data and licences

Coordinates and elevations cite Wikidata and Wikipedia. Province boundaries are
from the Survey Department of Nepal via geoBoundaries (CC BY 3.0 IGO).
Photographs are from Wikimedia Commons, credited in `src/content/photos.ts` and
at `/sources`. Keep the credit when you change a photo.

## SEO

See [docs/seo.md](docs/seo.md) for how it works, Google Search Console setup and backlinks.
