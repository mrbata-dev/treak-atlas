import { getDb } from "@/server/db";

export async function getSiteCounts() {
  const db = getDb();
  const [people, savedHikes, savedPlaces, hikes, destinations] =
    await Promise.all([
      db.user.count(),
      db.savedHike.count(),
      db.savedDestination.count(),
      db.hike.count(),
      db.destination.count(),
    ]);
  return { people, saves: savedHikes + savedPlaces, hikes, destinations };
}
