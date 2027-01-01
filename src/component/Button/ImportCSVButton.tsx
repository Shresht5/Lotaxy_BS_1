import { useRef, useState } from "react";
import { importCsvFilesToDatabase } from "../../utils/sql/importCSV";
import { useToast } from "../../store/ToastContext";

export function ImportCSVButton({ onImported }: { onImported?: () => void }) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [importing, setImporting] = useState(false);
  const { addToast } = useToast();

  const handleFilesSelected = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setImporting(true);
    try {
      const { importedTables } = await importCsvFilesToDatabase(files);
      const totalRows = importedTables.reduce((sum, t) => sum + t.count, 0);
      addToast(
        `Restored ${totalRows} records across ${importedTables.length} table(s).`,
      );
      onImported?.();
    } catch (err: any) {
      console.error("CSV Import failed:", err);
      addToast("Failed to import CSV files.");
    } finally {
      setImporting(false);
      e.target.value = ""; // Reset input so the same files can be re-selected if needed
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        multiple
        onChange={handleFilesSelected}
        className="hidden"
      />

      <button
        type="button"
        disabled={importing}
        onClick={() => inputRef.current?.click()}
        className="cursor-pointer rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-xs font-medium transition hover:border-[var(--colour-purple)] disabled:opacity-50"
      >
        {importing ? "Importing..." : "Import CSV"}
      </button>
    </>
  );
}
