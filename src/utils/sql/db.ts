import Database from "@tauri-apps/plugin-sql";

let dbPromise: Promise<Database> | null = null;

export function getDb(): Promise<Database> {
  if (!dbPromise) {
    dbPromise = Database.load("sqlite:lotaxy.db").catch((err) => {
      dbPromise = null; // Reset on failure so subsequent calls can retry
      throw err;
    });
  }
  return dbPromise;
}
