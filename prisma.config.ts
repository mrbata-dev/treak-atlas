import { config } from "dotenv";
import { defineConfig } from "prisma/config";

// Values already set, as on Vercel, win over the file.
config({ path: ".env.local", quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  // Migrations need a direct connection, not the pooled one the app uses.
  datasource: { url: process.env.DATABASE_URL_UNPOOLED ?? "" },
});
