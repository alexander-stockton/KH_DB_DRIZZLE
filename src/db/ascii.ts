const MAX_CELL = 36;

function textWidth(value: string): number {
  let width = 0;
  for (const char of value) {
    width += (char.codePointAt(0) ?? 0) > 0xff ? 2 : 1;
  }
  return width;
}

function pad(value: string, width: number): string {
  const extra = width - textWidth(value);
  return extra > 0 ? value + " ".repeat(extra) : value;
}

function clip(value: string, width: number): string {
  if (textWidth(value) <= width) return value;
  let out = "";
  let used = 0;
  for (const char of value) {
    const size = (char.codePointAt(0) ?? 0) > 0xff ? 2 : 1;
    if (used + size > width - 3) return `${out}...`;
    out += char;
    used += size;
  }
  return out;
}

export function isBlob(value: unknown): boolean {
  if (Buffer.isBuffer(value) || value instanceof Uint8Array || value instanceof ArrayBuffer) return true;
  if (typeof value === "string" && /^\\x[0-9a-fA-F]+$/.test(value)) return true;
  if (!value || typeof value !== "object") return false;
  const record = value as { type?: unknown; data?: unknown };
  return record.type === "Buffer" && Array.isArray(record.data);
}

export function cellText(value: unknown): string {
  if (value == null) return "";
  if (isBlob(value)) return "[...]";
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "object") return JSON.stringify(value);
  return String(value).replace(/\s+/g, " ").trim();
}

export function renderTable(rows: readonly Record<string, unknown>[]): string {
  const records = rows.filter((row) => row != null);
  if (records.length === 0) return "(no rows)";

  const columns: string[] = [];
  for (const row of records) {
    for (const key of Object.keys(row)) {
      if (!columns.includes(key)) columns.push(key);
    }
  }

  const body = records.map((row) => columns.map((key) => clip(cellText(row[key]), MAX_CELL)));
  const widths = columns.map((key, index) => {
    const header = textWidth(key);
    const widest = body.reduce((max, cells) => Math.max(max, textWidth(cells[index] ?? "")), 0);
    return Math.max(header, widest);
  });

  const rule = `+${widths.map((width) => "-".repeat(width + 2)).join("+")}+`;
  const line = (cells: string[]) => `| ${cells.map((cell, index) => pad(cell, widths[index] ?? 0)).join(" | ")} |`;
  return [rule, line(columns), rule, ...body.map(line), rule].join("\n");
}
