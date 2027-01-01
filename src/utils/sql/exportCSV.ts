import { documentDir, join } from "@tauri-apps/api/path";
import { mkdir, writeTextFile } from "@tauri-apps/plugin-fs";
import { getDb } from "./db";
import { getLotaxyDir } from "../createDocumnetfolder";

const EXPORT_TABLES = [
  "parties",
  "payments",
  "products",
  "billings",
  "partiesfu",
  "employees",
  "jobs",
  "stockledger",
  "attendance",
  "payrolls",
] as const;

// Escapes commas, double quotes, and newlines so Excel/Sheets opens cleanly
function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (
    str.includes('"') ||
    str.includes(",") ||
    str.includes("\n") ||
    str.includes("\r")
  ) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function rowsToCsv(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  const headerLine = headers.map(escapeCsvCell).join(",");
  const dataLines = rows.map((row) =>
    headers.map((key) => escapeCsvCell(row[key])).join(","),
  );
  return [headerLine, ...dataLines].join("\r\n");
}

export async function exportDatabaseToCsv(): Promise<{
  folderPath: string;
  exportedTables: { table: string; count: number }[];
}> {
  const db = await getDb();

  // Create timestamped folder inside user's Documents directory
  const lotaxyDir = await getLotaxyDir();
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const folderPath = await join(lotaxyDir, `Lotaxy_Backup_${timestamp}`);

  await mkdir(folderPath, { recursive: true });

  const exportedTables: { table: string; count: number }[] = [];

  for (const table of EXPORT_TABLES) {
    // Fetch all rows in chunks of 500 to keep memory usage flat on large DBs
    const allRows: Record<string, unknown>[] = [];
    let offset = 0;
    const chunkSize = 500;

    while (true) {
      const chunk = await db.select<Record<string, unknown>[]>(
        `SELECT * FROM ${table} LIMIT $1 OFFSET $2`,
        [chunkSize, offset],
      );
      allRows.push(...chunk);
      if (chunk.length < chunkSize) break;
      offset += chunkSize;
    }

    // If table is empty, fetch column names from SQLite pragma so CSV still gets headers
    let csvContent = "";
    if (allRows.length > 0) {
      csvContent = rowsToCsv(allRows);
    } else {
      const cols = await db.select<{ name: string }[]>(
        `PRAGMA table_info(${table})`,
      );
      csvContent = cols.map((c) => escapeCsvCell(c.name)).join(",");
    }

    const filePath = await join(folderPath, `${table}.csv`);
    await writeTextFile(filePath, csvContent);

    exportedTables.push({ table, count: allRows.length });
  }

  return { folderPath, exportedTables };
}
