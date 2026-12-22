/**
 * Makes an existing account an admin, or an ordinary user again.
 * Usage: pnpm user:role someone@example.com admin
 */
import { PrismaPg } from "@prisma/adapter-pg";
import { config } from "dotenv";
import { PrismaClient } from "@/generated/prisma/client";
import { strictSsl } from "@/lib/database-url";

config({ path: ".env.local", quiet: true });
const [email, role] = process.argv.slice(2);
const url = process.env.DATABASE_URL_UNPOOLED;

async function main() {
  if (!url) throw new Error("DATABASE_URL_UNPOOLED is not set");
  if (!email || (role !== "admin" && role !== "user"))
    throw new Error("Usage: pnpm user:role <email> <admin|user>");
  const db = new PrismaClient({
    adapter: new PrismaPg({ connectionString: strictSsl(url) }),
  });
  const { count } = await db.user.updateMany({
    where: { email: email.toLowerCase() },
    data: { role },
  });
  await db.$disconnect();
  if (count === 0) throw new Error("No account has that email");
  console.log(`Role is now ${role}.`);
}

main().catch((error: Error) => {
  console.error(error.message);
  process.exitCode = 1;
});
