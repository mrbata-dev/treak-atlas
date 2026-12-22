/**
 * Copies destinations and hikes from src/content into the database. Safe to
 * repeat: rows are updated in place, so what people saved stays saved.
 */
import { PrismaPg } from "@prisma/adapter-pg";
import { config } from "dotenv";
import { destinations } from "@/content/destinations";
import { sourceHikes } from "@/content/hike-data";
import { PrismaClient } from "@/generated/prisma/client";
import { strictSsl } from "@/lib/database-url";
import { destinationSchema } from "@/types/destination";

config({ path: ".env.local", quiet: true });
const url = process.env.DATABASE_URL_UNPOOLED;
if (!url) throw new Error("DATABASE_URL_UNPOOLED is not set");
const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: strictSsl(url), max: 5 }),
});

async function main() {
  for (const [position, source] of destinations.entries()) {
    const { slug, coordinates, ...fields } = destinationSchema.parse(source);
    const data = {
      ...fields,
      ...coordinates,
      position,
      nameNe: fields.nameNe ?? null,
      elevation: fields.elevation ?? null,
      elevationNote: fields.elevationNote ?? null,
    };
    await db.destination.upsert({
      where: { slug },
      create: { slug, ...data },
      update: data,
    });
  }

  const rows = sourceHikes.map((hike, position) => {
    const { slug, pin, stops, places, legs, coordinates, elevation, ...rest } =
      hike;
    const data = {
      ...rest,
      position,
      notice: rest.notice ?? null,
      pinLongitude: pin[0],
      pinLatitude: pin[1],
      trail: { stops, places, legs, coordinates, elevation },
    };
    return { slug, data };
  });
  for (let start = 0; start < rows.length; start += 5) {
    await Promise.all(
      rows.slice(start, start + 5).map(({ slug, data }) =>
        db.hike.upsert({
          where: { slug },
          create: { slug, ...data },
          update: data,
        }),
      ),
    );
  }

  const [places, hikes] = await Promise.all([
    db.destination.count(),
    db.hike.count(),
  ]);
  console.log(`Database has ${places} destinations and ${hikes} hikes.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
