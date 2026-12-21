/**
 * Seeds the demo dataset only when the database has no creators yet. Used by the Vercel build so
 * redeploys never wipe data created in the live demo. Run `npm run db:seed` to force a full reseed.
 */
import { execSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";

async function main() {
  const db = new PrismaClient();
  const creators = await db.creator.count();
  await db.$disconnect();
  if (creators > 0) {
    console.log(`seed-if-empty: ${creators} creators present, skipping seed.`);
    return;
  }
  console.log("seed-if-empty: empty database, seeding demo data...");
  execSync("tsx prisma/seed.ts", { stdio: "inherit" });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
