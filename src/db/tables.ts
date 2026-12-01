import { sql } from "drizzle-orm";
import type { Database } from "./client.ts";

export const tableNames = [
  "Localization",
  "Voice_Actor",
  "World",
  "World_Localization",
  "Area",
  "Area_Name",
  "Item",
  "Item_Localization",
  "Accessory",
  "Accessory_Localization",
  "Weapon",
  "Weapon_Localization",
  "Enemy",
  "Enemy_Localization",
  "Stats_Profile",
  "Character",
  "Character_Name",
  "Character_Voice_Actor",
  "Character_Metadata",
  "Ability",
  "Ability_User",
  "Ability_Localization",
  "CharacterStats_World",
  "CharacterStats_Reward",
  "Stats_Attacks",
  "Attack_Localization",
  "World_Char_Inclusion",
  "World_Enemy_Inclusion",
  "Item_Location",
  "Trinity_Mark",
  "Synthesis_List",
  "Synthesis_Recipe",
  "Synthesis_LineItem",
  "Gummi_Block",
  "Gummi_Block_Localization",
  "Gummi_Ship",
  "Gummi_Ship_Localization",
  "Journal_Category",
  "Journal_Entry",
  "Script_Section",
  "Section_Content",
  "Walkthrough",
  "Walkthrough_Enemy",
  "Walkthrough_Boss",
  "Walkthrough_Reward",
  "Walkthrough_Section",
  "Walkthrough_Content",
] as const;

const tablesByLowerName = new Map(tableNames.map((name) => [name.toLowerCase(), name]));

/** Real table name, matched without regard to capitalization. */
export function resolveTable(name: string): (typeof tableNames)[number] | undefined {
  return tablesByLowerName.get(name.toLowerCase());
}

export function knownTable(name: string): name is (typeof tableNames)[number] {
  return resolveTable(name) !== undefined;
}

export async function countTable(db: Database, name: string): Promise<number> {
  const result = await db.execute<{ n: number }>(
    sql`select count(*)::int as n from ${sql.identifier(name)}`,
  );
  return result.rows[0]?.n ?? 0;
}
