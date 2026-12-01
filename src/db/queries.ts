import { and, eq, ilike, sql } from "drizzle-orm";
import type { Database } from "./client.ts";
import {
  characterStatsReward,
  characterStatsWorld,
  enemy,
  enemyLocalization,
  item,
  itemLocalization,
  partyLoadout,
  statsProfile,
  worldEnemyInclusion,
  worldLocalization,
} from "./schema.ts";

function likePattern(value: string) {
  return `%${value.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
}

/** Enemies in each world, their HP, and any item they drop. */
export async function enemyDropsByWorld(
  db: Database,
  options?: { world?: string; limit?: number },
) {
  const filter = options?.world
    ? ilike(worldLocalization.name, likePattern(options.world))
    : undefined;
  const query = db
    .select({
      world: worldLocalization.name,
      enemy: enemyLocalization.name,
      boss: enemy.boss,
      hp: characterStatsWorld.hp,
      drop: itemLocalization.name,
      dropChance: characterStatsReward.dropChance,
    })
    .from(worldEnemyInclusion)
    .innerJoin(
      worldLocalization,
      and(
        eq(worldLocalization.worldId, worldEnemyInclusion.worldId),
        eq(worldLocalization.localeId, 1),
      ),
    )
    .innerJoin(enemy, eq(enemy.enemyId, worldEnemyInclusion.enemyId))
    .innerJoin(
      enemyLocalization,
      and(eq(enemyLocalization.enemyId, enemy.enemyId), eq(enemyLocalization.localeId, 1)),
    )
    .innerJoin(statsProfile, eq(statsProfile.enemyId, enemy.enemyId))
    .innerJoin(
      characterStatsWorld,
      eq(characterStatsWorld.statProfileId, statsProfile.statProfileId),
    )
    .leftJoin(
      characterStatsReward,
      eq(characterStatsReward.statWorldId, characterStatsWorld.statProfileId),
    )
    .leftJoin(
      itemLocalization,
      and(
        eq(itemLocalization.itemId, characterStatsReward.itemId),
        eq(itemLocalization.localeId, 1),
      ),
    );
  const filtered = filter ? query.where(filter) : query;
  return options?.limit ? filtered.limit(options.limit) : filtered;
}

export async function readPartyLoadout(
  db: Database,
  options?: { character?: string; limit?: number },
) {
  const filter = options?.character
    ? ilike(partyLoadout.characterName, likePattern(options.character))
    : undefined;
  const query = db.select().from(partyLoadout);
  const filtered = filter ? query.where(filter) : query;
  return options?.limit ? filtered.limit(options.limit) : filtered;
}

export async function setItemShopPrice(
  db: Database,
  itemId: number,
  buyPrice: number,
  sellPrice: number,
) {
  await db.execute(sql`CALL set_item_shop_price(${itemId}, ${buyPrice}, ${sellPrice})`);
  return db
    .select({
      itemId: item.itemId,
      name: itemLocalization.name,
      buyPrice: item.buyPrice,
      sellPrice: item.sellPrice,
    })
    .from(item)
    .innerJoin(
      itemLocalization,
      and(eq(itemLocalization.itemId, item.itemId), eq(itemLocalization.localeId, 1)),
    )
    .where(eq(item.itemId, itemId));
}
