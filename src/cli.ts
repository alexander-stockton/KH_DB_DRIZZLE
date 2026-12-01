import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { sql } from "drizzle-orm";
import { renderTable } from "./db/ascii.ts";
import { attributeBlock, attributeNames } from "./db/details.ts";
import { createActor, deleteActor, getActor, getActorsByName, listActors, updateActor } from "./db/crud.ts";
import { openDb, projectRoot } from "./db/client.ts";
import { enemyDropsByWorld, readPartyLoadout, setItemShopPrice } from "./db/queries.ts";
import { parseRowSql } from "./db/sql.ts";
import { countTable, resolveTable, tableNames } from "./db/tables.ts";
import { resetAndSeed } from "./setup.ts";

const commands = new Set([
  "help",
  "seed",
  "counts",
  "read",
  "join",
  "view",
  "procedure",
  "actors",
  "get-actor",
  "create-actor",
  "update-actor",
  "delete-actor",
  "details",
  "quit",
  "exit",
]);

const helpPath = path.join(projectRoot, "help.txt");

function printHelp() {
  console.log(fs.readFileSync(helpPath, "utf8").trimEnd());
}

function printRows(rows: readonly unknown[]) {
  const records = rows.filter((row): row is Record<string, unknown> => row != null && typeof row === "object");
  console.log(records.length === 0 ? "(no rows)" : renderTable(records));
}

function tokenize(line: string): string[] {
  const tokens: string[] = [];
  for (const match of line.matchAll(/"([^"]*)"|'([^']*)'|(\S+)/g)) {
    tokens.push(match[1] ?? match[2] ?? match[3] ?? "");
  }
  return tokens;
}

function integerArg(value: string | undefined, label: string, min: number, max?: number): number {
  if (value === undefined || !/^\d+$/.test(value)) {
    throw new Error(`${label} must be an integer${max === undefined ? ` >= ${min}` : ` from ${min} to ${max}`}.`);
  }
  const parsed = Number(value);
  if (parsed < min || (max !== undefined && parsed > max)) {
    throw new Error(`${label} must be an integer${max === undefined ? ` >= ${min}` : ` from ${min} to ${max}`}.`);
  }
  return parsed;
}

function optionalLimit(value: string | undefined): number | undefined {
  if (value === undefined) return undefined;
  return integerArg(value, "limit", 1, 200);
}

/** A lone integer is a limit. Other words are a filter, with an optional trailing limit. */
function filterAndLimit(args: string[]): { text?: string; limit?: number } {
  if (args.length === 0) return {};
  if (args.length === 1 && /^\d+$/.test(args[0] ?? "")) {
    return { limit: optionalLimit(args[0]) };
  }
  const last = args[args.length - 1];
  if (args.length > 1 && last !== undefined && /^\d+$/.test(last)) {
    return { text: args.slice(0, -1).join(" "), limit: optionalLimit(last) };
  }
  return { text: args.join(" ") };
}

let session = await openDb();

