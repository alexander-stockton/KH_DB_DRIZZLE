import { sql } from "drizzle-orm";
import {
  check,
  customType,
  index,
  integer,
  numeric,
  pgTable,
  pgView,
  primaryKey,
  smallint,
  text,
  unique,
  varchar,
} from "drizzle-orm/pg-core";

/** Diagram BLOB columns. Postgres has bytea, not BLOB. */
export const bytea = customType<{ data: Buffer; driverData: Uint8Array }>({
  dataType() {
    return "bytea";
  },
  toDriver(value: Buffer) {
    return value;
  },
  fromDriver(value: Uint8Array) {
    return Buffer.from(value);
  },
});

export const localization = pgTable("Localization", {
  localeId: integer("locale_id").primaryKey(),
  language: varchar("language", { length: 10 }).notNull(),
});

export const voiceActor = pgTable("Voice_Actor", {
  vaId: integer("va_id").primaryKey(),
  name: varchar("name", { length: 30 }).notNull(),
});

export const world = pgTable("World", {
  worldId: integer("world_id").primaryKey(),
  artwork: bytea("artwork").notNull(),
});

export const worldLocalization = pgTable(
  "World_Localization",
  {
    worldId: integer("world_id")
      .notNull()
      .references(() => world.worldId),
    localeId: integer("locale_id")
      .notNull()
      .references(() => localization.localeId),
    name: varchar("name", { length: 20 }).notNull(),
    logo: bytea("logo").notNull(),
    origin: varchar("origin", { length: 50 }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.worldId, t.localeId] })],
);

export const area = pgTable(
  "Area",
  {
    worldId: integer("world_id")
      .notNull()
      .references(() => world.worldId),
    areaId: integer("area_id").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.worldId, t.areaId] }),
    // Child tables reference area_id alone, so it has to be unique.
    unique("area_id_unique").on(t.areaId),
  ],
);

export const areaName = pgTable(
  "Area_Name",
  {
    areaId: integer("area_id")
      .notNull()
      .references(() => area.areaId),
    localeId: integer("locale_id")
      .notNull()
      .references(() => localization.localeId),
    name: varchar("name", { length: 20 }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.areaId, t.localeId] })],
);

export const item = pgTable(
  "Item",
  {
    itemId: integer("item_id").primaryKey(),
    rarity: integer("rarity"),
    buyPrice: integer("buy_price"),
    sellPrice: integer("sell_price"),
    hpUp: integer("hp_up"),
    defUp: integer("def_up"),
    mpUp: integer("mp_up"),
    apUp: integer("ap_up"),
    consumable: smallint("consumable").notNull(),
    keyItem: smallint("key_item").notNull(),
    ingredient: smallint("ingredient").notNull(),
    permanent: smallint("permanent").notNull(),
  },
  (t) => [
    check("item_consumable_bool", sql`${t.consumable} in (0, 1)`),
    check("item_key_item_bool", sql`${t.keyItem} in (0, 1)`),
    check("item_ingredient_bool", sql`${t.ingredient} in (0, 1)`),
    check("item_permanent_bool", sql`${t.permanent} in (0, 1)`),
    check("item_buy_nonnegative", sql`${t.buyPrice} is null or ${t.buyPrice} >= 0`),
    check("item_sell_nonnegative", sql`${t.sellPrice} is null or ${t.sellPrice} >= 0`),
  ],
);

export const itemLocalization = pgTable(
  "Item_Localization",
  {
    itemId: integer("item_id")
      .notNull()
      .references(() => item.itemId),
    localeId: integer("locale_id")
      .notNull()
      .references(() => localization.localeId),
    name: varchar("name", { length: 20 }).notNull(),
    description: varchar("description", { length: 255 }).notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.itemId, t.localeId] }),
    index("item_name_idx").on(t.name),
  ],
);

