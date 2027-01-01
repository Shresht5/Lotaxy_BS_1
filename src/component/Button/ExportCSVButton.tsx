import { useState } from "react";
import { exportDatabaseToCsv } from "../../utils/sql/exportCSV";
import { useToast } from "../../store/ToastContext";

export function ExportCSVButton() {
  const [exporting, setExporting] = useState(false);
  const { addToast } = useToast();

  const handleExport = async () => {
    setExporting(true);
    try {
      const { folderPath, exportedTables } = await exportDatabaseToCsv();
      const totalRows = exportedTables.reduce((sum, t) => sum + t.count, 0);
      addToast(
        `Exported ${totalRows} records across ${exportedTables.length} CSV files to:\n${folderPath}`,
      );
    } catch (err) {
      console.error("CSV Export failed:", err);
      addToast("Failed to export database to CSV.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <button
      type="button"
      disabled={exporting}
      onClick={handleExport}
      className="cursor-pointer rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-xs font-medium transition hover:border-[var(--colour-purple)] disabled:opacity-50"
    >
      {exporting ? "Exporting..." : "Export DB (CSV)"}
    </button>
  );
}