async function runCommand(command: string, args: string[]) {
  if (command === "help") {
    printHelp();
    return;
  }

  if (command === "seed") {
    if (args.length > 0) throw new Error("Usage: seed");
    await session.client.close();
    try {
      await resetAndSeed();
    } finally {
      session = await openDb();
    }
    return;
  }

  const { db } = session;

  if (command === "counts") {
    if (args.length > 1) throw new Error("Usage: counts [table]");
    const requested = args[0] ? resolveTable(args[0]) : undefined;
    if (args[0] && !requested) {
      throw new Error(`Unknown table. Use one of:\n${tableNames.join("\n")}`);
    }
    const names = requested ? [requested] : tableNames;
    const rows = [];
    for (const name of names) {
      rows.push({ table: name, rows: await countTable(db, name) });
    }
    console.log(renderTable(rows));
  } else if (command === "read") {
    const name = args[0] ? resolveTable(args[0]) : undefined;
    if (!name) {
      throw new Error(`Usage: read <table> [limit] [offset]\nUnknown table. Use one of:\n${tableNames.join("\n")}`);
    }
    if (args.length > 3) throw new Error("Usage: read <table> [limit] [offset]");
    const limit = args[1] === undefined ? 20 : integerArg(args[1], "limit", 1, 200);
    const offset = args[2] === undefined ? 0 : integerArg(args[2], "offset", 0);
    const result = await db.execute(
      sql`select * from ${sql.identifier(name)} limit ${limit} offset ${offset}`,
    );
    printRows(result.rows);
  } else if (command === "join") {
    const { text, limit } = filterAndLimit(args);
    printRows(await enemyDropsByWorld(db, { world: text, limit }));
  } else if (command === "view") {
    const { text, limit } = filterAndLimit(args);
    printRows(await readPartyLoadout(db, { character: text, limit }));
  } else if (command === "procedure") {
    if (args.length !== 3) throw new Error("Usage: procedure <itemId> <buyPrice> <sellPrice>");
    const itemId = integerArg(args[0], "itemId", 1);
    const buyPrice = integerArg(args[1], "buyPrice", 0);
    const sellPrice = integerArg(args[2], "sellPrice", 0);
    printRows(await setItemShopPrice(db, itemId, buyPrice, sellPrice));
  } else if (command === "actors") {
    const { text, limit } = filterAndLimit(args);
    printRows(await listActors(db, { search: text, limit }));
  } else if (command === "get-actor") {
    const key = args.join(" ").trim();
    if (!key) throw new Error("Usage: get-actor <id|name>");
    if (/^\d+$/.test(key)) printRows([await getActor(db, integerArg(key, "id", 1))]);
    else printRows(await getActorsByName(db, key));
  } else if (command === "create-actor") {
    const name = args.join(" ").trim();
    if (!name) throw new Error("Usage: create-actor <name>");
    printRows([await createActor(db, name)]);
  } else if (command === "update-actor") {
    if (args.length < 2) throw new Error("Usage: update-actor <id> <name>");
    const id = integerArg(args[0], "id", 1);
    printRows([await updateActor(db, id, args.slice(1).join(" ").trim())]);
  } else if (command === "delete-actor") {
    if (args.length !== 1) throw new Error("Usage: delete-actor <id>");
    printRows([await deleteActor(db, integerArg(args[0], "id", 1))]);
  } else if (command === "details") {
    if (args.length > 1) throw new Error("Usage: details [TableName]");
    const name = args[0];
    if (!name) {
      console.log(renderTable(attributeNames().map((table) => ({ table }))));
      return;
    }
    const block = attributeBlock(name);
    console.log(block.name);
    console.log(renderTable(block.rows));
  } else {
    console.log(`Unknown command "${command}". Type help for the command list.`);
  }
}

async function executeSql(text: string) {
  const parsed = parseRowSql(text);
  const result = await session.client.query<Record<string, unknown>>(parsed.sql);
  const rows = result.rows ?? [];
  const shown = rows.slice(0, 200);
  if (rows.length === 0) {
    if (parsed.kind === "write") console.log(`${result.affectedRows ?? 0} row(s) affected.`);
    else console.log("(no rows)");
    return;
  }
  printRows(shown);
  if (rows.length > shown.length) console.log(`(${rows.length - shown.length} more rows)`);
  if (parsed.kind === "write") console.log(`${result.affectedRows ?? rows.length} row(s) affected.`);
}

function continuesLine(str: string, key: readline.Key): boolean {
  const sequence = key.sequence ?? "";
  if (sequence === "\u001b[13;2u" || sequence === "\u001b[27;2;13~" || sequence === "\u001b\r") return true;
  if (key.shift && (key.name === "return" || key.name === "enter")) return true;
  return str === "\n" && key.name !== "return" && key.name !== "enter";
}

function submitsLine(str: string, key: readline.Key): boolean {
  if (continuesLine(str, key)) return false;
  return key.name === "return" || key.name === "enter" || str === "\r" || key.sequence === "\r";
}

const history: string[] = [];