export const accessory = pgTable("Accessory", {
  accessoryId: integer("accessory_id").primaryKey(),
  buyPrice: integer("buy_price").notNull(),
  sellPrice: integer("sell_price").notNull(),
  hp: integer("hp").notNull(),
  mp: integer("mp").notNull(),
  ap: integer("ap").notNull(),
  str: integer("str").notNull(),
  def: integer("def").notNull(),
  exp: numeric("exp", { precision: 5, scale: 2 }).notNull(),
  fireResist: numeric("fire_resist", { precision: 5, scale: 2 }).notNull(),
  blizzardResist: numeric("blizzard_resist", { precision: 5, scale: 2 }).notNull(),
  thunderResist: numeric("thunder_resist", { precision: 5, scale: 2 }).notNull(),
  darkResist: numeric("dark_resist", { precision: 5, scale: 2 }).notNull(),
});

export const accessoryLocalization = pgTable(
  "Accessory_Localization",
  {
    accessoryId: integer("accessory_id")
      .notNull()
      .references(() => accessory.accessoryId),
    localeId: integer("locale_id")
      .notNull()
      .references(() => localization.localeId),
    name: varchar("name", { length: 20 }).notNull(),
    description: varchar("description", { length: 255 }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.accessoryId, t.localeId] })],
);

export const weapon = pgTable(
  "Weapon",
  {
    weaponId: integer("weapon_id").primaryKey(),
    token: bytea("token"),
    str: integer("str").notNull(),
    mp: integer("mp").notNull(),
    critRate: numeric("crit_rate", { precision: 3, scale: 2 }),
    critBonus: integer("crit_bonus"),
    recoil: integer("recoil"),
    length: smallint("length"),
    size: smallint("size"),
    type: smallint("type").notNull(),
    buyPrice: integer("buy_price"),
    sellPrice: integer("sell_price"),
  },
  (t) => [
    check("weapon_type_code", sql`${t.type} in (0, 1, 2, 3)`),
    check("weapon_length_code", sql`${t.length} is null or ${t.length} in (0, 1, 2)`),
    check("weapon_size_code", sql`${t.size} is null or ${t.size} in (0, 1, 2)`),
  ],
);

export const weaponLocalization = pgTable(
  "Weapon_Localization",
  {
    weaponId: integer("weapon_id")
      .notNull()
      .references(() => weapon.weaponId),
    localeId: integer("locale_id")
      .notNull()
      .references(() => localization.localeId),
    name: varchar("name", { length: 20 }).notNull(),
    description: varchar("description", { length: 255 }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.weaponId, t.localeId] })],
);

export const enemy = pgTable(
  "Enemy",
  {
    enemyId: integer("enemy_id").primaryKey(),
    type: smallint("type"),
    artwork: bytea("artwork"),
    boss: smallint("boss").notNull(),
  },
  (t) => [
    check("enemy_type_code", sql`${t.type} is null or ${t.type} in (0, 1, 2)`),
    check("enemy_boss_bool", sql`${t.boss} in (0, 1)`),
    index("enemy_boss_idx").on(t.boss),
  ],
);

export const enemyLocalization = pgTable(
  "Enemy_Localization",
  {
    enemyId: integer("enemy_id")
      .notNull()
      .references(() => enemy.enemyId),
    localeId: integer("locale_id")
      .notNull()
      .references(() => localization.localeId),
    name: varchar("name", { length: 30 }).notNull(),
    description: text("description").notNull(),
  },
  (t) => [primaryKey({ columns: [t.enemyId, t.localeId] })],
);

/**
 * stat_profile_id is the real key. enemy_id and char_id are nullable on the
 * diagram, so they cannot be part of a SQL primary key. A CHECK forces the
 * profile to belong to exactly one of them.
 */
