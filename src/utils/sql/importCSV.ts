import { getDb } from "./db";

// Ordered so parent tables (parties, employees, products) import before child tables
const TABLE_IMPORT_ORDER = [
  "parties",
  "employees",
  "products",
  "partiesfu",
  "billings",
  "payments",
  "stockledger",
  "attendance",
  "payrolls",
  "jobs",
] as const;

type ValidTable = (typeof TABLE_IMPORT_ORDER)[number];

// RFC 4180 compliant CSV parser (handles quoted commas, escaped quotes "", and newlines)
function parseCsv(text: string): Record<string, string>[] {
  const cleanText = text.replace(/^\uFEFF/, ""); // Strip UTF-8 BOM if present
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = "";
  let inQuotes = false;

  for (let i = 0; i < cleanText.length; i++) {
    const char = cleanText[i];
    const nextChar = cleanText[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        currentCell += '"';
        i++; // Skip escaped quote
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentCell += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ",") {
        currentRow.push(currentCell);
        currentCell = "";
      } else if (char === "\r" && nextChar === "\n") {
        currentRow.push(currentCell);
        rows.push(currentRow);
        currentRow = [];
        currentCell = "";
        i++;
      } else if (char === "\n" || char === "\r") {
        currentRow.push(currentCell);
        rows.push(currentRow);
        currentRow = [];
        currentCell = "";
      } else {
        currentCell += char;
      }
    }
  }

  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell);
    rows.push(currentRow);
  }

  if (rows.length < 2) return []; // Only header or empty

  const headers = rows[0].map((h) => h.trim());
  const records: Record<string, string>[] = [];

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    if (row.length === 1 && row[0].trim() === "") continue; // Skip trailing blank line
    const obj: Record<string, string> = {};
    headers.forEach((header, idx) => {
      obj[header] = row[idx] ?? "";
    });
    records.push(obj);
  }

  return records;
}

export async function importCsvFilesToDatabase(
  fileList: FileList | File[],
): Promise<{ importedTables: { table: string; count: number }[] }> {
  const db = await getDb();
  const files = Array.from(fileList);

  // Map uploaded files to whitelisted table names (e.g., "parties.csv" -> "parties")
  const fileByTable = new Map<ValidTable, File>();
  for (const file of files) {
    const baseName = file.name
      .replace(/\.csv$/i, "")
      .toLowerCase() as ValidTable;
    if ((TABLE_IMPORT_ORDER as readonly string[]).includes(baseName)) {
      fileByTable.set(baseName, file);
    }
  }

  if (fileByTable.size === 0) {
    throw new Error(
      "No valid table CSV files selected (expected parties.csv, billings.csv, products.csv, etc.).",
    );
  }

  const importedTables: { table: string; count: number }[] = [];

  // Process in safe foreign-key dependency order
  for (const table of TABLE_IMPORT_ORDER) {
    const file = fileByTable.get(table);
    if (!file) continue;

    const text = await file.text();
    const records = parseCsv(text);

    if (records.length === 0) {
      importedTables.push({ table, count: 0 });
      continue;
    }

    // Validate CSV headers against actual SQLite columns to prevent injection
    const pragmaCols = await db.select<{ name: string }[]>(
      `PRAGMA table_info(${table})`,
    );
    const validCols = new Set(pragmaCols.map((c) => c.name));
    const columns = Object.keys(records[0]).filter((col) => validCols.has(col));

    if (columns.length === 0) continue;

    const placeholders = columns.map((_, idx) => `$${idx + 1}`).join(", ");
    const sql = `INSERT OR REPLACE INTO ${table} (${columns.join(", ")}) VALUES (${placeholders})`;

    for (const record of records) {
      const values = columns.map((col) => {
        const raw = record[col];
        if (raw === "" || raw === undefined) return null;
        return raw;
      });
      await db.execute(sql, values);
    }

    importedTables.push({ table, count: records.length });
  }

  return { importedTables };
}
