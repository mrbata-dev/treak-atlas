import type { SavedItem, SavedSlugs } from "@/lib/validations/account";
import { getDb } from "@/server/db";

/** Saved hikes and places. Callers pass the id of the signed-in person. */

export async function listSaved(userId: string): Promise<SavedSlugs> {
  const newestFirst = {
    where: { userId },
    orderBy: { createdAt: "desc" },
  } as const;
  const [hikes, destinations] = await Promise.all([
    getDb().savedHike.findMany(newestFirst),
    getDb().savedDestination.findMany(newestFirst),
  ]);
  return {
    hike: hikes.map(({ hikeSlug }) => hikeSlug),
    destination: destinations.map(({ destinationSlug }) => destinationSlug),
  };
}

/** Repeating a call changes nothing. Returns false for an unknown slug. */
export async function setSaved(userId: string, item: SavedItem) {
  const { kind, slug, saved } = item;
  const db = getDb();
  if (kind === "hike") {
    const row = { userId, hikeSlug: slug };
    if (!saved) await db.savedHike.deleteMany({ where: row });
    else if (!(await db.hike.count({ where: { slug, published: true } })))
      return false;
    else await db.savedHike.createMany({ data: row, skipDuplicates: true });
  } else {
    const row = { userId, destinationSlug: slug };
    if (!saved) await db.savedDestination.deleteMany({ where: row });
    else if (
      !(await db.destination.count({ where: { slug, published: true } }))
    )
      return false;
    else
      await db.savedDestination.createMany({ data: row, skipDuplicates: true });
  }
  return true;
}