export const statsProfile = pgTable(
  "Stats_Profile",
  {
    statProfileId: integer("stat_profile_id").primaryKey(),
    enemyId: integer("enemy_id").references(() => enemy.enemyId),
    charId: integer("char_id"),
    artwork: bytea("artwork"),
    weaponDef: numeric("weapon_def", { precision: 4, scale: 2 }).notNull(),
    fireDef: numeric("fire_def", { precision: 4, scale: 2 }).notNull(),
    blizzardDef: numeric("blizzard_def", { precision: 4, scale: 2 }).notNull(),
    thunderDef: numeric("thunder_def", { precision: 4, scale: 2 }).notNull(),
    percentageDef: numeric("percentage_def", { precision: 4, scale: 2 }).notNull(),
    stopDef: numeric("stop_def", { precision: 4, scale: 2 }).notNull(),
    koDef: numeric("ko_def", { precision: 4, scale: 2 }).notNull(),
    otherDef: numeric("other_def", { precision: 4, scale: 2 }).notNull(),
  },
  (t) => [
    check(
      "stats_profile_one_owner",
      sql`(${t.enemyId} is null) <> (${t.charId} is null)`,
    ),
  ],
);

export const character = pgTable(
  "Character",
  {
    charId: integer("char_id").primaryKey(),
    statsProfile: integer("stats_profile").references(() => statsProfile.statProfileId),
    /** Diagram marks this FK, but no target table is drawn. */
    techniquesProfile: integer("techniques_profile"),
    ally: smallint("ally").notNull(),
    weaponId: integer("weapon_id").references(() => weapon.weaponId),
    weapon: smallint("weapon"),
  },
  (t) => [
    check("character_ally_code", sql`${t.ally} in (0, 1, 2)`),
    check("character_weapon_code", sql`${t.weapon} is null or ${t.weapon} in (0, 1, 2, 3)`),
  ],
);

export const characterName = pgTable(
  "Character_Name",
  {
    charId: integer("char_id")
      .notNull()
      .references(() => character.charId),
    localeId: integer("locale_id")
      .notNull()
      .references(() => localization.localeId),
    name: varchar("name", { length: 30 }).notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.charId, t.localeId] }),
    unique("character_name_unique").on(t.name),
  ],
);

export const characterVoiceActor = pgTable(
  "Character_Voice_Actor",
  {
    charId: integer("char_id")
      .notNull()
      .references(() => character.charId),
    vaId: integer("va_id")
      .notNull()
      .references(() => voiceActor.vaId),
    localeId: integer("locale_id")
      .notNull()
      .references(() => localization.localeId),
  },
  (t) => [primaryKey({ columns: [t.charId, t.vaId, t.localeId] })],
);

export const characterMetadata = pgTable(
  "Character_Metadata",
  {
    charId: integer("char_id")
      .notNull()
      .references(() => character.charId),
    localeId: integer("locale_id")
      .notNull()
      .references(() => localization.localeId),
    origin: varchar("origin", { length: 50 }).notNull(),
    species: varchar("species", { length: 30 }).notNull(),
    gender: varchar("gender", { length: 20 }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.charId, t.localeId] })],
);

export const ability = pgTable(
  "Ability",
  {
    abilityId: integer("ability_id").primaryKey(),
    apCost: integer("ap_cost").notNull(),
    shared: smallint("shared").notNull(),
  },
  (t) => [check("ability_shared_bool", sql`${t.shared} in (0, 1)`)],
);

export const abilityUser = pgTable(
  "Ability_User",
  {
    abilityId: integer("ability_id")
      .notNull()
      .references(() => ability.abilityId),
    charId: integer("char_id")
      .notNull()
      .references(() => character.charId),
  },
  (t) => [primaryKey({ columns: [t.abilityId, t.charId] })],
);

export const abilityLocalization = pgTable(
  "Ability_Localization",
  {
    abilityId: integer("ability_id")
      .notNull()
      .references(() => ability.abilityId),
    localeId: integer("locale_id")
      .notNull()
      .references(() => localization.localeId),
    inventoryDescription: text("inventory_description").notNull(),
  },
  (t) => [primaryKey({ columns: [t.abilityId, t.localeId] })],
);

