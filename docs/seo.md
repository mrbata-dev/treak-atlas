# SEO guide

## What the site does by itself

- Every page has its own title, description, canonical address, share image and
  structured data. New pages should use `pageMetadata` in `src/lib/seo.ts`.
- `/sitemap.xml` lists every page, hike and destination. `/robots.txt` points to it.
- Unknown and hidden hikes and destinations return a real 404.
- Photos uploaded in the admin area get a share image. For the ones in `public`,
  run `node scripts/build-share-images.mjs` after changing them.

## Google Search Console (needs the site owner's Google account)

1. Open https://search.google.com/search-console and add a **URL prefix**
   property with the live address.
2. Choose the **HTML tag** method and copy only the `content` value.
3. Save it in Vercel as `GOOGLE_SITE_VERIFICATION` for Production, then redeploy.
4. Press **Verify**, then submit `sitemap.xml` under **Sitemaps**.
5. Use **URL inspection** and **Request indexing** for the home page, `/hikes`
   and a few of the best hikes.

If the site moves to its own domain, set `NEXT_PUBLIC_SITE_URL` to it, redeploy,
redirect the old address and add the new one to Search Console.

## Backlinks

Links should be earned. Bought links and link swaps break Google's rules.

1. **Own profiles:** link the site from the GitHub repository and social pages.
2. **Local partners:** offer guesthouses, guides and trekking agencies the page
   for the trail that passes them, so they can send it to guests.
3. **Hiking clubs and colleges** in Kathmandu, Kavre, Lalitpur, Bhaktapur and
   Nuwakot: share the page for a hike they already run.
4. **Travel writers:** offer a map page for a trail their article describes.
5. **Communities:** answer real questions in Nepal travel and hiking forums, and
   link a route only when it answers the question. Follow each forum's rules.
6. **OpenStreetMap Nepal community:** show how the site uses their trail data.

First-hand trail notes and original photos would help most: they give people a
reason to link here instead of to another map.
