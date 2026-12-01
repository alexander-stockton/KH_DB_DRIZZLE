import path from "node:path";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "./schema.ts";

const here = path.dirname(fileURLToPath(import.meta.url));

export const projectRoot = path.resolve(here, "../..");
export const dataDir = path.join(projectRoot, "data", "kh");

export async function openDb() {
  const client = new PGlite(dataDir);
  const db = drizzle({ client, schema });
  return { client, db, schema };
}

export type Database = Awaited<ReturnType<typeof openDb>>["db"];
