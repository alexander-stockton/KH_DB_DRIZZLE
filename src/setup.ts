import fs from "node:fs";
import path from "node:path";
import { migrate } from "drizzle-orm/pglite/migrator";
import { dataDir, openDb, projectRoot } from "./db/client.ts";
import { seed } from "./db/seed.ts";
import { countTable, tableNames } from "./db/tables.ts";

export async function resetAndSeed() {
  console.log(`Opening database at ${dataDir}`);
  fs.mkdirSync(dataDir, { recursive: true });
  const { client, db } = await openDb();
  console.log("Dropping existing public and drizzle schemas");
  await client.exec(`
    DROP SCHEMA IF EXISTS public CASCADE;
    CREATE SCHEMA public;
    DROP SCHEMA IF EXISTS drizzle CASCADE;
  `);
  const migrationsFolder = path.join(projectRoot, "drizzle");
  for (const file of fs.readdirSync(migrationsFolder)) {
    if (file.endsWith(".sql")) {
      console.log(`Reading ${path.join("drizzle", file)}`);
    }
  }
  console.log("Creating tables, checks, unique constraints, and indexes");
  await migrate(db, { migrationsFolder });
  const extrasPath = path.join(projectRoot, "src", "db", "extras.sql");
  console.log(`Reading ${path.relative(projectRoot, extrasPath)}`);
  const extras = fs.readFileSync(extrasPath, "utf8");
  console.log(extras.trimEnd());
  await client.exec(extras);
  console.log("\nLoading seed rows");
  await seed(db);
  let total = 0;
  for (const name of tableNames) total += await countTable(db, name);
  console.log(`\nTotal rows: ${total}`);
  if (total < 2000) {
    throw new Error(`Seed loaded ${total} rows. Expected at least 2000.`);
  }
  await client.close();
  console.log("\nDatabase created and seeded.");
}

const isDirectRun = process.argv[1]?.replaceAll("\\", "/").endsWith("/src/setup.ts");
if (isDirectRun) {
  await resetAndSeed();
}
