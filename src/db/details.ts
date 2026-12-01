import fs from "node:fs";
import path from "node:path";
import { projectRoot } from "./client.ts";

export type AttributeRow = {
  column: string;
  type: string;
  notes: string;
};

export type AttributeFile = {
  names: string[];
  blocks: Map<string, AttributeRow[]>;
};

const header = /^[A-Za-z][A-Za-z0-9_]*:?\s*$/;

export function parseAttributeFile(text: string): AttributeFile {
  const names: string[] = [];
  const blocks = new Map<string, AttributeRow[]>();
  let current: string | null = null;

  for (const line of text.split(/\r?\n/)) {
    if (header.test(line)) {
      current = line.replace(/:\s*$/, "");
      names.push(current);
      blocks.set(current, []);
      continue;
    }
    if (!current) continue;
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (trimmed.startsWith("[")) {
      blocks.get(current)?.push({ column: "", type: "", notes: trimmed });
      continue;
    }
    const match = trimmed.match(/^(\S+)\s+(\S+)\s*(.*)$/);
    if (!match) {
      blocks.get(current)?.push({ column: "", type: "", notes: trimmed });
      continue;
    }
    blocks.get(current)?.push({
      column: match[1] ?? "",
      type: match[2] ?? "",
      notes: (match[3] ?? "").trim(),
    });
  }

  return { names, blocks };
}

let cached: AttributeFile | null = null;

export function attributeFile(): AttributeFile {
  if (cached) return cached;
  const filePath = path.join(projectRoot, "Class Attribute Descriptions.txt");
  cached = parseAttributeFile(fs.readFileSync(filePath, "utf8"));
  return cached;
}

export function attributeNames(): string[] {
  return attributeFile().names;
}

export function attributeBlock(name: string): { name: string; rows: AttributeRow[] } {
  const file = attributeFile();
  const exact = file.blocks.get(name);
  if (exact) return { name, rows: exact };
  const found = file.names.find((entry) => entry.toLowerCase() === name.toLowerCase());
  if (!found) {
    throw new Error(`Unknown table "${name}". Type details to list table names.`);
  }
  return { name: found, rows: file.blocks.get(found) ?? [] };
}
