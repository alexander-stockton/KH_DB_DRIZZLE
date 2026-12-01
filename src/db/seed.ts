import { eq } from "drizzle-orm";
import { renderTable } from "./ascii.ts";
import { loadCatalog } from "./catalog.ts";
import type { Database } from "./client.ts";
import {
  ability,
  abilityLocalization,
  abilityUser,
  accessory,
  accessoryLocalization,
  area,
  areaName,
  attackLocalization,
  character,
  characterMetadata,
  characterName,
  characterStatsReward,
  characterStatsWorld,
  characterVoiceActor,
  enemy,
  enemyLocalization,
  gummiBlock,
  gummiBlockLocalization,
  gummiShip,
  gummiShipLocalization,
  item,
  itemLocalization,
  itemLocation,
  journalCategory,
  journalEntry,
  localization,
  statsAttacks,
  statsProfile,
  synthesisLineItem,
  synthesisList,
  synthesisRecipe,
  trinityMark,
  voiceActor,
  walkthrough,
  walkthroughBoss,
  walkthroughContent,
  walkthroughEnemy,
  walkthroughReward,
  walkthroughSection,
  weapon,
  weaponLocalization,
  world,
  worldCharInclusion,
  worldEnemyInclusion,
  worldLocalization,
} from "./schema.ts";
import { importScript } from "./wiki.ts";

/**
 * Kingdom Hearts (the first game) rows, read from the KH1 wiki pages at seed
 * time. Shop prices are the original number on those pages. A parenthetical
 * price, a Final Mix-only row, and later games are left out. Tables that have
 * no page of their own are filled from the page they belong to: walkthrough
 * bosses and enemies from the walkthrough infoboxes, synthesis ingredients
 * from each material page's Kingdom Hearts list, and item areas from the
 * item-location and trinity pages.
 */

const EN = 1;
const JA = 2;
const FR = 3;

async function insert(
  db: Database,
  table: Parameters<Database["insert"]>[0],
  name: string,
  rows: Record<string, unknown>[],
) {
  if (rows.length === 0) return;
  console.log(`\n${name}: reading ${rows.length} row(s)`);
  console.log(renderTable(rows.slice(0, 8)));
  if (rows.length > 8) console.log(`(${rows.length - 8} more rows)`);
  for (let index = 0; index < rows.length; index += 100) {
    await db.insert(table).values(rows.slice(index, index + 100) as never);
  }
}

export async function seed(db: Database) {
  const catalog = await loadCatalog();

  await insert(db, localization, "Localization", [
    { localeId: EN, language: "English" },
    { localeId: JA, language: "Japanese" },
    { localeId: FR, language: "French" },
  ]);
  await insert(db, voiceActor, "Voice_Actor", catalog.voiceActors);
  await insert(db, world, "World", catalog.worlds);
  await insert(db, worldLocalization, "World_Localization", catalog.worldLocalization);
  await insert(db, area, "Area", catalog.areas);
  await insert(db, areaName, "Area_Name", catalog.areaNames);
  await insert(db, item, "Item", catalog.items);
  await insert(db, itemLocalization, "Item_Localization", catalog.itemLocalization);
  await insert(db, accessory, "Accessory", catalog.accessories);
  await insert(db, accessoryLocalization, "Accessory_Localization", catalog.accessoryLocalization);
  await insert(db, weapon, "Weapon", catalog.weapons);
  await insert(db, weaponLocalization, "Weapon_Localization", catalog.weaponLocalization);
  await insert(db, enemy, "Enemy", catalog.enemies);
  await insert(db, enemyLocalization, "Enemy_Localization", catalog.enemyLocalization);
  await insert(db, character, "Character", catalog.characters);
  await insert(db, characterName, "Character_Name", catalog.characterNames);
  await insert(db, characterVoiceActor, "Character_Voice_Actor", catalog.characterVoiceActors);
  await insert(db, characterMetadata, "Character_Metadata", catalog.characterMetadata);
  await insert(db, ability, "Ability", catalog.abilities);
  await insert(db, abilityLocalization, "Ability_Localization", catalog.abilityLocalization);
  await insert(db, abilityUser, "Ability_User", catalog.abilityUsers);
  await insert(db, statsProfile, "Stats_Profile", catalog.statsProfiles);
  for (const link of catalog.characterLinks) {
    await db.update(character).set({ statsProfile: link.statProfileId }).where(eq(character.charId, link.charId));
  }
  await insert(db, characterStatsWorld, "CharacterStats_World", catalog.characterStatsWorld);
  await insert(db, characterStatsReward, "CharacterStats_Reward", catalog.characterStatsReward);
  await insert(db, statsAttacks, "Stats_Attacks", catalog.statsAttacks);
  await insert(db, attackLocalization, "Attack_Localization", catalog.attackLocalization);
  await insert(db, worldCharInclusion, "World_Char_Inclusion", catalog.worldCharacters);
  await insert(db, worldEnemyInclusion, "World_Enemy_Inclusion", catalog.worldEnemies);
  await insert(db, itemLocation, "Item_Location", catalog.itemLocations);
  await insert(db, trinityMark, "Trinity_Mark", catalog.trinityMarks);
  await insert(db, synthesisList, "Synthesis_List", catalog.synthesisLists);
  await insert(db, synthesisRecipe, "Synthesis_Recipe", catalog.synthesisRecipes);
  await insert(db, synthesisLineItem, "Synthesis_LineItem", catalog.synthesisLineItems);
  await insert(db, gummiBlock, "Gummi_Block", catalog.gummiBlocks);
  await insert(db, gummiBlockLocalization, "Gummi_Block_Localization", catalog.gummiBlockLocalization);
  await insert(db, gummiShip, "Gummi_Ship", catalog.gummiShips);
  await insert(db, gummiShipLocalization, "Gummi_Ship_Localization", catalog.gummiShipLocalization);
  await insert(db, journalCategory, "Journal_Category", catalog.journalCategories);
  await insert(db, journalEntry, "Journal_Entry", catalog.journalEntries);
  await insert(db, walkthrough, "Walkthrough", catalog.walkthroughs);
  await insert(db, walkthroughEnemy, "Walkthrough_Enemy", catalog.walkthroughEnemies);
  await insert(db, walkthroughBoss, "Walkthrough_Boss", catalog.walkthroughBosses);
  await insert(db, walkthroughReward, "Walkthrough_Reward", catalog.walkthroughRewards);
  await insert(db, walkthroughSection, "Walkthrough_Section", catalog.walkthroughSections);
  await insert(db, walkthroughContent, "Walkthrough_Content", catalog.walkthroughContent);
  await importScript(db);
}
