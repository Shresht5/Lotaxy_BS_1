import { useRef, useState } from "react";
import {
  exportFullBackupJson,
  importFullBackupJson,
} from "../../utils/sql/backupJson";
import { useToast } from "../../store/ToastContext";

export function FullBackupButtons({ onRestored }: { onRestored?: () => void }) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const { addToast } = useToast();

  const handleBackup = async () => {
    setBusy(true);
    try {
      const { totalRows } = await exportFullBackupJson();
      addToast(`Backed up ${totalRows} total records to: User Document folder`);
    } catch (err) {
      console.error("Backup failed:", err);
      addToast("Failed to create backup file.");
    } finally {
      setBusy(false);
    }
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setBusy(true);
    try {
      const { totalRows, tableCount } = await importFullBackupJson(file);
      addToast(`Restored ${totalRows} records across ${tableCount} tables.`);
      onRestored?.();
      window.location.reload();
    } catch (err: any) {
      console.error("Restore failed:", err);
      addToast("Failed to restore backup file.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleRestoreFile}
        className="hidden"
      />

      <button
        type="button"
        disabled={busy}
        onClick={handleBackup}
        className="cursor-pointer rounded-md bg-[var(--colour-purple)] px-3 py-1.5 text-xs font-medium text-white transition hover:opacity-90 disabled:opacity-50"
      >
        {busy ? "Working..." : "Backup"}
      </button>

      <button
        type="button"
        disabled={busy}
        onClick={() => fileInputRef.current?.click()}
        className="cursor-pointer rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-xs font-medium transition hover:border-[var(--colour-purple)] disabled:opacity-50"
      >
        Restore Backup
      </button>
    </div>
  );
}
