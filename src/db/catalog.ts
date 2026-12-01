import {
  clip,
  dataRows,
  fetchCategory,
  fetchWiki,
  headingSection,
  isFinalMixOnly,
  linkName,
  linkNames,
  mapPool,
  originalNumber,
  parseTables,
  plain,
  type WikiTable,
} from "./wikiText.ts";

const EN = 1;
const JA = 2;

const PARTY = new Set([
  "sora",
  "donald duck",
  "goofy",
  "tarzan",
  "aladdin",
  "ariel",
  "jack skellington",
  "peter pan",
  "beast",
]);

const WORLD_ALIASES: Record<string, string> = {
  awakening: "Dive to the Heart",
  "hundred acre wood": "100 Acre Wood",
};

const SHAPES: { label: string; code: number; short: string }[] = [
  { label: "rounded corner", code: 5, short: "corner" },
  { label: "cylinder", code: 3, short: "cylinder" },
  { label: "pyramid", code: 2, short: "pyramid" },
  { label: "wedge", code: 1, short: "wedge" },
  { label: "cube", code: 0, short: "cube" },
  { label: "cone", code: 6, short: "cone" },
  { label: "dome", code: 7, short: "dome" },
  { label: "pie", code: 4, short: "pie" },
];

type ItemDraft = {
  name: string;
  description: string;
  buy: number | null;
  sell: number;
  consumable: number;
  keyItem: number;
  ingredient: number;
  permanent: number;
};

type EnemyDraft = {
  name: string;
  page: string;
  type: number | null;
  boss: number;
  description: string;
  japanese: string;
  worlds: string[];
  hp: number | null;
  str: number | null;
  def: number | null;
  mp: number | null;
  exp: number | null;
  weaponDef: string;
  fireDef: string;
  blizzardDef: string;
  thunderDef: string;
  percentageDef: string;
  stopDef: string;
  koDef: string;
  otherDef: string;
  drops: { item: string; chance: string }[];
};

type CharacterDraft = {
  name: string;
  japanese: string;
  origin: string;
  species: string;
  gender: string;
  englishActor: string;
  japaneseActor: string;
  homeworld: string;
  ally: number;
  weaponCode: number | null;
  weaponName: string;
};

type WalkDraft = {
  world: string;
  visit: number;
  enemies: string[];
  bosses: string[];
  rewards: string[];
  sections: { name: string; content: string }[];
};

export type Catalog = {
  items: Record<string, unknown>[];
  itemLocalization: Record<string, unknown>[];
  accessories: Record<string, unknown>[];
  accessoryLocalization: Record<string, unknown>[];
  weapons: Record<string, unknown>[];
  weaponLocalization: Record<string, unknown>[];
  voiceActors: Record<string, unknown>[];
  worlds: Record<string, unknown>[];
  worldLocalization: Record<string, unknown>[];
  areas: Record<string, unknown>[];
  areaNames: Record<string, unknown>[];
  characters: Record<string, unknown>[];
  characterNames: Record<string, unknown>[];
  characterVoiceActors: Record<string, unknown>[];
  characterMetadata: Record<string, unknown>[];
  abilities: Record<string, unknown>[];
  abilityLocalization: Record<string, unknown>[];
  abilityUsers: Record<string, unknown>[];
  enemies: Record<string, unknown>[];
  enemyLocalization: Record<string, unknown>[];
  statsProfiles: Record<string, unknown>[];
  characterLinks: { charId: number; statProfileId: number }[];
  characterStatsWorld: Record<string, unknown>[];
  characterStatsReward: Record<string, unknown>[];
  statsAttacks: Record<string, unknown>[];
  attackLocalization: Record<string, unknown>[];
  worldCharacters: Record<string, unknown>[];
  worldEnemies: Record<string, unknown>[];
  itemLocations: Record<string, unknown>[];
  trinityMarks: Record<string, unknown>[];
  synthesisLists: Record<string, unknown>[];
  synthesisRecipes: Record<string, unknown>[];
  synthesisLineItems: Record<string, unknown>[];
  gummiBlocks: Record<string, unknown>[];
  gummiBlockLocalization: Record<string, unknown>[];
  gummiShips: Record<string, unknown>[];
  gummiShipLocalization: Record<string, unknown>[];
  journalCategories: Record<string, unknown>[];
  journalEntries: Record<string, unknown>[];
  walkthroughs: Record<string, unknown>[];
  walkthroughEnemies: Record<string, unknown>[];
  walkthroughBosses: Record<string, unknown>[];
  walkthroughRewards: Record<string, unknown>[];
  walkthroughSections: Record<string, unknown>[];
  walkthroughContent: Record<string, unknown>[];
};

const bytes = (text: string) => Buffer.from(text);

function keyOf(name: string): string {
  return name.toLowerCase();
}