export const characterStatsWorld = pgTable("CharacterStats_World", {
  statProfileId: integer("stat_profile_id")
    .primaryKey()
    .references(() => statsProfile.statProfileId),
  worldId: integer("world_id")
    .notNull()
    .references(() => world.worldId),
  hp: integer("hp").notNull(),
  str: integer("str").notNull(),
  def: integer("def").notNull(),
  mpRec: integer("mp_rec").notNull(),
  exp: integer("exp").notNull(),
});

export const characterStatsReward = pgTable(
  "CharacterStats_Reward",
  {
    statWorldId: integer("stat_world_id")
      .notNull()
      .references(() => characterStatsWorld.statProfileId),
    itemId: integer("item_id")
      .notNull()
      .references(() => item.itemId),
    quantity: integer("quantity").notNull(),
    dropChance: numeric("drop_chance", { precision: 5, scale: 2 }).notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.statWorldId, t.itemId] }),
    check("drop_chance_percent", sql`${t.dropChance} >= 0 and ${t.dropChance} <= 100`),
  ],
);

export const statsAttacks = pgTable(
  "Stats_Attacks",
  {
    statProfileId: integer("stat_profile_id")
      .notNull()
      .references(() => statsProfile.statProfileId),
    attackId: integer("attack_id").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.statProfileId, t.attackId] }),
    unique("attack_id_unique").on(t.attackId),
  ],
);

export const attackLocalization = pgTable(
  "Attack_Localization",
  {
    attackId: integer("attack_id")
      .notNull()
      .references(() => statsAttacks.attackId),
    localeId: integer("locale_id")
      .notNull()
      .references(() => localization.localeId),
    name: varchar("name", { length: 50 }).notNull(),
    description: varchar("description", { length: 255 }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.attackId, t.localeId] })],
);

export const worldCharInclusion = pgTable(
  "World_Char_Inclusion",
  {
    worldId: integer("world_id")
      .notNull()
      .references(() => world.worldId),
    charId: integer("char_id")
      .notNull()
      .references(() => character.charId),
  },
  (t) => [primaryKey({ columns: [t.worldId, t.charId] })],
);

export const worldEnemyInclusion = pgTable(
  "World_Enemy_Inclusion",
  {
    worldId: integer("world_id")
      .notNull()
      .references(() => world.worldId),
    enemyId: integer("enemy_id")
      .notNull()
      .references(() => enemy.enemyId),
  },
  (t) => [primaryKey({ columns: [t.worldId, t.enemyId] })],
);

export const itemLocation = pgTable(
  "Item_Location",
  {
    areaId: integer("area_id")
      .notNull()
      .references(() => area.areaId),
    itemId: integer("item_id")
      .notNull()
      .references(() => item.itemId),
    localeId: integer("locale_id")
      .notNull()
      .references(() => localization.localeId),
    howToObtain: text("how_to_obtain").notNull(),
  },
  (t) => [primaryKey({ columns: [t.areaId, t.itemId, t.localeId] })],
);

export const trinityMark = pgTable(
  "Trinity_Mark",
  {
    areaId: integer("area_id")
      .notNull()
      .references(() => area.areaId),
    localeId: integer("locale_id")
      .notNull()
      .references(() => localization.localeId),
    reward: varchar("reward", { length: 105 }).notNull(),
    location: varchar("location", { length: 150 }).notNull(),
    color: smallint("color").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.areaId, t.localeId, t.reward] }),
    check("trinity_color_code", sql`${t.color} in (0, 1, 2, 3, 4)`),
  ],
);

export const synthesisList = pgTable("Synthesis_List", {
  listId: integer("list_id").primaryKey(),
  unlockAfter: integer("unlock_after").notNull(),
});

