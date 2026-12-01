import { eq, ilike, max, sql } from "drizzle-orm";
import type { Database } from "./client.ts";
import { voiceActor } from "./schema.ts";

function likePattern(value: string) {
  return `%${value.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
}

export async function listActors(db: Database, options?: { search?: string; limit?: number }) {
  const filter = options?.search ? ilike(voiceActor.name, likePattern(options.search)) : undefined;
  const query = db.select().from(voiceActor).orderBy(voiceActor.vaId);
  const filtered = filter ? query.where(filter) : query;
  return options?.limit ? filtered.limit(options.limit) : filtered;
}

export async function getActor(db: Database, vaId: number) {
  const rows = await db.select().from(voiceActor).where(eq(voiceActor.vaId, vaId));
  return rows[0] ?? null;
}

export async function getActorsByName(db: Database, name: string) {
  return db
    .select()
    .from(voiceActor)
    .where(sql`lower(${voiceActor.name}) = lower(${name})`)
    .orderBy(voiceActor.vaId);
}

export async function createActor(db: Database, name: string) {
  if (name.length === 0 || name.length > 30) {
    throw new Error("Voice actor name must be 1-30 characters.");
  }
  const [{ nextId }] = await db.select({ nextId: max(voiceActor.vaId) }).from(voiceActor);
  const vaId = (nextId ?? 0) + 1;
  await db.insert(voiceActor).values({ vaId, name });
  return getActor(db, vaId);
}

export async function updateActor(db: Database, vaId: number, name: string) {
  if (name.length === 0 || name.length > 30) {
    throw new Error("Voice actor name must be 1-30 characters.");
  }
  const updated = await db
    .update(voiceActor)
    .set({ name })
    .where(eq(voiceActor.vaId, vaId))
    .returning();
  return updated[0] ?? null;
}

export async function deleteActor(db: Database, vaId: number) {
  const deleted = await db.delete(voiceActor).where(eq(voiceActor.vaId, vaId)).returning();
  return deleted[0] ?? null;
}
