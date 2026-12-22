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
- Destination text is written from the cited sources and still needs review by
  someone with local knowledge.
- On phones, some map pins sit closer than the 24 px touch guideline. The place
  names below the map are the full-size alternative.
- No browser tests are committed yet. Playwright arrives in Phase 8.

## Phase 2: Database and authentication (done)

- [x] PostgreSQL on Neon, Prisma schema, migration, repeatable seed
- [x] Better Auth: email and password, change password, delete account
- [x] Protected pages, user and admin roles
- [x] Saved hikes and destinations (brought forward from Phase 4)
- [x] Privacy page
- [ ] Password reset and email verification (needs an email service)
- [ ] Google sign-in (needs Google keys)

### Known limitations

- A forgotten password can't be reset, and emails aren't verified.
- PostGIS is available on Neon but not used yet; no query needs it.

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

## Phase 4: Admin area (done)

- [x] Add, edit, hide and delete destinations, with a map picker
- [x] Photo uploads with required credit and licence
- [x] Edit hike text and warnings, hide a hike
- [x] Change log, and protection against overwriting someone else's edit

### Known limitations

- The home page picks (places to start, treks, route ideas) are still set in
  `src/content/home.ts`. Hidden places drop out of them.
- A hidden hike can still open from the map for up to five minutes.
- Deleted places can't be restored from the website.

## Later phases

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
