import type { Database } from "./client.ts";
import { renderTable } from "./ascii.ts";
import { scriptSection, sectionContent } from "./schema.ts";

const SCRIPT_PAGE = "Kingdom Hearts script";
const EN = 1;
const CHUNK = 200;

type Scene = {
  name: string;
  lines: { speaker: string; content: string }[];
};

function plain(value: string): string {
  return value
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, "$1")
    .replace(/\{\{[^{}]*\}\}/g, "")
    .replace(/''+/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function parseScript(wikitext: string): Scene[] {
  const scenes: Scene[] = [];
  let current: Scene | null = null;

  const push = () => {
    if (current && current.lines.length > 0) scenes.push(current);
    current = null;
  };

  for (const line of wikitext.split(/\r?\n/)) {
    const heading = line.match(/^(={2,3})\s*(.+?)\s*\1\s*$/);
    if (heading) {
      push();
      const name = plain(heading[2] ?? "").slice(0, 50);
      current = { name: name || "Scene", lines: [] };
      continue;
    }

    const spoken = line.match(/^'''(.+?)'''(.*?):\s*(.+)$/);
    if (!spoken || !current) continue;
    const speaker = plain(spoken[1] ?? "") || "Narrator";
    const content = plain(spoken[3] ?? "");
    if (!content) continue;
    current.lines.push({ speaker: speaker.slice(0, 24), content });
  }
  push();
  return scenes;
}

async function readScriptPage(): Promise<string> {
  const url = new URL("https://kingdomhearts.fandom.com/api.php");
  url.searchParams.set("action", "parse");
  url.searchParams.set("page", SCRIPT_PAGE);
  url.searchParams.set("prop", "wikitext");
  url.searchParams.set("format", "json");
  console.log(`Reading ${url}`);
  const response = await fetch(url, {
    headers: { "User-Agent": "kh-db-student/1.0", Accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`Wiki API returned ${response.status} for ${SCRIPT_PAGE}.`);
  }
  const body = (await response.json()) as {
    parse?: { wikitext?: { "*"?: string } };
    error?: { info?: string };
  };
  const wikitext = body.parse?.wikitext?.["*"];
  if (!wikitext) {
    throw new Error(body.error?.info ?? `Wiki API did not return wikitext for ${SCRIPT_PAGE}.`);
  }
  console.log(`Read ${wikitext.length} characters from "${SCRIPT_PAGE}".`);
  return wikitext;
}

export async function importScript(db: Database) {
  const scenes = parseScript(await readScriptPage());
  const lineCount = scenes.reduce((sum, scene) => sum + scene.lines.length, 0);
  if (lineCount < 1500) {
    throw new Error(`Parsed only ${lineCount} script lines from the wiki.`);
  }

  const sections = scenes.map((scene, index) => ({
    sectionId: index + 10,
    localeId: EN,
    name: scene.name,
  }));
  const lines = scenes.flatMap((scene, index) =>
    scene.lines.map((line, lineIndex) => ({
      sectionId: index + 10,
      title: `${String(lineIndex + 1).padStart(4, "0")} ${line.speaker}`.slice(0, 30),
      content: line.content,
    })),
  );

  console.log(`\nScript_Section: reading ${sections.length} row(s)`);
  console.log(renderTable(sections.slice(0, 8)));
  if (sections.length > 8) console.log(`(${sections.length - 8} more rows)`);
  for (let index = 0; index < sections.length; index += CHUNK) {
    await db.insert(scriptSection).values(sections.slice(index, index + CHUNK));
  }

  console.log(`\nSection_Content: reading ${lines.length} row(s)`);
  console.log(renderTable(lines.slice(0, 8)));
  if (lines.length > 8) console.log(`(${lines.length - 8} more rows)`);
  for (let index = 0; index < lines.length; index += CHUNK) {
    await db.insert(sectionContent).values(lines.slice(index, index + CHUNK));
  }
}
