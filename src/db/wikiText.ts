const API = "https://kingdomhearts.fandom.com/api.php";

export async function fetchWiki(title: string): Promise<string> {
  const url = new URL(API);
  url.searchParams.set("action", "parse");
  url.searchParams.set("page", title);
  url.searchParams.set("prop", "wikitext");
  url.searchParams.set("redirects", "1");
  url.searchParams.set("format", "json");
  console.log(`Reading ${url}`);
  const response = await fetch(url, {
    headers: { "User-Agent": "kh-db-student/1.0", Accept: "application/json" },
  });
  if (!response.ok) throw new Error(`Wiki API returned ${response.status} for ${title}.`);
  const body = (await response.json()) as {
    parse?: { wikitext?: { "*"?: string } };
    error?: { code?: string; info?: string };
  };
  if (body.error?.code === "missingtitle" || /bad title|invalid title/i.test(body.error?.info ?? "")) return "";
  const wikitext = body.parse?.wikitext?.["*"];
  if (!wikitext) throw new Error(body.error?.info ?? `Wiki API did not return wikitext for ${title}.`);
  return wikitext;
}

export async function fetchCategory(title: string): Promise<string[]> {
  const names: string[] = [];
  let cont = "";
  do {
    const url = new URL(API);
    url.searchParams.set("action", "query");
    url.searchParams.set("list", "categorymembers");
    url.searchParams.set("cmtitle", title);
    url.searchParams.set("cmlimit", "50");
    url.searchParams.set("format", "json");
    if (cont) url.searchParams.set("cmcontinue", cont);
    console.log(`Reading ${url}`);
    const response = await fetch(url, {
      headers: { "User-Agent": "kh-db-student/1.0", Accept: "application/json" },
    });
    if (!response.ok) throw new Error(`Wiki API returned ${response.status} for ${title}.`);
    const body = (await response.json()) as {
      query?: { categorymembers?: { title: string }[] };
      continue?: { cmcontinue?: string };
    };
    names.push(...(body.query?.categorymembers ?? []).map((member) => member.title));
    cont = body.continue?.cmcontinue ?? "";
  } while (cont);
  return names;
}

export async function mapPool<T>(
  items: T[],
  limit: number,
  task: (item: T) => Promise<void>,
): Promise<void> {
  let index = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (index < items.length) {
      const current = items[index];
      index += 1;
      await task(current);
    }
  });
  await Promise.all(workers);
}

export function plain(value: string): string {
  let text = value.replace(/<br\s*\/?>/gi, " ").replace(/\[\[(?:File|Image):[^\]]+\]\]/gi, " ");
  for (let pass = 0; pass < 8; pass += 1) {
    const next = text.replace(/\{\{[^{}]*\}\}/g, "");
    if (next === text) break;
    text = next;
  }
  return text
    .replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, "$1")
    .replace(/''+/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&#0*39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, " ")
    .replace(/&#\d+;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function clip(value: string, max: number): string {
  const text = value.replace(/\s+/g, " ").trim();
  return text.length <= max ? text : text.slice(0, max).trim();
}

export function isFinalMixOnly(value: string): boolean {
  return /final mix(?:'')?\s+only|\(FM\)/i.test(value);
}

/** The first number is the original Kingdom Hearts value. A parenthetical number is Final Mix. */
export function originalNumber(value: string): number | null {
  const match = plain(value).replace(/,/g, "").match(/-?\d+(?:\.\d+)?/);
  if (!match) return null;
  return Number(match[0]);
}

export function linkName(value: string): string {
  const linkable = value.match(/\{\{linkable\|([^|}]+)/i);
  if (linkable) return plain(linkable[1] ?? "").replace(/\s*\(FM\)\s*$/i, "");
  const link = value.match(/\[\[(?!File:)([^\]|]+)(?:\|([^\]]+))?\]\]/i);
  if (link) {
    const label = link[2] ?? link[1] ?? "";
    return plain(label).replace(/\s*\(Kingdom Hearts\)\s*$/i, "").replace(/\s*\(FM\)\s*$/i, "");
  }
  return plain(value).replace(/\s*\(FM\)\s*$/i, "");
}

export function linkNames(value: string): string[] {
  const names: string[] = [];
  for (const match of value.matchAll(/\{\{linkable\|([^|}]+)/gi)) {
    const name = plain(match[1] ?? "").replace(/\s*\(FM\)\s*$/i, "");
    if (name) names.push(name);
  }
  for (const match of value.matchAll(/\[\[(?!File:)([^\]|]+)(?:\|([^\]]+))?\]\]/gi)) {
    const name = plain(match[2] ?? match[1] ?? "")
      .replace(/\s*\(Kingdom Hearts\)\s*$/i, "")
      .replace(/\s*\(FM\)\s*$/i, "");
    if (name) names.push(name);
  }
  const unique: string[] = [];
  for (const name of names) {
    if (!unique.some((existing) => existing.toLowerCase() === name.toLowerCase())) unique.push(name);
  }
  if (unique.length > 0) return unique;
  const text = plain(value);
  return text && text !== "—" && text !== "-" ? [text] : [];
}

