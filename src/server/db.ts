import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { attachDatabasePool } from "@vercel/functions";
import { Pool } from "pg";
import { PrismaClient } from "@/generated/prisma/client";
import { strictSsl } from "@/lib/database-url";

function createClient() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const pool = new Pool({ connectionString: strictSsl(url), max: 5 });
  // Closes idle connections before Vercel suspends the instance.
  attachDatabasePool(pool);
  return new PrismaClient({ adapter: new PrismaPg(pool) });
}

const store = globalThis as { trekatlasDb?: PrismaClient };

/** One client per process, kept across reloads in development. */
export function getDb() {
  return (store.trekatlasDb ??= createClient());
}