export const synthesisRecipe = pgTable(
  "Synthesis_Recipe",
  {
    recipeId: integer("recipe_id").primaryKey(),
    listId: integer("list_id")
      .notNull()
      .references(() => synthesisList.listId),
    rewardItemId: integer("reward_item_id")
      .unique()
      .references(() => item.itemId),
    rewardAccessoryId: integer("reward_accessory_id")
      .unique()
      .references(() => accessory.accessoryId),
    rewardWeaponId: integer("reward_weapon_id")
      .unique()
      .references(() => weapon.weaponId),
  },
  (t) => [
    check(
      "synthesis_one_reward",
      sql`(case when ${t.rewardItemId} is null then 0 else 1 end
        + case when ${t.rewardAccessoryId} is null then 0 else 1 end
        + case when ${t.rewardWeaponId} is null then 0 else 1 end) = 1`,
    ),
  ],
);

export const synthesisLineItem = pgTable(
  "Synthesis_LineItem",
  {
    recipeId: integer("recipe_id")
      .notNull()
      .references(() => synthesisRecipe.recipeId),
    itemId: integer("item_id")
      .notNull()
      .references(() => item.itemId),
    quantity: integer("quantity").notNull(),
  },
  (t) => [primaryKey({ columns: [t.recipeId, t.itemId] })],
);

export const gummiBlock = pgTable(
  "Gummi_Block",
  {
    gBlockId: integer("g_block_id").primaryKey(),
    placementLimit: integer("placement_limit").notNull(),
    price: integer("price"),
    sizeX: smallint("sizeX"),
    sizeY: smallint("sizeY"),
    sizeZ: smallint("sizeZ"),
    armor: integer("armor"),
    power: integer("power"),
    handling: integer("handling"),
    shape: smallint("shape"),
  },
  (t) => [check("gummi_shape_code", sql`${t.shape} is null or ${t.shape} between 0 and 7`)],
);

export const gummiBlockLocalization = pgTable(
  "Gummi_Block_Localization",
  {
    gBlockId: integer("g_block_id")
      .notNull()
      .references(() => gummiBlock.gBlockId),
    localeId: integer("locale_id")
      .notNull()
      .references(() => localization.localeId),
    name: varchar("name", { length: 20 }).notNull(),
    description: varchar("description", { length: 255 }).notNull(),
    availability: varchar("availability", { length: 255 }),
  },
  (t) => [primaryKey({ columns: [t.gBlockId, t.localeId] })],
);

export const gummiShip = pgTable("Gummi_Ship", {
  gShipId: integer("g_ship_id").primaryKey(),
  routeSource: integer("route_source").references(() => world.worldId),
  routeDest: integer("route_dest").references(() => world.worldId),
});

export const gummiShipLocalization = pgTable(
  "Gummi_Ship_Localization",
  {
    gShipId: integer("g_ship_id")
      .notNull()
      .references(() => gummiShip.gShipId),
    localeId: integer("locale_id")
      .notNull()
      .references(() => localization.localeId),
    howToObtain: varchar("how_to_obtain", { length: 200 }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.gShipId, t.localeId] })],
);

export const journalCategory = pgTable(
  "Journal_Category",
  {
    categoryId: integer("category_id").notNull(),
    localeId: integer("locale_id")
      .notNull()
      .references(() => localization.localeId),
    name: varchar("name", { length: 50 }).notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.categoryId, t.localeId] }),
    unique("journal_category_id_unique").on(t.categoryId),
  ],
);

export const journalEntry = pgTable(
  "Journal_Entry",
  {
    categoryId: integer("category_id")
      .notNull()
      .references(() => journalCategory.categoryId),
    title: varchar("title", { length: 30 }).notNull(),
    content: text("content").notNull(),
  },
  (t) => [primaryKey({ columns: [t.categoryId, t.title] })],
);