export type Cell = { text: string; header: boolean; rowspan: number; colspan: number };
export type WikiTable = { raw: Cell[][]; rows: string[][] };

function splitCells(value: string, separator: "||" | "!!"): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < value.length; index += 1) {
    const pair = value.slice(index, index + 2);
    if (pair === "[[" || pair === "{{") depth += 1;
    else if ((pair === "]]" || pair === "}}") && depth > 0) depth -= 1;
    if (depth === 0 && pair === separator) {
      parts.push(value.slice(start, index));
      start = index + 2;
      index += 1;
    }
  }
  parts.push(value.slice(start));
  return parts;
}

function parseCell(raw: string, header: boolean): Cell {
  let text = raw.trim();
  let rowspan = 1;
  let colspan = 1;
  const pipe = text.indexOf("|");
  if (pipe > 0 && !text.startsWith("[") && !text.startsWith("{")) {
    const attrs = text.slice(0, pipe);
    if (/=/.test(attrs)) {
      text = text.slice(pipe + 1).trim();
      const row = attrs.match(/rowspan\s*=\s*"?(\d+)/i);
      const col = attrs.match(/colspan\s*=\s*"?(\d+)/i);
      if (row) rowspan = Number(row[1]);
      if (col) colspan = Number(col[1]);
    }
  }
  return { text, header, rowspan, colspan };
}

export function parseTables(wikitext: string): WikiTable[] {
  const tables: WikiTable[] = [];
  const pattern = /\{\|[\s\S]*?\n\|\}/g;
  for (const block of wikitext.match(pattern) ?? []) {
    const raw: Cell[][] = [];
    let current: Cell[] | null = null;
    for (const line of block.split(/\r?\n/)) {
      if (line.startsWith("{|") || line.startsWith("|}") || line.startsWith("|+")) continue;
      if (line.startsWith("|-")) {
        if (current && current.length > 0) raw.push(current);
        current = [];
        continue;
      }
      const header = line.startsWith("!");
      const data = line.startsWith("|");
      if (!header && !data) {
        if (current && current.length > 0) {
          current[current.length - 1]!.text += `\n${line}`;
        }
        continue;
      }
      current ??= [];
      const separator = header ? "!!" : "||";
      for (const part of splitCells(line.slice(1), separator)) current.push(parseCell(part, header));
    }
    if (current && current.length > 0) raw.push(current);
    tables.push({ raw, rows: expandRows(raw) });
  }
  return tables;
}

function expandRows(raw: Cell[][]): string[][] {
  const grid: string[][] = [];
  let pending: { left: number; text: string }[] = [];
  for (const row of raw) {
    const line: string[] = [];
    const next: { left: number; text: string }[] = [];
    let column = 0;
    const occupy = () => {
      while (pending[column]) {
        line[column] = pending[column]!.text;
        if (pending[column]!.left > 1) {
          next[column] = { left: pending[column]!.left - 1, text: pending[column]!.text };
        }
        column += 1;
      }
    };
    for (const cell of row) {
      occupy();
      for (let offset = 0; offset < cell.colspan; offset += 1) {
        line[column] = cell.text;
        if (cell.rowspan > 1) next[column] = { left: cell.rowspan - 1, text: cell.text };
        column += 1;
      }
    }
    occupy();
    grid.push(line);
    pending = next;
  }
  return grid;
}

export function dataRows(table: WikiTable): string[][] {
  const headerCount = table.raw.findIndex((row) => row.some((cell) => !cell.header));
  const start = headerCount < 0 ? 0 : headerCount;
  return table.rows.slice(start).filter((row) => row.some((cell) => plain(cell ?? "").length > 0));
}

/** Heading text is compared after templates and quotes are stripped. */
export function headingSection(wikitext: string, label: string): string {
  const lines = wikitext.split(/\r?\n/);
  let capture = false;
  let level = 0;
  const out: string[] = [];
  for (const line of lines) {
    const heading = line.match(/^(={2,6})\s*(.*?)\s*\1\s*$/);
    if (heading) {
      const text = plain(heading[2] ?? "");
      if (!capture && text.toLowerCase() === label.toLowerCase()) {
        capture = true;
        level = heading[1]?.length ?? 2;
        continue;
      }
      if (capture && (heading[1]?.length ?? 9) <= level) break;
    }
    if (capture) out.push(line);
  }
  return out.join("\n");
}

export function section(wikitext: string, heading: string): string {
  const marker = new RegExp(`^(={2,6})\\s*${heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\1\\s*$`, "m");
  const found = marker.exec(wikitext);
  if (!found || found.index === undefined) return "";
  const level = found[1]?.length ?? 2;
  const start = found.index + found[0].length;
  const rest = wikitext.slice(start);
  const next = rest.search(new RegExp(`^={2,${level}}[^=]`, "m"));
  return next < 0 ? rest : rest.slice(0, next);
}

export function between(wikitext: string, startHeading: string, endHeading: string): string {
  const start = section(wikitext, startHeading);
  if (!endHeading) return start;
  const end = start.indexOf(endHeading);
  return end < 0 ? start : start.slice(0, end);
}
