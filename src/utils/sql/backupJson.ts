import { join } from "@tauri-apps/api/path";
import { writeTextFile } from "@tauri-apps/plugin-fs";
import { getDb } from "./db";
import { getLotaxyDir } from "../createDocumnetfolder";
import { AppSettings } from "../../component/Sections/LocalData";

const SETTINGS_STORAGE_KEY = "erp_app_settings_v1";

// Ordered parent -> child so parent IDs exist before children reference them
const BACKUP_TABLES = [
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

interface BackupBundle {
  version: 1;
  exportedAt: string;
  settings?: AppSettings;
  tables: Record<string, Record<string, unknown>[]>;
}

// 1. Export all existing tables + AppSettings into ONE .json file in Documents/Lotaxy
export async function exportFullBackupJson(prefix = "Lotaxy_Backup"): Promise<{
  filePath: string;
  totalRows: number;
}> {
  const db = await getDb();

  const existingTablesRows = await db.select<{ name: string }[]>(
    `SELECT name FROM sqlite_master WHERE type = 'table'`,
  );
  const existingTables = new Set(existingTablesRows.map((r) => r.name));

  const tables: Record<string, Record<string, unknown>[]> = {};
  let totalRows = 0;

  for (const table of BACKUP_TABLES) {
    if (!existingTables.has(table)) continue;
    const rows = await db.select<Record<string, unknown>[]>(
      `SELECT * FROM ${table}`,
    );
    tables[table] = rows;
    totalRows += rows.length;
  }

  // Read saved AppSettings from localStorage (if any)
  let savedSettings: AppSettings | undefined;
  try {
    const rawSettings = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (rawSettings) {
      savedSettings = JSON.parse(rawSettings) as AppSettings;
    }
  } catch {
    // Ignore malformed localStorage
  }

  const bundle: BackupBundle = {
    version: 1,
    exportedAt: new Date().toISOString(),
    settings: savedSettings,
    tables,
  };

  const lotaxyDir = await getLotaxyDir();
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const filePath = await join(lotaxyDir, `${prefix}_${timestamp}.json`);

  await writeTextFile(filePath, JSON.stringify(bundle, null, 2));

  return { filePath, totalRows };
}

export async function importFullBackupJson(file: File): Promise<{
  totalRows: number;
  tableCount: number;
  settingsRestored: boolean;
}> {
  const rawText = await file.text();
  let parsed: BackupBundle;

  try {
    parsed = JSON.parse(rawText) as BackupBundle;
  } catch {
    throw new Error("The selected file is not valid JSON.");
  }

  if (!parsed || typeof parsed !== "object" || !parsed.tables) {
    throw new Error("Invalid backup file: missing 'tables' data.");
  }

  // Restore AppSettings to localStorage if present in backup
  let settingsRestored = false;
  if (parsed.settings && typeof parsed.settings === "object") {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(parsed.settings));
    settingsRestored = true;
  }

  const db = await getDb();
  let totalRows = 0;
  let tableCount = 0;

  const existingTablesRows = await db.select<{ name: string }[]>(
    `SELECT name FROM sqlite_master WHERE type = 'table'`,
  );
  const existingTables = new Set(existingTablesRows.map((r) => r.name));

  for (const table of BACKUP_TABLES) {
    if (!existingTables.has(table)) continue;

    const rows = parsed.tables[table];
    if (!Array.isArray(rows) || rows.length === 0) continue;

    const pragmaCols = await db.select<{ name: string; pk: number }[]>(
      `PRAGMA table_info(${table})`,
    );
    const validCols = new Set(pragmaCols.map((c) => c.name));
    const pkCol = pragmaCols.find((c) => c.pk === 1)?.name;

    const fkList = await db.select<
      { from: string; table: string; to: string }[]
    >(`PRAGMA foreign_key_list(${table})`);

    const validFkValues = new Map<string, Set<unknown>>();
    for (const fk of fkList) {
      if (!existingTables.has(fk.table)) continue;
      const parentRows = await db.select<Record<string, unknown>[]>(
        `SELECT ${fk.to} FROM ${fk.table}`,
      );
      const idSet = new Set(parentRows.map((r) => r[fk.to]));
      if (fk.table === table) {
        for (const r of rows) {
          if (r[fk.to] !== null && r[fk.to] !== undefined) {
            idSet.add(r[fk.to]);
          }
        }
      }
      validFkValues.set(fk.from, idSet);
    }

    const orderedRows =
      table === "billings"
        ? [...rows].sort((a, b) =>
            a.parent_document_id == null
              ? -1
              : b.parent_document_id == null
                ? 1
                : 0,
          )
        : rows;

    const columns = Object.keys(orderedRows[0]).filter((col) =>
      validCols.has(col),
    );
    if (columns.length === 0) continue;

    const placeholders = columns.map((_, idx) => `$${idx + 1}`).join(", ");
    const nonPkCols = columns.filter((c) => c !== pkCol);

    const sql =
      pkCol && nonPkCols.length > 0
        ? `INSERT INTO ${table} (${columns.join(", ")}) VALUES (${placeholders})
           ON CONFLICT(${pkCol}) DO UPDATE SET ${nonPkCols
             .map((c) => `${c} = excluded.${c}`)
             .join(", ")}`
        : `INSERT OR REPLACE INTO ${table} (${columns.join(", ")}) VALUES (${placeholders})`;

    for (const row of orderedRows) {
      const values = columns.map((col) => {
        const val = row[col];
        if (val === undefined || val === null) return null;

        const allowedParents = validFkValues.get(col);
        if (allowedParents && !allowedParents.has(val)) {
          return null;
        }

        if (typeof val === "boolean") return val ? 1 : 0;
        if (typeof val === "object") return JSON.stringify(val);
        return val;
      });

      await db.execute(sql, values);
    }

    totalRows += orderedRows.length;
    tableCount++;
  }

  return { totalRows, tableCount, settingsRestored };
}
