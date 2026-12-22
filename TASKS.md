# Tasks

## Phase 0: Foundation (done)

- [x] `src/` layout, strict TypeScript, Tailwind v4, shadcn/ui
- [x] ESLint, Prettier, Vitest
- [x] Validated environment variables
- [x] README, PRODUCT.md, DESIGN.md

## Phase 1: Design system and public UI (done)

- [x] Design tokens, light and dark themes
- [x] Navigation, mobile menu, footer
- [x] Home page with search, province map and elevation view
- [x] Destination listing and detail pages, sources page
- [x] Sitemap, robots, metadata, 404 and error pages

### Known limitations

- "Plan Your Trip" leads to route ideas until the planner ships in Phase 6.
- "Before you go" links to official bodies until guides ship in Phase 7.
- Unknown destination slugs show the 404 page with `noindex`, but the HTTP
  status is 200 because the response is already streaming. Fix with a slug
  check in Proxy once the database exists.
- Destination text is written from the cited sources and still needs review by
  someone with local knowledge.
- On phones, some map pins sit closer than the 24 px touch guideline. The place
  names below the map are the full-size alternative.
- No browser tests are committed yet. Playwright arrives in Phase 8.

## Phase 2: Database and authentication (next)

- [ ] PostgreSQL and Prisma schema, migrations, repeatable seed
- [ ] Better Auth: email and password, Google when configured
- [ ] Protected routes, roles and permissions

## Phase 3: Interactive map (started early)

- [x] MapCN and MapLibre on `/explore`, light and dark basemaps
- [x] Directions: from and to search, my location, map click, swap
- [x] Drive, walk and cycle, with alternatives and direction arrows
- [x] Step list, elevation profile, warnings, shareable links
- [x] 67 hiking routes with trail, stops, climbs and warnings
- [x] Hike search with district and length filters
- [x] Viewpoints, temples, nature, heritage and camps along each hike
- [ ] Category filters, clustering and loading by visible bounds
- [ ] Mobile bottom sheet

### Known limitations

- Routing and place search use public demo servers until you host your own.
- No live traffic, closures, transit or voice navigation.
- Not included, because OpenStreetMap has no connected trail to the end: Kakani
  to Surya Chaur, Bethanchok to Narayanthan, Kajin Sara Lake.
- Trails come from OpenStreetMap and are not verified by TrekAtlas.

## Later phases

- [ ] 4: Destination management, favourites, admin
- [ ] 5: Trekking system
- [ ] 6: Trip planner
- [ ] 7: Guides and community
- [ ] 8: Quality and deployment

## SEO

- [x] A page for every hike, plus `/hikes`
- [x] Titles, descriptions, canonicals, share images, structured data, sitemap
- [x] Real 404 status for unknown hikes and destinations
- [ ] Verify Google Search Console and submit the sitemap (site owner)
- [ ] Backlinks (see `docs/seo.md`)