function linkables(value: string): string[] {
  const names: string[] = [];
  for (const match of value.matchAll(/\{\{linkable\|([^|}]+)/gi)) {
    const name = plain(match[1] ?? "").replace(/\s*\(FM\)\s*$/i, "");
    if (name && !names.some((existing) => keyOf(existing) === keyOf(name))) names.push(name);
  }
  return names;
}

function canonicalCharacter(name: string): string {
  const key = keyOf(name);
  if (key === "donald") return "Donald Duck";
  if (key === "mickey") return "Mickey Mouse";
  if (key === "minnie") return "Minnie Mouse";
  if (key === "daisy") return "Daisy Duck";
  return name.trim();
}

function shopPrice(text: string): number | null {
  const match = text.match(/sold (?:in|at) the [^.\n]{0,80}?for\s+([\d,]+)/i);
  return match ? originalNumber(match[1] ?? "") : null;
}

function lowNumber(value: string): number | null {
  const match = value.replace(/,/g, "").match(/\d+/);
  return match ? Number(match[0]) : null;
}

function multiplier(value: string): string {
  const match = value.match(/(\d+(?:\.\d+)?)/);
  if (!match) return "1.00";
  const number = Math.min(99.99, Math.max(0, Number(match[1])));
  return number.toFixed(2);
}

function percent(value: string): string | null {
  const match = value.match(/(\d+(?:\.\d+)?)\s*%/);
  if (!match) return null;
  const number = Number(match[1]);
  if (number >= 100) return null;
  return (number / 100).toFixed(2);
}

function resist(description: string, element: string): string {
  const match = description.match(new RegExp(`${element}[^.]{0,40}?(\\d+(?:\\.\\d+)?)\\s*%`, "i"));
  return match ? Number(match[1]).toFixed(2) : "0.00";
}

function statNumber(value: string): number {
  return originalNumber(value) ?? 0;
}

function field(text: string, name: string): string {
  const match = text.match(new RegExp(`\\|\\s*${name.replace(/ /g, "\\s+")}\\s*=\\s*([^\\n]*)`, "i"));
  return match?.[1]?.trim() ?? "";
}

function firstInfobox(wikitext: string): string {
  const start = wikitext.search(/\{\{infobox/i);
  if (start < 0) return "";
  let depth = 0;
  for (let index = start; index < wikitext.length; index += 1) {
    if (wikitext.startsWith("{{", index)) {
      depth += 1;
      index += 1;
      continue;
    }
    if (wikitext.startsWith("}}", index)) {
      depth -= 1;
      if (depth === 0) return wikitext.slice(start, index + 2);
      index += 1;
    }
  }
  return "";
}

function boxFields(box: string): Map<string, string> {
  const fields = new Map<string, string>();
  for (const match of box.matchAll(/^\|\s*([^=\n]+?)\s*=\s*(.*)$/gm)) {
    fields.set((match[1] ?? "").trim().toLowerCase(), match[2] ?? "");
  }
  return fields;
}

function kh1Reward(value: string): string {
  const kept = value
    .split(/<br\s*\/?>/i)
    .filter((part) => !isFinalMixOnly(part));
  return plain(kept.join(". ")).replace(/\(KH1\)/gi, "").replace(/\s+/g, " ").trim();
}

function listNames(value: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  const push = (end: number) => {
    const part = value.slice(start, end).trim();
    if (part) parts.push(part);
  };
  for (let index = 0; index < value.length; index += 1) {
    if (value.startsWith("[[", index) || value.startsWith("{{", index)) {
      depth += 1;
      index += 1;
      continue;
    }
    if ((value.startsWith("]]", index) || value.startsWith("}}", index)) && depth > 0) {
      depth -= 1;
      index += 1;
      continue;
    }
    if (depth > 0) continue;
    if (value[index] === ",") {
      push(index);
      start = index + 1;
      continue;
    }
    if (value.startsWith("<br", index)) {
      push(index);
      const close = value.indexOf(">", index);
      start = close < 0 ? value.length : close + 1;
      index = start - 1;
    }
  }
  push(value.length);

  const names: string[] = [];
  for (const part of parts) {
    if (isFinalMixOnly(part)) continue;
    for (const name of linkNames(part)) {
      const clean = name.replace(/[\[\]]/g, "").trim();
      if (!clean || clean === "—" || isFinalMixOnly(clean)) continue;
      if (!names.some((existing) => keyOf(existing) === keyOf(clean))) names.push(clean);
    }
  }
  return names;
}

function shapesIn(value: string): { code: number; short: string }[] {
  const text = plain(value).toLowerCase();
  const found: { code: number; short: string }[] = [];
  let rest = text;
  for (const shape of SHAPES) {
    if (rest.includes(shape.label)) {
      found.push({ code: shape.code, short: shape.short });
      rest = rest.replace(shape.label, "");
    }
  }
  return found;
}

function sizeOf(value: string): { x: number; y: number; z: number } | null {
  const match = value.match(/(\d+)\s*[×x]\s*(\d+)\s*[×x]\s*(\d+)/i) ?? value.match(/(\d+)\s+by\s+(\d+)\s+by\s+(\d+)/i);
  if (!match) return null;
  return { x: Number(match[1]), y: Number(match[2]), z: Number(match[3]) };
}

function h2Names(wikitext: string): string[] {
  return [...wikitext.matchAll(/^==([^=].*?)==\s*$/gm)]
    .map((match) => plain(match[1] ?? ""))
    .filter((name) => name.length > 0);
}

function h4Blocks(wikitext: string): { name: string; body: string }[] {
  const blocks: { name: string; body: string }[] = [];
  let name = "";
  let body: string[] = [];
  const flush = () => {
    if (name) blocks.push({ name, body: body.join("\n") });
    body = [];
  };
  for (const line of wikitext.split(/\r?\n/)) {
    const heading = line.match(/^====([^=].*?)====\s*$/);
    if (heading) {
      flush();
      name = plain(heading[1] ?? "");
      continue;
    }
    if (name) body.push(line);
  }
  flush();
  return blocks;
}

function actorName(value: string): string {
  const first = value
    .split(/<br\s*\/?>/i)
    .map((part) => part.trim())
    .find((part) => part && !/young/i.test(part));
  return clip(plain(first ?? ""), 30);
}

function leadSentence(wikitext: string): string {
  const line = wikitext.split(/\r?\n/).find((entry) => entry.startsWith("'''"));
  return clip(plain(line ?? ""), 50);
}

export async function loadCatalog(): Promise<Catalog> {
  const cache = new Map<string, Promise<string>>();
  const page = (title: string) => {
    const key = title.toLowerCase();
    let pending = cache.get(key);
    if (!pending) {
      pending = fetchWiki(title);
      cache.set(key, pending);
    }
    return pending;
  };

  const [
    itemsText,
    accessoriesText,
    weaponsText,
    abilitiesText,
    synthesisText,
    gummiText,
    shipsText,
    trinityText,
    locationsText,
    journalText,
    heartlessText,
  ] = await Promise.all([
    page("Kingdom Hearts items"),
    page("Kingdom Hearts accessories"),
    page("Kingdom Hearts weapons"),
    page("Kingdom Hearts abilities"),
    page("Synthesis (Kingdom Hearts)"),
    page("Kingdom Hearts gummi blocks"),
    page("Kingdom Hearts gummi ships"),
    page("Trinity Mark"),
    page("Kingdom Hearts item locations"),
    page("Kingdom Hearts journal transcript"),
    page("Heartless"),
  ]);

  const items = parseItems(itemsText, synthesisText);
  const accessories = parseAccessories(accessoriesText);
  const weapons = parseWeapons(weaponsText);
  for (const name of originalRecipeNames(synthesisText)) {
    const clipped = clip(name, 20);
    if (!clipped || items.has(keyOf(clipped)) || accessories.has(keyOf(clipped)) || weapons.has(keyOf(clipped))) continue;
    items.set(keyOf(clipped), {
      name: clipped,
      description: "Synthesized in Kingdom Hearts.",
      buy: null,
      sell: 0,
      consumable: /\bUp$/i.test(clipped) ? 1 : 0,
      keyItem: 0,
      ingredient: 0,
      permanent: /\bUp$/i.test(clipped) ? 1 : 0,
    });
  }
  const abilityDrafts = parseAbilities(abilitiesText);
  const journal = parseJournal(journalText);
  const enemyDrafts = parseHeartless(heartlessText);
  const worlds = new Map<string, string>();
  for (const name of h2Names(locationsText)) worlds.set(keyOf(name), name);
  const walkDrafts = await loadWalkthroughs(page, worlds);
  for (const walk of walkDrafts) {
    for (const name of [...walk.enemies, ...walk.bosses]) rememberEnemy(enemyDrafts, name, walk.bosses);
  }
  for (const enemy of enemyDrafts.values()) {
    if (walkDrafts.some((walk) => walk.bosses.some((boss) => keyOf(boss) === keyOf(enemy.name)))) {
      enemy.boss = 1;
    }
  }

  const characters = new Map<string, CharacterDraft>();
  for (const name of journal.characters) rememberCharacter(characters, name);
  for (const ability of abilityDrafts) {
    for (const user of ability.users) rememberCharacter(characters, user);
  }
  assignWeapons(characters, weapons);

  await mapPool([...enemyDrafts.values()], 4, async (enemy) => {
    const text = await page(enemy.page);
    if (text) applyEnemyPage(enemy, text);
  });
  await mapPool([...characters.values()], 4, async (character) => {
    const text = await page(character.name);
    if (text) applyCharacterPage(character, text);
  });
  const worldOrigins = new Map<string, string>();
  await mapPool([...worlds.values()], 4, async (name) => {
    const text = await page(name);
    worldOrigins.set(keyOf(name), text ? leadSentence(text) || "Kingdom Hearts" : "Kingdom Hearts");
  });
  const lineItems = await loadLineItems(page, items, synthesisText);

  return assemble({
    items,
    accessories,
    weapons,
    abilityDrafts,
    journal,
    enemyDrafts,
    characters,
    worlds,
    worldOrigins,
    locationsText,
    trinityText,
    gummiText,
    shipsText,
    walkDrafts,
    lineItems,
    abilitiesText,
    synthesisText,
  });
}

function parseItems(itemsText: string, synthesisText: string): Map<string, ItemDraft> {
  const items = new Map<string, ItemDraft>();
  const add = (draft: ItemDraft) => {
    const name = clip(draft.name, 20);
    if (!name || isFinalMixOnly(draft.name)) return;
    const existing = items.get(keyOf(name));
    if (!existing) {
      items.set(keyOf(name), { ...draft, name, description: clip(draft.description, 255) || "Item from Kingdom Hearts." });
      return;
    }
    existing.keyItem = existing.keyItem || draft.keyItem;
    existing.ingredient = existing.ingredient || draft.ingredient;
    existing.permanent = existing.permanent || draft.permanent;
    existing.consumable = existing.consumable || draft.consumable;
    if (existing.buy === null) existing.buy = draft.buy;
    if (existing.description.startsWith("Item from Kingdom Hearts") && draft.description) {
      existing.description = clip(draft.description, 255);
    }
  };

  for (const row of dataRows(parseTables(headingSection(itemsText, "Usable items"))[0] ?? { raw: [], rows: [] })) {
    const name = linkName(row[0] ?? "");
    const description = plain(row[1] ?? "");
    const availability = row[2] ?? "";
    if (!name || isFinalMixOnly(availability)) continue;
    add({
      name,
      description,
      buy: shopPrice(availability),
      sell: 0,
      consumable: 1,
      keyItem: 0,
      ingredient: 0,
      permanent: /\bUp$/i.test(name) || /permanent/i.test(description) ? 1 : 0,
    });
  }

  for (const table of parseTables(headingSection(itemsText, "Key items"))) {
    for (const row of dataRows(table)) {
      const description = plain(row[1] ?? row[0] ?? "");
      const names = linkables(row[0] ?? "");
      if (names.length === 0) names.push(...linkables(row[1] ?? ""));
      if (names.length === 0 && plain(row[0] ?? "").length > 0 && plain(row[0] ?? "").length <= 30) names.push(plain(row[0] ?? ""));
      for (const name of names) {
        if (isFinalMixOnly(name)) continue;
        add({
          name,
          description,
          buy: shopPrice(description),
          sell: 0,
          consumable: 0,
          keyItem: 1,
          ingredient: 0,
          permanent: 0,
        });
      }
    }
  }

  for (const row of dataRows(parseTables(headingSection(synthesisText, "Synthesis materials"))[0] ?? emptyTable())) {
    const name = linkName(row[0] ?? "");
    if (!name || isFinalMixOnly(row[0] ?? "")) continue;
    add({
      name,
      description: plain(row[1] ?? ""),
      buy: null,
      sell: 0,
      consumable: 0,
      keyItem: 0,
      ingredient: 1,
      permanent: 0,
    });
  }
  return items;
}

function parseAccessories(wikitext: string): Map<string, ItemDraft> {
  const stats = new Map<string, { name: string; description: string; hp: number; mp: number; ap: number; str: number; def: number }>();
  for (const row of dataRows(parseTables(headingSection(wikitext, "Statistics"))[0] ?? emptyTable())) {
    const name = clip(linkName(row[0] ?? ""), 20);
    if (!name) continue;
    stats.set(keyOf(name), {
      name,
      hp: statNumber(row[1] ?? ""),
      mp: statNumber(row[2] ?? ""),
      ap: statNumber(row[3] ?? ""),
      str: statNumber(row[4] ?? ""),
      def: statNumber(row[5] ?? ""),
      description: plain(row[6] ?? ""),
    });
  }
  const result = new Map<string, ItemDraft & { hp: number; mp: number; ap: number; str: number; def: number }>();
  for (const row of dataRows(parseTables(headingSection(wikitext, "Availability"))[0] ?? emptyTable())) {
    const name = clip(linkName(row[0] ?? ""), 20);
    const availability = row[1] ?? "";
    const stat = stats.get(keyOf(name));
    if (!name || !stat || isFinalMixOnly(availability)) continue;
    result.set(keyOf(name), {
      ...stat,
      description: stat.description,
      buy: shopPrice(availability) ?? 0,
      sell: 0,
      consumable: 0,
      keyItem: 0,
      ingredient: 0,
      permanent: 0,
    });
  }
  return result;
}

type WeaponDraft = {
  name: string;
  description: string;
  availability: string;
  str: number;
  mp: number;
  critRate: string | null;
  critBonus: number | null;
  length: number | null;
  size: number | null;
  type: number;
  buy: number | null;
  sell: number | null;
};

function parseWeapons(wikitext: string): Map<string, WeaponDraft> {
  const weapons = new Map<string, WeaponDraft>();
  const add = (draft: WeaponDraft) => {
    const name = clip(draft.name, 20);
    if (!name || weapons.has(keyOf(name)) || isFinalMixOnly(draft.description)) return;
    weapons.set(keyOf(name), { ...draft, name, description: clip(draft.description, 255) || "Weapon from Kingdom Hearts." });
  };

  const sora = parseTables(headingSection(wikitext, "Sora's weapons"))[0];
  const soraRows = (sora?.raw ?? []).filter((row) => row.some((cell) => !cell.header));
  for (let index = 0; index < soraRows.length; index += 1) {
    const row = soraRows[index] ?? [];
    if (row.length < 5) continue;
    const name = linkName(row[0]?.text ?? "");
    const description = plain(soraRows[index + 1]?.length === 1 ? soraRows[index + 1]?.[0]?.text ?? "" : "");
    const availability = row[5]?.text ?? "";
    if (isFinalMixOnly(availability)) continue;
    const crit = percent(row[3]?.text ?? "");
    add({
      name,
      description,
      availability: plain(availability),
      str: statNumber(row[1]?.text ?? ""),
      mp: statNumber(row[2]?.text ?? ""),
      critRate: crit,
      critBonus: originalNumber(row[4]?.text ?? ""),
      length: /long reach/i.test(description) ? 2 : /short/i.test(description) ? 0 : null,
      size: null,
      type: soraType(name),
      buy: shopPrice(availability),
      sell: null,
    });
  }

  addWeaponTable(weapons, headingSection(wikitext, "Donald's weapons"), 2, wikitext);
  addWeaponTable(weapons, headingSection(wikitext, "Goofy's weapons"), 1, wikitext);
  for (const row of dataRows(parseTables(headingSection(wikitext, "Other characters"))[0] ?? emptyTable())) {
    const name = linkName(row[1] ?? "");
    const description = plain(row[3] ?? "");
    if (isFinalMixOnly(description)) continue;
    add({
      name,
      description,
      availability: plain(row[3] ?? ""),
      str: statNumber(row[2] ?? ""),
      mp: 0,
      critRate: null,
      critBonus: null,
      length: /long reach/i.test(description) ? 2 : null,
      size: /small/i.test(description) ? 0 : /large/i.test(description) ? 2 : null,
      type: 0,
      buy: null,
      sell: null,
    });
  }
  return weapons;
}

function soraType(name: string): number {
  const key = keyOf(name);
  if (key === "dream rod") return 2;
  if (key === "dream shield") return 1;
  if (key === "dream sword" || key === "wooden sword") return 0;
  return 3;
}

function addWeaponTable(weapons: Map<string, WeaponDraft>, text: string, type: number, pageText: string) {
  for (const row of dataRows(parseTables(text)[0] ?? emptyTable())) {
    const name = linkName(row[1] ?? "");
    const description = plain(row[4] ?? "");
    const availability = row[6] ?? "";
    if (!name || isFinalMixOnly(availability) || isFinalMixOnly(description)) continue;
    if (weapons.has(keyOf(clip(name, 20)))) continue;
    let critBonus: number | null = null;
    if (keyOf(name) === "meteor strike") critBonus = bonusFrom(pageText, "Meteor Strike");
    if (keyOf(name) === "violetta") critBonus = bonusFrom(pageText, "Violetta");
    weapons.set(keyOf(clip(name, 20)), {
      name: clip(name, 20),
      description: clip(description, 255) || "Weapon from Kingdom Hearts.",
      availability: plain(availability),
      str: statNumber(row[2] ?? ""),
      mp: statNumber(row[3] ?? ""),
      critRate: null,
      critBonus,
      length: null,
      size: type === 1 ? (/small/i.test(description) ? 0 : /large/i.test(description) ? 2 : null) : null,
      type,
      buy: originalNumber(row[5] ?? ""),
      sell: null,
    });
  }
}

function bonusFrom(text: string, name: string): number | null {
  const match = text.match(new RegExp(`${name}[^\\n]{0,80}?\\+(\\d+)`, "i"));
  return match ? Number(match[1]) : null;
}

type AbilityDraft = { name: string; ap: number; shared: number; description: string; users: string[] };

function parseAbilities(wikitext: string): AbilityDraft[] {
  const abilities: AbilityDraft[] = [];
  const seen = new Set<string>();
  const add = (name: string, ap: number, shared: number, description: string, users: string[]) => {
    const clean = plain(name).replace(/\s*\(FM\)\s*$/i, "");
    if (!clean || isFinalMixOnly(name) || seen.has(keyOf(clean))) return;
    seen.add(keyOf(clean));
    abilities.push({
      name: clean,
      ap,
      shared,
      description: plain(description) || clean,
      users: users.map(canonicalCharacter),
    });
  };

  for (const row of dataRows(parseTables(headingSection(wikitext, "Common"))[0] ?? emptyTable())) {
    add(linkName(row[0] ?? ""), originalNumber(row[1] ?? "") ?? 0, 0, row[2] ?? "", listNames(row[3] ?? ""));
  }
  for (const row of dataRows(parseTables(headingSection(wikitext, "Shared"))[0] ?? emptyTable())) {
    add(linkName(row[0] ?? ""), 0, 1, row[1] ?? "", ["Sora"]);
  }
  for (const block of h4Blocks(headingSection(wikitext, "Unique"))) {
    for (const row of dataRows(parseTables(block.body)[0] ?? emptyTable())) {
      add(linkName(row[0] ?? ""), originalNumber(row[1] ?? "") ?? 0, 0, row[2] ?? "", [block.name]);
    }
  }
  return abilities;
}

function parseJournal(wikitext: string): {
  categories: { name: string; entries: { title: string; content: string }[] }[];
  characters: string[];
} {
  const categories: { name: string; entries: { title: string; content: string }[] }[] = [];
  const characters: string[] = [];
  let category = "";
  let title = "";
  let body: string[] = [];
  const flush = () => {
    const content = plain(body.join("\n"));
    body = [];
    if (!category || !title || !content) return;
    let group = categories.find((entry) => entry.name === category);
    if (!group) {
      group = { name: category, entries: [] };
      categories.push(group);
    }
    let label = clip(title, 30);
    if (group.entries.some((entry) => entry.title === label)) label = clip(`${title} 2`, 30);
    if (!group.entries.some((entry) => entry.title === label)) group.entries.push({ title: label, content });
  };
  for (const line of wikitext.split(/\r?\n/)) {
    const h2 = line.match(/^==([^=].*?)==\s*$/);
    const h3 = line.match(/^===([^=].*?)===\s*$/);
    if (h2) {
      flush();
      title = "";
      category = plain(h2[1] ?? "");
      continue;
    }
    if (h3) {
      flush();
      title = plain(h3[1] ?? "");
      if (/^characters/i.test(category) && title) characters.push(canonicalCharacter(title));
      continue;
    }
    if (title) body.push(line);
  }
  flush();
  return { categories, characters };
}

function parseHeartless(wikitext: string): Map<string, EnemyDraft> {
  const enemies = new Map<string, EnemyDraft>();
  const list = headingSection(wikitext, "List of Heartless");
  let kind = "emblem";
  let buffer = "";
  const flush = () => {
    if (!buffer || !/\{\{KH\}\}/.test(buffer)) {
      buffer = "";
      return;
    }
    const link = buffer.match(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/);
    const page = plain(link?.[1] ?? "");
    const name = clip(plain(link?.[2] ?? link?.[1] ?? ""), 30);
    buffer = "";
    if (!name || enemies.has(keyOf(name))) return;
    const type = kind === "pureblood" ? 2 : /ansem/i.test(name) ? 0 : 1;
    enemies.set(keyOf(name), blankEnemy(name, page || name, type, kind === "special" ? 1 : 0));
  };
  for (const line of list.split(/\r?\n/)) {
    if (/^===Special/i.test(line)) {
      flush();
      kind = "special";
      continue;
    }
    if (/^===Pureblood/i.test(line)) {
      flush();
      kind = "pureblood";
      continue;
    }
    if (/^===Emblem/i.test(line)) {
      flush();
      kind = "emblem";
      continue;
    }
    if (/^===Gummi/i.test(line)) {
      flush();
      kind = "gummi";
      continue;
    }
    if (/^==[^=]/.test(line)) break;
    if (/\.(?:png|jpe?g|gif|webp)\b/i.test(line)) {
      flush();
      buffer = line;
    } else if (buffer) buffer += ` ${line}`;
  }
  flush();
  return enemies;
}

function blankEnemy(name: string, page: string, type: number | null, boss: number): EnemyDraft {
  return {
    name,
    page,
    type,
    boss,
    description: "Appears in Kingdom Hearts.",
    japanese: "",
    worlds: [],
    hp: null,
    str: null,
    def: null,
    mp: null,
    exp: null,
    weaponDef: "1.00",
    fireDef: "1.00",
    blizzardDef: "1.00",
    thunderDef: "1.00",
    percentageDef: "1.00",
    stopDef: "1.00",
    koDef: "1.00",
    otherDef: "1.00",
    drops: [],
  };
}

function rememberEnemy(enemies: Map<string, EnemyDraft>, name: string, bosses: string[]) {
  const clean = clip(name, 30);
  if (!clean) return;
  const existing = enemies.get(keyOf(clean));
  if (existing) {
    if (bosses.some((boss) => keyOf(boss) === keyOf(clean))) existing.boss = 1;
    return;
  }
  const boss = bosses.some((entry) => keyOf(entry) === keyOf(clean)) ? 1 : 0;
  enemies.set(keyOf(clean), blankEnemy(clean, clean, boss ? 0 : 1, boss));
}

function applyEnemyPage(enemy: EnemyDraft, wikitext: string) {
  const japanese = field(wikitext, "katakana");
  if (japanese) enemy.japanese = clip(plain(japanese), 30);
  const journal = field(wikitext, "journalKH") || field(wikitext, "journal");
  if (journal) enemy.description = plain(journal) || enemy.description;
  const hp = field(wikitext, "KHHP1") || field(wikitext, "KH1HP1");
  if (!hp) return;
  enemy.hp = lowNumber(hp);
  enemy.str = lowNumber(field(wikitext, "KHATK1") || field(wikitext, "KH1ATK1"));
  enemy.def = lowNumber(field(wikitext, "KHDEF1") || field(wikitext, "KH1DEF1"));
  enemy.mp = lowNumber(field(wikitext, "KHMP1") || field(wikitext, "KH1MP1"));
  enemy.exp = lowNumber(field(wikitext, "KHEXP1") || field(wikitext, "KH1EXP1"));
  enemy.weaponDef = multiplier(field(wikitext, "KHweapon"));
  enemy.fireDef = multiplier(field(wikitext, "KHfire"));
  enemy.blizzardDef = multiplier(field(wikitext, "KHbliz"));
  enemy.thunderDef = multiplier(field(wikitext, "KHthun"));
  enemy.percentageDef = multiplier(field(wikitext, "KHgrav"));
  enemy.stopDef = multiplier(field(wikitext, "KHstop"));
  enemy.koDef = multiplier(field(wikitext, "KHko"));
  enemy.otherDef = multiplier(field(wikitext, "KHother"));
  const worlds = field(wikitext, "KHworld");
  enemy.worlds = worlds.split(",").map((name) => plain(name)).filter(Boolean);
  const reward = field(wikitext, "KHreward");
  for (const match of reward.matchAll(/([^,<]+?)\s*\((\d+(?:\.\d+)?)%\)/g)) {
    const item = plain(match[1] ?? "").replace(/^\(\d+\)\s*/, "");
    const chance = Math.min(100, Number(match[2]));
    if (item && chance > 0) enemy.drops.push({ item, chance: chance.toFixed(2) });
  }
}

function rememberCharacter(characters: Map<string, CharacterDraft>, name: string) {
  const clean = clip(canonicalCharacter(name), 30);
  if (!clean || characters.has(keyOf(clean))) return;
  characters.set(keyOf(clean), {
    name: clean,
    japanese: "",
    origin: "",
    species: "",
    gender: "",
    englishActor: "",
    japaneseActor: "",
    homeworld: "",
    ally: 0,
    weaponCode: null,
    weaponName: "",
  });
}

function applyCharacterPage(character: CharacterDraft, wikitext: string) {
  const box = firstInfobox(wikitext);
  if (!box) return;
  character.japanese = clip(plain(field(box, "japanese")), 30);
  character.species = clip(plain(field(box, "species")), 30);
  character.gender = clip(plain(field(box, "gender")), 20);
  character.homeworld = linkName(field(box, "homeworld"));
  character.origin = clip(character.homeworld, 50);
  character.englishActor = actorName(field(box, "va english"));
  character.japaneseActor = actorName(field(box, "va japanese"));
}

function assignWeapons(characters: Map<string, CharacterDraft>, weapons: Map<string, WeaponDraft>) {
  const equip = (name: string, weaponName: string) => {
    const character = characters.get(keyOf(name));
    const weapon = weapons.get(keyOf(weaponName));
    if (!character || !weapon) return;
    character.weaponName = weapon.name;
    character.weaponCode = weapon.type === 3 ? 0 : weapon.type === 2 ? 2 : weapon.type === 1 ? 3 : 1;
    character.ally = 1;
  };
  equip("Sora", "Kingdom Key");
  const donald = [...weapons.values()].find((weapon) => weapon.type === 2 && /default weapon/i.test(weapon.availability));
  const goofy = [...weapons.values()].find((weapon) => weapon.type === 1 && /default weapon/i.test(weapon.availability));
  if (donald) equip("Donald Duck", donald.name);
  if (goofy) equip("Goofy", goofy.name);
  for (const weapon of weapons.values()) {
    if (weapon.type !== 0) continue;
    const owner = weapon.description.match(/^(.{1,40}?)'s weapon/i)?.[1];
    if (owner) equip(owner, weapon.name);
  }
  for (const character of characters.values()) {
    if (PARTY.has(keyOf(character.name))) character.ally = 1;
  }
}

async function loadWalkthroughs(page: (title: string) => Promise<string>, worlds: Map<string, string>): Promise<WalkDraft[]> {
  const titles = (await fetchCategory("Category:Walkthroughs for Kingdom Hearts")).filter((title) =>
    /walkthrough/i.test(title),
  );
  const walks: WalkDraft[] = [];
  await mapPool(titles, 4, async (title) => {
    const text = await page(title);
    if (!text) return;
    const parsed = parseWalkthrough(title, text);
    for (const walk of parsed) {
      if (!worlds.has(keyOf(walk.world))) worlds.set(keyOf(walk.world), walk.world);
      walks.push(walk);
    }
  });
  return walks;
}

function parseWalkthrough(title: string, wikitext: string): WalkDraft[] {
  const words: Record<string, number> = { first: 1, second: 2, third: 3, fourth: 4 };
  const visitWord = title.match(/\b(first|second|third|fourth)\b/i);
  const world = title
    .replace(/\s+(first|second|third|fourth)\s+visit\s+walkthrough.*$/i, "")
    .replace(/\s+walkthrough.*$/i, "")
    .trim();
  const titleVisit = visitWord ? words[visitWord[1]!.toLowerCase()] ?? null : null;
  const fields = boxFields(firstInfobox(wikitext));
  const indexes = new Set<number>();
  for (const key of fields.keys()) {
    const numbered = key.match(/^(?:bosses|enemies|reward|items)(?:\s+(\d+))?$/);
    if (numbered) indexes.add(numbered[1] ? Number(numbered[1]) : 1);
    if (/^(?:bosses|enemies|reward|items) hb$/.test(key)) indexes.add(2);
  }
  const chosen = titleVisit && (indexes.size === 0 || indexes.has(titleVisit))
    ? [titleVisit]
    : [...indexes].sort((a, b) => a - b);
  if (chosen.length === 0) chosen.push(1);
  const sections = walkSections(wikitext);
  const value = (label: string, visit: number) => {
    if (visit === 2 && fields.has(`${label} hb`)) return fields.get(`${label} hb`) ?? "";
    if (fields.has(`${label} ${visit}`)) return fields.get(`${label} ${visit}`) ?? "";
    if (visit === 1 && fields.has(label)) return fields.get(label) ?? "";
    return "";
  };
  return chosen.map((visit, index) => ({
    world,
    visit,
    enemies: listNames(value("enemies", visit)),
    bosses: listNames(value("bosses", visit)),
    rewards: [...listNames(value("reward", visit)), ...listNames(value("items", visit))],
    sections: index === 0 ? sections : [],
  }));
}

function walkSections(wikitext: string): { name: string; content: string }[] {
  const sections: { name: string; content: string }[] = [];
  let name = "";
  let body: string[] = [];
  const flush = () => {
    const content = plain(body.join("\n"));
    body = [];
    if (!name || !content) return;
    sections.push({ name: clip(name, 50), content });
  };
  for (const line of wikitext.split(/\r?\n/)) {
    const heading = line.match(/^===(?!=)(.*?)===\s*$/);
    if (heading) {
      flush();
      name = plain(heading[1] ?? "");
      continue;
    }
    if (name && !line.startsWith("==")) body.push(line);
  }
  flush();
  return sections;
}

async function loadLineItems(
  page: (title: string) => Promise<string>,
  items: Map<string, ItemDraft>,
  synthesisText: string,
): Promise<{ product: string; material: string; quantity: number }[]> {
  const stems = new Set<string>();
  for (const item of items.values()) {
    if (!item.ingredient) continue;
    const [stem] = item.name.split(" ");
    if (stem) stems.add(stem);
  }
  const aliases: Record<string, string[]> = {
    Blaze: ["Blazing"],
    Thunder: ["Lightning", "Thunder"],
    Shade: ["Dark"],
  };
  const titles = [...stems].flatMap((stem) => aliases[stem] ?? [stem]);
  const lines: { product: string; material: string; quantity: number }[] = [];
  await mapPool(titles, 4, async (title) => {
    const text = await page(title);
    if (!text) return;
    const chunk = synthesisChunk(text);
    for (const line of chunk.split(/\r?\n/)) {
      const match = line.match(/^\*\s*\[\[([^\]|]+)(?:\|([^\]]+))?\]\]\s*\((.+)\)\s*$/);
      if (!match) continue;
      const product = plain(match[2] || match[1] || "").replace(/\(Kingdom Hearts\)/gi, "").trim();
      if (!product || !originalRecipeNames(synthesisText).some((name) => keyOf(name) === keyOf(product))) continue;
      for (const part of (match[3] ?? "").split(",")) {
        const amount = part.match(/(\d+)\s+(.+)/);
        if (!amount) continue;
        const material = plain(amount[2] ?? "").replace(/\.$/, "");
        const quantity = Number(amount[1]);
        if (material && quantity > 0) lines.push({ product, material, quantity });
      }
    }
  });
  return lines;
}

function synthesisChunk(wikitext: string): string {
  const chunks = wikitext.split(/\n(?===)/);
  for (const chunk of chunks) {
    const title = plain(chunk.split(/\n/)[0] ?? "");
    if (/final mix|kingdom hearts ii|358|birth by sleep|dream drop/i.test(title)) continue;
    if (!/kingdom hearts/i.test(title)) continue;
    if (/used to synthesize/i.test(chunk)) return chunk;
  }
  return "";
}

function originalRecipeNames(synthesisText: string): string[] {
  const names: string[] = [];
  for (const row of dataRows(parseTables(headingSection(synthesisText, "Kingdom Hearts"))[0] ?? emptyTable())) {
    names.push(...linkNames(row[1] ?? ""));
  }
  return names;
}

function emptyTable(): WikiTable {
  return { raw: [], rows: [] };
}

function assemble(input: {
  items: Map<string, ItemDraft>;
  accessories: Map<string, ItemDraft & { hp?: number; mp?: number; ap?: number; str?: number; def?: number }>;
  weapons: Map<string, WeaponDraft>;
  abilityDrafts: AbilityDraft[];
  journal: ReturnType<typeof parseJournal>;
  enemyDrafts: Map<string, EnemyDraft>;
  characters: Map<string, CharacterDraft>;
  worlds: Map<string, string>;
  worldOrigins: Map<string, string>;
  locationsText: string;
  trinityText: string;
  gummiText: string;
  shipsText: string;
  walkDrafts: WalkDraft[];
  lineItems: { product: string; material: string; quantity: number }[];
  abilitiesText: string;
  synthesisText: string;
}): Catalog {
  const itemId = new Map<string, number>();
  const items = [...input.items.values()].map((item, index) => {
    itemId.set(keyOf(item.name), index + 1);
    return {
      itemId: index + 1,
      rarity: null,
      buyPrice: item.buy,
      sellPrice: item.sell,
      hpUp: null,
      defUp: null,
      mpUp: null,
      apUp: null,
      consumable: item.consumable,
      keyItem: item.keyItem,
      ingredient: item.ingredient,
      permanent: item.permanent,
    };
  });
  const itemLocalization = [...input.items.values()].map((item) => ({
    itemId: itemId.get(keyOf(item.name)),
    localeId: EN,
    name: item.name,
    description: item.description,
  }));

  const accessoryId = new Map<string, number>();
  const accessories = [...input.accessories.values()].map((item, index) => {
    accessoryId.set(keyOf(item.name), index + 1);
    const description = item.description;
    return {
      accessoryId: index + 1,
      buyPrice: item.buy ?? 0,
      sellPrice: item.sell,
      hp: item.hp ?? 0,
      mp: item.mp ?? 0,
      ap: item.ap ?? 0,
      str: item.str ?? 0,
      def: item.def ?? 0,
      exp: "0.00",
      fireResist: resist(description, "fire"),
      blizzardResist: resist(description, "ice|blizzard"),
      thunderResist: resist(description, "lightning|thunder"),
      darkResist: resist(description, "dark"),
    };
  });
  const accessoryLocalization = [...input.accessories.values()].map((item) => ({
    accessoryId: accessoryId.get(keyOf(item.name)),
    localeId: EN,
    name: item.name,
    description: clip(item.description, 255) || "Accessory from Kingdom Hearts.",
  }));

  const weaponId = new Map<string, number>();
  const weapons = [...input.weapons.values()].map((weapon, index) => {
    weaponId.set(keyOf(weapon.name), index + 1);
    return {
      weaponId: index + 1,
      token: null,
      str: weapon.str,
      mp: weapon.mp,
      critRate: weapon.critRate,
      critBonus: weapon.critBonus,
      recoil: null,
      length: weapon.length,
      size: weapon.size,
      type: weapon.type,
      buyPrice: weapon.buy,
      sellPrice: weapon.sell,
    };
  });
  const weaponLocalization = [...input.weapons.values()].map((weapon) => ({
    weaponId: weaponId.get(keyOf(weapon.name)),
    localeId: EN,
    name: weapon.name,
    description: weapon.description,
  }));

  const worldId = new Map<string, number>();
  const worldNames = [...input.worlds.values()];
  const worlds = worldNames.map((name, index) => {
    worldId.set(keyOf(name), index + 1);
    worldId.set(keyOf(WORLD_ALIASES[keyOf(name)] ?? name), index + 1);
    return { worldId: index + 1, artwork: bytes(name) };
  });
  for (const [alias, name] of Object.entries(WORLD_ALIASES)) {
    const id = worldId.get(keyOf(name));
    if (id) worldId.set(alias, id);
  }
  const worldLocalization = worldNames.map((name) => ({
    worldId: worldId.get(keyOf(name)),
    localeId: EN,
    name: clip(name, 20),
    logo: bytes(name),
    origin: clip(input.worldOrigins.get(keyOf(name)) || "Kingdom Hearts", 50),
  }));

  const resolveWorld = (name: string) => worldId.get(keyOf(WORLD_ALIASES[keyOf(name)] ?? name)) ?? worldId.get(keyOf(name));

  const areaId = new Map<string, number>();
  const areas: Record<string, unknown>[] = [];
  const areaNames: Record<string, unknown>[] = [];
  const areaKey = (world: string, area: string) => `${keyOf(world)}:${keyOf(clip(area, 20))}`;
  const ensureArea = (world: string, area: string) => {
    const id = resolveWorld(world);
    const name = clip(plain(area), 20);
    if (!id || !name) return undefined;
    const existing = areaId.get(areaKey(world, name));
    if (existing) return existing;
    const next = areas.length + 1;
    areaId.set(areaKey(world, name), next);
    areas.push({ worldId: id, areaId: next });
    areaNames.push({ areaId: next, localeId: EN, name });
    return next;
  };

  const enemyId = new Map<string, number>();
  const enemies = [...input.enemyDrafts.values()].map((enemy, index) => {
    enemyId.set(keyOf(enemy.name), index + 1);
    return { enemyId: index + 1, type: enemy.type, artwork: null, boss: enemy.boss };
  });
  const enemyLocalization = [...input.enemyDrafts.values()].flatMap((enemy) => {
    const id = enemyId.get(keyOf(enemy.name));
    const rows = [{ enemyId: id, localeId: EN, name: enemy.name, description: enemy.description }];
    if (enemy.japanese) rows.push({ enemyId: id, localeId: JA, name: enemy.japanese, description: enemy.description });
    return rows;
  });

  const voiceNames = new Map<string, number>();
  const voiceActors: Record<string, unknown>[] = [];
  const addActor = (name: string) => {
    const clean = clip(name, 30);
    if (!clean) return undefined;
    const existing = voiceNames.get(keyOf(clean));
    if (existing) return existing;
    const id = voiceActors.length + 1;
    voiceNames.set(keyOf(clean), id);
    voiceActors.push({ vaId: id, name: clean });
    return id;
  };

  for (const character of input.characters.values()) {
    if ([...input.walkDrafts.flatMap((walk) => walk.bosses)].some((boss) => keyOf(boss) === keyOf(character.name)) && character.ally !== 1) {
      character.ally = 2;
    }
  }

  const charId = new Map<string, number>();
  const characters = [...input.characters.values()].map((character, index) => {
    charId.set(keyOf(character.name), index + 1);
    return {
      charId: index + 1,
      statsProfile: null,
      techniquesProfile: null,
      ally: character.ally,
      weaponId: character.weaponName ? weaponId.get(keyOf(character.weaponName)) ?? null : null,
      weapon: character.weaponCode,
    };
  });
  const characterNames = [...input.characters.values()].flatMap((character) => {
    const id = charId.get(keyOf(character.name));
    const rows = [{ charId: id, localeId: EN, name: character.name }];
    if (character.japanese && keyOf(character.japanese) !== keyOf(character.name)) {
      rows.push({ charId: id, localeId: JA, name: character.japanese });
    }
    return rows;
  });
  const usedNames = new Set(characterNames.map((row) => keyOf(String(row.name))));
  const uniqueCharacterNames = characterNames.filter((row) => {
    const name = keyOf(String(row.name));
    if (row.localeId === EN) return true;
    if (usedNames.has(name) && characterNames.filter((other) => keyOf(String(other.name)) === name).length > 1) {
      return false;
    }
    return true;
  });
  const characterVoiceActors: Record<string, unknown>[] = [];
  const characterMetadata: Record<string, unknown>[] = [];
  for (const character of input.characters.values()) {
    const id = charId.get(keyOf(character.name));
    const english = addActor(character.englishActor);
    const japanese = addActor(character.japaneseActor);
    if (english) characterVoiceActors.push({ charId: id, vaId: english, localeId: EN });
    if (japanese) characterVoiceActors.push({ charId: id, vaId: japanese, localeId: JA });
    if (character.origin && character.species && character.gender) {
      characterMetadata.push({
        charId: id,
        localeId: EN,
        origin: character.origin,
        species: character.species,
        gender: character.gender,
      });
    }
  }

  const abilityId = new Map<string, number>();
  const abilities = input.abilityDrafts.map((ability, index) => {
    abilityId.set(keyOf(ability.name), index + 1);
    return { abilityId: index + 1, apCost: ability.ap, shared: ability.shared };
  });
  const abilityLocalization = input.abilityDrafts.map((ability) => ({
    abilityId: abilityId.get(keyOf(ability.name)),
    localeId: EN,
    inventoryDescription: ability.description,
  }));
  const abilityUsers: Record<string, unknown>[] = [];
  const abilityUserKeys = new Set<string>();
  for (const ability of input.abilityDrafts) {
    for (const user of ability.users) {
      const abilityKey = abilityId.get(keyOf(ability.name));
      const userKey = charId.get(keyOf(canonicalCharacter(user)));
      const pair = `${abilityKey}:${userKey}`;
      if (!abilityKey || !userKey || abilityUserKeys.has(pair)) continue;
      abilityUserKeys.add(pair);
      abilityUsers.push({ abilityId: abilityKey, charId: userKey });
    }
  }

  const statsProfiles: Record<string, unknown>[] = [];
  const characterStatsWorld: Record<string, unknown>[] = [];
  const characterStatsReward: Record<string, unknown>[] = [];
  const statsAttacks: Record<string, unknown>[] = [];
  const attackLocalization: Record<string, unknown>[] = [];
  const worldEnemies: Record<string, unknown>[] = [];
  const worldEnemyKeys = new Set<string>();
  const linkWorldEnemy = (world: string, enemy: string) => {
    const worldKey = resolveWorld(world);
    const enemyKey = enemyId.get(keyOf(enemy));
    const pair = `${worldKey}:${enemyKey}`;
    if (!worldKey || !enemyKey || worldEnemyKeys.has(pair)) return;
    worldEnemyKeys.add(pair);
    worldEnemies.push({ worldId: worldKey, enemyId: enemyKey });
  };

  let attackSerial = 1;
  for (const enemy of input.enemyDrafts.values()) {
    for (const name of enemy.worlds) linkWorldEnemy(name, enemy.name);
    if (enemy.hp === null) continue;
    const id = statsProfiles.length + 1;
    const enemyKey = enemyId.get(keyOf(enemy.name));
    const worldName = enemy.worlds.map((name) => WORLD_ALIASES[keyOf(name)] ?? name).find((name) => resolveWorld(name));
    if (!worldName) continue;
    statsProfiles.push({
      statProfileId: id,
      enemyId: enemyKey,
      charId: null,
      artwork: null,
      weaponDef: enemy.weaponDef,
      fireDef: enemy.fireDef,
      blizzardDef: enemy.blizzardDef,
      thunderDef: enemy.thunderDef,
      percentageDef: enemy.percentageDef,
      stopDef: enemy.stopDef,
      koDef: enemy.koDef,
      otherDef: enemy.otherDef,
    });
    const worldKey = resolveWorld(worldName);
    characterStatsWorld.push({
      statProfileId: id,
      worldId: worldKey,
      hp: enemy.hp,
      str: enemy.str ?? 0,
      def: enemy.def ?? 0,
      mpRec: enemy.mp ?? 0,
      exp: enemy.exp ?? 0,
    });
    const seenDrops = new Set<string>();
    for (const drop of enemy.drops) {
      const dropItem = itemId.get(keyOf(drop.item));
      if (!dropItem || seenDrops.has(keyOf(drop.item))) continue;
      seenDrops.add(keyOf(drop.item));
      characterStatsReward.push({
        statWorldId: id,
        itemId: dropItem,
        quantity: 1,
        dropChance: drop.chance,
      });
    }
    const attackId = attackSerial;
    attackSerial += 1;
    statsAttacks.push({ statProfileId: id, attackId });
    attackLocalization.push({
      attackId,
      localeId: EN,
      name: clip(`${enemy.name} attack`, 50),
      description: clip(enemy.description, 255),
    });
  }

  const worldCharacters: Record<string, unknown>[] = [];
  const worldCharacterKeys = new Set<string>();
  for (const character of input.characters.values()) {
    const id = charId.get(keyOf(character.name));
    const worldKey = resolveWorld(character.homeworld);
    const pair = `${worldKey}:${id}`;
    if (!id || !worldKey || worldCharacterKeys.has(pair)) continue;
    worldCharacterKeys.add(pair);
    worldCharacters.push({ worldId: worldKey, charId: id });
  }
  for (const block of h4Blocks(headingSection(input.abilitiesText, "Unique"))) {
    const id = charId.get(keyOf(canonicalCharacter(block.name)));
    const worldName = linkNames(block.body).find((name) => resolveWorld(name));
    const worldKey = worldName ? resolveWorld(worldName) : undefined;
    const pair = `${worldKey}:${id}`;
    if (!id || !worldKey || worldCharacterKeys.has(pair)) continue;
    worldCharacterKeys.add(pair);
    worldCharacters.push({ worldId: worldKey, charId: id });
  }

  const itemLocations: Record<string, unknown>[] = [];
  const locationKeys = new Set<string>();
  for (const world of h2Names(input.locationsText)) {
    for (const table of parseTables(headingSection(input.locationsText, world))) {
      if (!isItemTable(table)) continue;
      let currentArea = "";
      for (const row of dataRows(table)) {
        const area = plain(row[0] ?? "");
        if (area) currentArea = area;
        const areaKeyId = ensureArea(world, currentArea);
        const how = plain(row[2] ?? row[1] ?? "");
        if (!areaKeyId || isFinalMixOnly(how)) continue;
        for (const name of linkNames(row[1] ?? "")) {
          const id = itemId.get(keyOf(name));
          const pair = `${areaKeyId}:${id}`;
          if (!id || locationKeys.has(pair)) continue;
          locationKeys.add(pair);
          itemLocations.push({ areaId: areaKeyId, itemId: id, localeId: EN, howToObtain: how || `Found in ${currentArea}.` });
        }
      }
    }
  }

  const trinityMarks: Record<string, unknown>[] = [];
  const trinityKeys = new Set<string>();
  const colors: { heading: string; color: number }[] = [
    { heading: "Blue Trinities", color: 0 },
    { heading: "Red Trinities", color: 1 },
    { heading: "Green Trinities", color: 2 },
    { heading: "Yellow Trinities", color: 3 },
    { heading: "White Trinities", color: 4 },
  ];
  for (const color of colors) {
    for (const row of parseTables(headingSection(input.trinityText, color.heading)).flatMap((table) => dataRows(table))) {
      const world = linkName(row[0] ?? "");
      const area = plain(row[1] ?? "");
      const location = clip(plain(row[2] ?? ""), 150);
      let reward = clip(kh1Reward(row[3] ?? ""), 105);
      const areaKeyId = ensureArea(world, area);
      if (!areaKeyId || !reward || !location) continue;
      let pair = `${areaKeyId}:${reward}`;
      if (trinityKeys.has(pair)) {
        reward = clip(`${reward} (${location})`, 105);
        pair = `${areaKeyId}:${reward}`;
      }
      if (trinityKeys.has(pair)) continue;
      trinityKeys.add(pair);
      trinityMarks.push({ areaId: areaKeyId, localeId: EN, reward, location, color: color.color });
    }
  }

  const synthesisLists: Record<string, unknown>[] = [];
  const synthesisRecipes: Record<string, unknown>[] = [];
  const recipeByProduct = new Map<string, number>();
  const usedReward = { item: new Set<number>(), accessory: new Set<number>(), weapon: new Set<number>() };
  let listId = 0;
  const listIds = new Map<string, number>();
  for (const row of dataRows(parseTables(headingSection(input.synthesisText, "Kingdom Hearts"))[0] ?? emptyTable())) {
    const listName = plain(row[0] ?? "");
    if (!listName) continue;
    let current = listIds.get(listName);
    if (!current) {
      listId += 1;
      current = listId;
      listIds.set(listName, current);
      const requirement = plain(row[2] ?? "");
      synthesisLists.push({
        listId: current,
        unlockAfter: /none/i.test(requirement) ? 0 : originalNumber(requirement) ?? 0,
      });
    }
    for (const product of linkNames(row[1] ?? "")) {
      const reward = chooseReward([product], itemId, accessoryId, weaponId, usedReward);
      if (!reward) continue;
      const recipeId = synthesisRecipes.length + 1;
      synthesisRecipes.push({ recipeId, listId: current, ...reward });
      recipeByProduct.set(keyOf(product), recipeId);
    }
  }

  const synthesisLineItems: Record<string, unknown>[] = [];
  const lineKeys = new Set<string>();
  for (const line of input.lineItems) {
    const recipeId = recipeByProduct.get(keyOf(line.product));
    const materialId = itemId.get(keyOf(line.material));
    const pair = `${recipeId}:${materialId}`;
    if (!recipeId || !materialId || lineKeys.has(pair)) continue;
    lineKeys.add(pair);
    synthesisLineItems.push({ recipeId, itemId: materialId, quantity: line.quantity });
  }

  const gummi = parseGummi(input.gummiText);
  const ships = parseShips(input.shipsText, resolveWorld);

  const journalCategories = input.journal.categories.map((category, index) => ({
    categoryId: index + 1,
    localeId: EN,
    name: clip(category.name, 50),
  }));
  const journalEntries = input.journal.categories.flatMap((category, index) =>
    category.entries.map((entry) => ({ categoryId: index + 1, title: entry.title, content: entry.content })),
  );

  const walkthroughs: Record<string, unknown>[] = [];
  const walkthroughEnemies: Record<string, unknown>[] = [];
  const walkthroughBosses: Record<string, unknown>[] = [];
  const walkthroughRewards: Record<string, unknown>[] = [];
  const walkthroughSections: Record<string, unknown>[] = [];
  const walkthroughContent: Record<string, unknown>[] = [];
  const rewardUsed = { item: new Set<number>(), accessory: new Set<number>(), weapon: new Set<number>() };
  let sectionSerial = 1;
  for (const walk of input.walkDrafts) {
    const id = walkthroughs.length + 1;
    const worldKey = resolveWorld(walk.world);
    if (!worldKey) continue;
    walkthroughs.push({ walkthroughId: id, visitNum: walk.visit, worldId: worldKey });
    for (const name of walk.enemies) {
      const enemyKey = enemyId.get(keyOf(name));
      if (enemyKey) walkthroughEnemies.push({ walkthroughId: id, enemyId: enemyKey });
      linkWorldEnemy(walk.world, name);
    }
    for (const name of walk.bosses) {
      const enemyKey = enemyId.get(keyOf(name));
      if (enemyKey) walkthroughBosses.push({ walkthroughId: id, enemyId: enemyKey });
      linkWorldEnemy(walk.world, name);
    }
    const reward = chooseReward(walk.rewards, itemId, accessoryId, weaponId, rewardUsed);
    if (reward) walkthroughRewards.push({ walkthroughId: id, ...reward });
    for (const section of walk.sections) {
      const sectionId = sectionSerial;
      sectionSerial += 1;
      walkthroughSections.push({
        walkthroughId: id,
        sectionId,
        localeId: EN,
        name: section.name,
      });
      walkthroughContent.push({
        sectionId,
        title: clip(section.name, 30),
        content: section.content,
      });
    }
  }

  const catalog: Catalog = {
    items,
    itemLocalization,
    accessories,
    accessoryLocalization,
    weapons,
    weaponLocalization,
    voiceActors,
    worlds,
    worldLocalization,
    areas,
    areaNames,
    characters,
    characterNames: dedupeCharacterNames(uniqueCharacterNames),
    characterVoiceActors,
    characterMetadata,
    abilities,
    abilityLocalization,
    abilityUsers,
    enemies,
    enemyLocalization,
    statsProfiles,
    characterLinks: [],
    characterStatsWorld,
    characterStatsReward,
    statsAttacks,
    attackLocalization,
    worldCharacters,
    worldEnemies,
    itemLocations,
    trinityMarks,
    synthesisLists,
    synthesisRecipes,
    synthesisLineItems,
    gummiBlocks: gummi.blocks,
    gummiBlockLocalization: gummi.localization,
    gummiShips: ships.ships,
    gummiShipLocalization: ships.localization,
    journalCategories,
    journalEntries,
    walkthroughs,
    walkthroughEnemies,
    walkthroughBosses,
    walkthroughRewards,
    walkthroughSections,
    walkthroughContent,
  };
  assertCatalog(catalog);
  return catalog;
}

function dedupeCharacterNames(rows: Record<string, unknown>[]): Record<string, unknown>[] {
  const seen = new Set<string>();
  const kept: Record<string, unknown>[] = [];
  for (const row of rows) {
    const name = keyOf(String(row.name));
    if (seen.has(name)) continue;
    seen.add(name);
    kept.push(row);
  }
  return kept;
}

function isItemTable(table: WikiTable): boolean {
  const header = table.raw.find((row) => row.length > 0 && row.every((cell) => cell.header));
  const text = (header ?? []).map((cell) => plain(cell.text).toLowerCase()).join(" ");
  return text.includes("item") || text.includes("obtain");
}

function chooseReward(
  names: string[],
  items: Map<string, number>,
  accessories: Map<string, number>,
  weapons: Map<string, number>,
  used: { item: Set<number>; accessory: Set<number>; weapon: Set<number> },
) {
  for (const name of names) {
    const item = items.get(keyOf(name));
    if (item && !used.item.has(item)) {
      used.item.add(item);
      return { rewardItemId: item, rewardAccessoryId: null, rewardWeaponId: null };
    }
    const accessory = accessories.get(keyOf(name));
    if (accessory && !used.accessory.has(accessory)) {
      used.accessory.add(accessory);
      return { rewardItemId: null, rewardAccessoryId: accessory, rewardWeaponId: null };
    }
    const weapon = weapons.get(keyOf(name));
    if (weapon && !used.weapon.has(weapon)) {
      used.weapon.add(weapon);
      return { rewardItemId: null, rewardAccessoryId: null, rewardWeaponId: weapon };
    }
  }
  return undefined;
}

function parseGummi(wikitext: string): { blocks: Record<string, unknown>[]; localization: Record<string, unknown>[] } {
  const blocks: Record<string, unknown>[] = [];
  const localization: Record<string, unknown>[] = [];
  const sections = ["Cockpits", "Engines", "Armor blocks", "Wings", "Weapons", "Special blocks"];
  for (const name of sections) {
    const body = headingSection(wikitext, name);
    if (/introduced in\s+''final mix''/i.test(body.slice(0, 400))) continue;
    const table = parseTables(body)[0];
    if (!table) continue;
    const header = (table.raw.find((row) => row.length > 0 && row.every((cell) => cell.header)) ?? []).map((cell) =>
      plain(cell.text).toLowerCase(),
    );
    const column = (label: string) => header.findIndex((entry) => entry.includes(label));
    const sizeDefault = sizeOf(body) ?? (name === "Armor blocks" ? { x: 1, y: 1, z: 1 } : null);
    const armorDefault = /armor level of\s+(\d+)/i.exec(body);
    const limitDefault = /limit \(and requirement\) of one/i.test(body) ? 1 : null;
    for (const row of dataRows(table)) {
      const base = linkName(row[0] ?? "");
      if (!base || isFinalMixOnly(row.join(" "))) continue;
      const description = plain(row[column("description")] ?? "");
      const price = originalNumber(row[column("price")] ?? "");
      const limit = originalNumber(row[column("limit")] ?? "") ?? limitDefault ?? 1;
      const armor = originalNumber(row[column("armor")] ?? "") ?? (armorDefault ? Number(armorDefault[1]) : null);
      const power = column("power") >= 0 ? originalNumber(row[column("power")] ?? "") : null;
      const handling = column("handling") >= 0 ? originalNumber(row[column("handling")] ?? "") : null;
      const size = sizeOf(row[column("size")] ?? "") ?? sizeDefault;
      const shapeCell = column("shape") >= 0 ? row[column("shape")] ?? "" : "";
      const variants = shapesIn(shapeCell);
      const symbol = row[0]?.includes("⬜") ? "square" : row[0]?.includes("◯") || row[0]?.includes("○") ? "circle" : "";
      const pieces = variants.length > 0 ? variants : [{ code: symbol === "square" ? 0 : symbol === "circle" ? 3 : null, short: symbol }];
      for (const piece of pieces) {
        const label = clip(piece.short ? `${base} ${piece.short}` : base, 20);
        const id = blocks.length + 1;
        blocks.push({
          gBlockId: id,
          placementLimit: limit,
          price,
          sizeX: size?.x ?? null,
          sizeY: size?.y ?? null,
          sizeZ: size?.z ?? null,
          armor,
          power,
          handling,
          shape: piece.code,
        });
        localization.push({
          gBlockId: id,
          localeId: EN,
          name: label,
          description: clip(description, 255) || "Gummi block from Kingdom Hearts.",
          availability: clip(plain(row[column("availability")] ?? row.at(-1) ?? ""), 255) || null,
        });
      }
    }
  }
  return { blocks, localization };
}

function parseShips(
  wikitext: string,
  resolveWorld: (name: string) => number | undefined,
): { ships: Record<string, unknown>[]; localization: Record<string, unknown>[] } {
  const ships: Record<string, unknown>[] = [];
  const localization: Record<string, unknown>[] = [];
  const add = (how: string, source: number | null, dest: number | null) => {
    const id = ships.length + 1;
    ships.push({ gShipId: id, routeSource: source, routeDest: dest });
    localization.push({ gShipId: id, localeId: EN, howToObtain: clip(how, 200) });
  };
  for (const row of dataRows(parseTables(headingSection(wikitext, "Blueprints"))[0] ?? emptyTable())) {
    const name = plain(row[0] ?? "");
    const how = plain(row[1] ?? "");
    if (!name || /gummi mission/i.test(how)) continue;
    add(`${name}: ${how}`, null, null);
  }
  for (const row of dataRows(parseTables(headingSection(wikitext, "Enemy ships per route"))[0] ?? emptyTable())) {
    const route = plain(row[0] ?? "");
    const ends = route.split("↔").map((part) => part.trim());
    const source = resolveWorld(ends[0] ?? "");
    const dest = resolveWorld(ends[1] ?? "");
    if (!source || !dest) continue;
    for (const name of listNames(row[1] ?? "")) {
      add(`${name}: enemy ship on the ${ends[0]} to ${ends[1]} route.`, source, dest);
    }
  }
  return { ships, localization };
}

function assertCatalog(catalog: Catalog) {
  const counts: [string, number][] = [
    ["Item", catalog.items.length],
    ["Accessory", catalog.accessories.length],
    ["Weapon", catalog.weapons.length],
    ["Ability", catalog.abilities.length],
    ["Enemy", catalog.enemies.length],
    ["Character", catalog.characters.length],
    ["World", catalog.worlds.length],
    ["Area", catalog.areas.length],
    ["Voice_Actor", catalog.voiceActors.length],
    ["Journal_Entry", catalog.journalEntries.length],
    ["Walkthrough", catalog.walkthroughs.length],
    ["Walkthrough_Enemy", catalog.walkthroughEnemies.length],
    ["Walkthrough_Boss", catalog.walkthroughBosses.length],
    ["Synthesis_Recipe", catalog.synthesisRecipes.length],
    ["Synthesis_LineItem", catalog.synthesisLineItems.length],
    ["Gummi_Block", catalog.gummiBlocks.length],
    ["Gummi_Ship", catalog.gummiShips.length],
    ["Trinity_Mark", catalog.trinityMarks.length],
    ["Item_Location", catalog.itemLocations.length],
    ["CharacterStats_World", catalog.characterStatsWorld.length],
    ["Stats_Attacks", catalog.statsAttacks.length],
  ];
  for (const [name, count] of counts) {
    if (count < 3) throw new Error(`${name} parsed ${count} row(s) from the Kingdom Hearts wiki.`);
  }
}
