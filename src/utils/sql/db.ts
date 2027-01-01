import Database from "@tauri-apps/plugin-sql";

let dbPromise: Promise<Database> | null = null;

export function getDb(): Promise<Database> {
  if (!dbPromise) {
    dbPromise = Database.load("sqlite:lotaxy.db")
      .then(async (db) => {
        await db.execute("PRAGMA journal_mode = WAL;");
        await db.execute("PRAGMA busy_timeout = 5000;");
        return db;
      })
      .catch((err) => {
        dbPromise = null; // Reset on failure so subsequent calls can retry
        throw err;
      });
  }
  return dbPromise;
}