function readRawStatement(): Promise<string | null> {
  return new Promise((resolve) => {
    const lines = [""];
    let historyIndex = history.length;
    let draft = "";
    let settled = false;

    const finish = (value: string | null) => {
      if (settled) return;
      settled = true;
      stdin.off("keypress", onKey);
      resolve(value);
    };

    const promptFor = () => (lines.length === 1 ? "kh> " : "...> ");

    const newline = () => {
      lines.push("");
      stdout.write("\n...> ");
    };

    const backspace = () => {
      const current = lines[lines.length - 1] ?? "";
      if (current.length > 0) {
        const chars = [...current];
        chars.pop();
        lines[lines.length - 1] = chars.join("");
        stdout.write("\b \b");
        return;
      }
      if (lines.length === 1) return;
      lines.pop();
      const previous = lines[lines.length - 1] ?? "";
      stdout.write(`\x1b[1A\r\x1b[2K${promptFor()}${previous}`);
    };

    const occupiedRows = () => {
      const width = Math.max(1, stdout.columns || 80);
      let rows = 0;
      for (let index = 0; index < lines.length; index++) {
        const prompt = index === 0 ? "kh> " : "...> ";
        const cells = [...`${prompt}${lines[index] ?? ""}`].length;
        rows += Math.max(1, Math.ceil(cells / width));
      }
      return rows;
    };

    const paint = (text: string) => {
      const rows = occupiedRows();
      if (rows > 1) stdout.write(`\x1b[${rows - 1}A`);
      stdout.write("\r\x1b[J");
      const shown = text.split("\n");
      for (let index = 0; index < shown.length; index++) {
        stdout.write(`${index === 0 ? "kh> " : "...> "}${shown[index] ?? ""}`);
        if (index < shown.length - 1) stdout.write("\n");
      }
      lines.splice(0, lines.length, ...shown);
    };

    const recall = (nextIndex: number) => {
      if (historyIndex === history.length) draft = lines.join("\n");
      historyIndex = nextIndex;
      paint(historyIndex === history.length ? draft : history[historyIndex] ?? "");
    };

    const onKey = (str: string, key: readline.Key) => {
      if (key.ctrl && key.name === "c") {
        stdout.write("\n");
        stopping = true;
        finish(null);
        return;
      }
      if (continuesLine(str, key)) {
        newline();
        return;
      }
      if (submitsLine(str, key)) {
        stdout.write("\n");
        finish(lines.join("\n"));
        return;
      }
      if (key.name === "backspace" || str === "\u007f" || str === "\b") {
        backspace();
        return;
      }
      const sequence = key.sequence ?? "";
      if (key.name === "up" || sequence === "\u001b[A") {
        if (historyIndex > 0) recall(historyIndex - 1);
        return;
      }
      if (key.name === "down" || sequence === "\u001b[B") {
        if (historyIndex < history.length) recall(historyIndex + 1);
        return;
      }
      if (key.ctrl || key.meta || key.name === "left" || key.name === "right") {
        return;
      }
      if (!str || str.startsWith("\u001b") || str === "\r") return;
      const parts = str.split(/(\r\n|\n|\r)/);
      for (const part of parts) {
        if (part === "\n" || part === "\r\n" || part === "\r") newline();
        else if (part) {
          lines[lines.length - 1] += part;
          stdout.write(part);
        }
      }
    };

    stdout.write("kh> ");
    stdin.on("keypress", onKey);
  });
}

const interactive = Boolean(stdin.isTTY && stdout.isTTY);
const rl = interactive ? null : createInterface({ input: stdin, output: stdout });
let stopping = false;

if (interactive) {
  readline.emitKeypressEvents(stdin);
  stdin.setRawMode(true);
  stdout.write("\x1b[>4;2m\x1b[=1u");
}

rl?.on("SIGINT", () => {
  stopping = true;
  console.log("");
  rl?.close();
});

console.log("Kingdom Hearts database. Enter runs a line. Shift+Enter continues SQL. Type help, or quit to stop.");

try {
  while (!stopping) {
    let entry: string | null;
    try {
      entry = interactive ? await readRawStatement() : await rl!.question("kh> ");
    } catch {
      break;
    }
    if (entry === null) break;

    const trimmed = entry.trim();
    if (!trimmed) continue;
    history.push(trimmed);

    const singleLine = !trimmed.includes("\n");
    const [command, ...args] = tokenize(singleLine ? trimmed : "");
    const word = command?.toLowerCase();
    if (singleLine && (word === "quit" || word === "exit")) break;

    try {
      const sqlStart = /^(select|insert|update|delete|with|values|create|drop|alter|truncate|grant|revoke|call|do|begin|commit|rollback|comment)\b/i;
      if (singleLine && word && commands.has(word)) {
        await runCommand(word, args);
      } else if (singleLine && !sqlStart.test(trimmed)) {
        console.log(`Unknown command "${command}". Type help for the command list.`);
      } else {
        await executeSql(trimmed);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(message);
    }
  }
} finally {
  history.length = 0;
  if (stdin.isTTY) {
    stdout.write("\x1b[>4;0m\x1b[=0u");
    stdin.setRawMode(false);
    stdin.pause();
  }
  rl?.close();
  await session.client.close();
}