export const scriptSection = pgTable(
  "Script_Section",
  {
    sectionId: integer("section_id").notNull(),
    localeId: integer("locale_id")
      .notNull()
      .references(() => localization.localeId),
    name: varchar("name", { length: 50 }).notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.sectionId, t.localeId] }),
    unique("script_section_id_unique").on(t.sectionId),
  ],
);

export const sectionContent = pgTable(
  "Section_Content",
  {
    sectionId: integer("section_id")
      .notNull()
      .references(() => scriptSection.sectionId),
    title: varchar("title", { length: 30 }).notNull(),
    content: text("content").notNull(),
  },
  (t) => [primaryKey({ columns: [t.sectionId, t.title] })],
);

export const walkthrough = pgTable(
  "Walkthrough",
  {
    walkthroughId: integer("walkthrough_id").notNull(),
    visitNum: integer("visit_num").notNull(),
    worldId: integer("world_id")
      .notNull()
      .references(() => world.worldId),
  },
  (t) => [
    primaryKey({ columns: [t.walkthroughId, t.visitNum] }),
    unique("walkthrough_id_unique").on(t.walkthroughId),
  ],
);

export const walkthroughEnemy = pgTable(
  "Walkthrough_Enemy",
  {
    walkthroughId: integer("walkthrough_id")
      .notNull()
      .references(() => walkthrough.walkthroughId),
    enemyId: integer("enemy_id")
      .notNull()
      .references(() => enemy.enemyId),
  },
  (t) => [primaryKey({ columns: [t.walkthroughId, t.enemyId] })],
);

export const walkthroughBoss = pgTable(
  "Walkthrough_Boss",
  {
    walkthroughId: integer("walkthrough_id")
      .notNull()
      .references(() => walkthrough.walkthroughId),
    enemyId: integer("enemy_id")
      .notNull()
      .references(() => enemy.enemyId),
  },
  (t) => [primaryKey({ columns: [t.walkthroughId, t.enemyId] })],
);

export const walkthroughReward = pgTable(
  "Walkthrough_Reward",
  {
    walkthroughId: integer("walkthrough_id")
      .primaryKey()
      .references(() => walkthrough.walkthroughId),
    rewardItemId: integer("reward_item_id")
      .unique()
      .references(() => item.itemId),
    rewardAccessoryId: integer("reward_accessory_id")
      .unique()
      .references(() => accessory.accessoryId),
    rewardWeaponId: integer("reward_weapon_id")
      .unique()
      .references(() => weapon.weaponId),
  },
  (t) => [
    check(
      "walkthrough_one_reward",
      sql`(case when ${t.rewardItemId} is null then 0 else 1 end
        + case when ${t.rewardAccessoryId} is null then 0 else 1 end
        + case when ${t.rewardWeaponId} is null then 0 else 1 end) <= 1`,
    ),
  ],
);

export const walkthroughSection = pgTable(
  "Walkthrough_Section",
  {
    walkthroughId: integer("walkthrough_id")
      .notNull()
      .references(() => walkthrough.walkthroughId),
    sectionId: integer("section_id").notNull(),
    localeId: integer("locale_id")
      .notNull()
      .references(() => localization.localeId),
    name: varchar("name", { length: 50 }).notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.walkthroughId, t.sectionId, t.localeId] }),
    unique("walkthrough_section_id_unique").on(t.sectionId),
  ],
);

export const walkthroughContent = pgTable(
  "Walkthrough_Content",
  {
    sectionId: integer("section_id")
      .notNull()
      .references(() => walkthroughSection.sectionId),
    title: varchar("title", { length: 30 }).notNull(),
    content: text("content").notNull(),
  },
  (t) => [primaryKey({ columns: [t.sectionId, t.title] })],
);

/** Party member, the weapon they have equipped, and one equipped ability. */
export const partyLoadout = pgView("party_loadout", {
  characterName: varchar("character_name", { length: 30 }),
  weaponName: varchar("weapon_name", { length: 20 }),
  weaponStr: integer("weapon_str"),
  abilityName: text("ability_name"),
}).existing();
