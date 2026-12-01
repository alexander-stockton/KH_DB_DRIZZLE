import { parse, toSql, type Statement } from "pgsql-ast-parser";
import { tableNames } from "./tables.ts";

const relations = new Map<string, string>([
  ...tableNames.map((name) => [name.toLowerCase(), name] as const),
  ["party_loadout", "party_loadout"],
]);

const READ = new Set(["select", "values"]);
const WRITE = new Set(["insert", "update", "delete"]);

function assertAllowed(stmt: Statement): "read" | "write" {
  if (stmt.type === "with") {
    for (const binding of stmt.bind) assertAllowed(binding.statement);
    return assertAllowed(stmt.in);
  }
  if (stmt.type === "with recursive") {
    return assertAllowed(stmt.in);
  }
  if (stmt.type === "union" || stmt.type === "union all") {
    assertAllowed(stmt.left);
    assertAllowed(stmt.right);
    return "read";
  }
  if (READ.has(stmt.type)) return "read";
  if (WRITE.has(stmt.type)) return "write";
  throw new Error(
    `Refusing ${stmt.type}. Only SELECT, INSERT, UPDATE, and DELETE on rows are allowed.`,
  );
}

function isNamed(value: unknown): value is { name: string } {
  return !!value && typeof value === "object" && typeof (value as { name?: unknown }).name === "string";
}

/** Unquoted names are folded to lowercase. Put back the real table name so "Item" still matches. */
function rewriteRelations(node: unknown, ctes: Set<string>): void {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const item of node) rewriteRelations(item, ctes);
    return;
  }

  const record = node as Record<string, unknown>;
  if (record.type === "with" && Array.isArray(record.bind)) {
    const visible = new Set(ctes);
    for (const binding of record.bind as { alias?: { name?: string }; statement?: unknown }[]) {
      rewriteRelations(binding.statement, ctes);
      const alias = binding.alias?.name;
      if (alias) visible.add(alias.toLowerCase());
    }
    rewriteRelations(record.in, visible);
    return;
  }

  const fix = (value: unknown) => {
    if (!isNamed(value)) return;
    const key = value.name.toLowerCase();
    if (ctes.has(key)) return;
    const canonical = relations.get(key);
    if (canonical) value.name = canonical;
  };

  if (record.type === "table") fix(record.name);
  if (record.type === "insert") fix(record.into);
  if (record.type === "update") fix(record.table);
  if (record.type === "delete") fix(record.from);
  if (record.type === "ref") fix(record.table);

  for (const value of Object.values(record)) rewriteRelations(value, ctes);
}

/** Parse one row statement. CREATE, DROP, ALTER, and procedure definitions are refused. */
export function parseRowSql(text: string): { sql: string; kind: "read" | "write" } {
  const sqlText = text.trim().replace(/;+\s*$/u, "").trim();
  if (!sqlText) throw new Error("Enter a SQL statement.");
  const withoutStrings = sqlText.replace(/'(?:''|[^'])*'/g, "''").replace(/"(?:""|[^"])*"/g, '""');
  if (/^select\b/i.test(withoutStrings) && /\binto\b/i.test(withoutStrings)) {
    throw new Error("Refusing SELECT INTO. It creates a table.");
  }
  let statements: Statement[];
  try {
    statements = parse(sqlText);
  } catch (error) {
    const schemaChange = sqlText.match(/^(create|drop|alter|truncate)\b/i);
    if (schemaChange) {
      throw new Error(
        `Refusing ${schemaChange[1]?.toLowerCase()}. Only SELECT, INSERT, UPDATE, and DELETE on rows are allowed.`,
      );
    }
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(message);
  }
  if (statements.length !== 1) {
    throw new Error("Enter one SQL statement at a time.");
  }
  const statement = statements[0];
  if (!statement) throw new Error("Enter a SQL statement.");
  const kind = assertAllowed(statement);
  rewriteRelations(statement, new Set());
  return { sql: toSql.statement(statement), kind };
}
