import { useEffect, useRef } from "react";
import { readDir, remove } from "@tauri-apps/plugin-fs";
import { join } from "@tauri-apps/api/path";
import { exportFullBackupJson } from "../sql/backupJson";
import { getLotaxyDir } from "../createDocumnetfolder";
import { useToast } from "../../store/ToastContext";

const LAST_BACKUP_KEY = "lotaxy_last_auto_backup_v1";
const BACKUP_HOUR = 18; // 6:00 PM (18:00)
const KEEP_LAST_FILES = 7;

// Returns the timestamp (ms) of the most recent 6:00 PM slot that has already occurred
function getLatestScheduledSlot(now: Date): number {
  const today6PM = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    BACKUP_HOUR,
    0,
    0,
    0,
  );

  // If it's already >= 6:00 PM today, today's 6:00 PM is the target slot;
  // otherwise, yesterday's 6:00 PM was the most recent slot.
  if (now.getTime() >= today6PM.getTime()) {
    return today6PM.getTime();
  }
  return today6PM.getTime() - 24 * 60 * 60 * 1000;
}

// Keep only the newest N backup files in Documents/Lotaxy so disk space stays clean
async function pruneOldBackups() {
  try {
    const lotaxyDir = await getLotaxyDir();
    const entries = await readDir(lotaxyDir);

    const backupFiles = entries
      .filter(
        (e) =>
          e.isFile &&
          e.name.startsWith("Lotaxy_AutoBackup_") &&
          e.name.endsWith(".json"),
      )
      .map((e) => e.name)
      .sort()
      .reverse(); // Newest timestamp first

    const toDelete = backupFiles.slice(KEEP_LAST_FILES);
    for (const fileName of toDelete) {
      await remove(await join(lotaxyDir, fileName));
    }
  } catch (err) {
    console.warn("Backup cleanup skipped:", err);
  }
}

export function useAutoBackup() {
  const { addToast } = useToast();
  const isRunningRef = useRef(false);

  useEffect(() => {
    const checkAndRunBackup = async () => {
      if (isRunningRef.current) return;

      const now = new Date();
      const latestSlotMs = getLatestScheduledSlot(now);
      const lastBackupMs = Number(localStorage.getItem(LAST_BACKUP_KEY) ?? 0);

      // Already backed up for or after the most recent 6:00 PM window
      if (lastBackupMs >= latestSlotMs) return;

      isRunningRef.current = true;
      try {
        const { totalRows } = await exportFullBackupJson("Lotaxy_AutoBackup");
        localStorage.setItem(LAST_BACKUP_KEY, String(Date.now()));
        await pruneOldBackups();
        addToast(`Auto-backup complete (${totalRows} records saved).`);
      } catch (err) {
        console.error("Auto-backup failed:", err);
      } finally {
        isRunningRef.current = false;
      }
    };

    // 1. Run 3 seconds after app opens (catches any missed 6:00 PM backup without slowing startup)
    const startupTimer = setTimeout(checkAndRunBackup, 3000);

    // 2. Check every 60 seconds while the app stays open (catches 6:00 PM live)
    const interval = setInterval(checkAndRunBackup, 60_000);

    return () => {
      clearTimeout(startupTimer);
      clearInterval(interval);
    };
  }, [addToast]);
}
