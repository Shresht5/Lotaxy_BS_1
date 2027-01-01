import { useCallback, useEffect, useState } from "react";
import { documentDir } from "@tauri-apps/api/path";
import { openPath } from "@tauri-apps/plugin-opener";
import { getDb } from "../utils/sql/db";
import { ScreenHeader } from "../component/Screen/ScreenHeader";
import { ExportCSVButton } from "../component/Button/ExportCSVButton";
import { ImportCSVButton } from "../component/Button/ImportCSVButton";
import { FullBackupButtons } from "../component/Button/FullBackupButtons";
import { LocalData } from "../component/Sections/LocalData";
import { useToast } from "../store/ToastContext";
import Footer from "../component/Footer";

const ALL_TABLES = [
  { key: "parties", label: "Parties / Contacts" },
  { key: "partiesfu", label: "Follow-ups" },
  { key: "billings", label: "Billing Docs" },
  { key: "payments", label: "Payments" },
  { key: "products", label: "Products" },
  { key: "stockledger", label: "Stock Ledger" },
  { key: "employees", label: "Employees" },
  { key: "attendance", label: "Attendance" },
  { key: "payrolls", label: "Payrolls" },
  { key: "jobs", label: "Jobs" },
] as const;

export const Settings = ({
  onNavigate,
  activeScreen = "System",
  activeSubScreen = "Settings",
}: {
  onNavigate?: (screenName: string, subScreenName?: string) => void;
  activeScreen?: string;
  activeSubScreen?: string;
}) => {
  const [tableCounts, setTableCounts] = useState<Record<string, number>>({});
  const [loadingCounts, setLoadingCounts] = useState(true);
  const { addToast } = useToast();
  // Load live row counts from all 10 SQLite tables
  const loadTableCounts = useCallback(async () => {
    setLoadingCounts(true);
    try {
      const db = await getDb();
      const counts: Record<string, number> = {};
      for (const t of ALL_TABLES) {
        const res = await db.select<{ total: number }[]>(
          `SELECT COUNT(*) as total FROM ${t.key}`,
        );
        counts[t.key] = Number(res[0]?.total ?? 0);
      }
      setTableCounts(counts);
    } finally {
      setLoadingCounts(false);
    }
  }, []);

  useEffect(() => {
    loadTableCounts();
  }, [loadTableCounts]);

  const handleOpenDocumentsFolder = async () => {
    try {
      const docs = await documentDir();
      await openPath(docs);
    } catch (err) {
      console.error("Failed to open Documents folder:", err);
    }
  };

  const totalRecords = Object.values(tableCounts).reduce((a, b) => a + b, 0);

  return (
    <div className="flex h-full flex-col gap-5  text-[var(--colour-front-1)]">
      {/* Header */}
      <ScreenHeader
        onNavigate={onNavigate}
        activeScreen={activeScreen}
        activeSubScreen={activeSubScreen}
      >
        <div></div>
      </ScreenHeader>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <LocalData />

        {/* RIGHT COLUMN (5 cols): Database Overview, Backup & Danger Zone */}
        <div className="space-y-5 lg:col-span-5">
          {/* Section 3: Database Health & CSV Backup */}
          <div className="space-y-4 rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] p-4">
            <div className="flex items-center justify-between border-b border-[var(--colour-back-2)] pb-2">
              <div>
                <h3 className="text-xs font-semibold uppercase text-[var(--colour-purple)]">
                  SQLite Storage &amp; Backup
                </h3>
                <p className="text-xs text-[var(--colour-front-2)]">
                  Total {totalRecords} records across 10 tables
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  loadTableCounts;
                  addToast("refreshed");
                }}
                className="cursor-pointer text-xs text-[var(--colour-purple)] hover:underline"
              >
                Refresh
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {ALL_TABLES.map((t) => (
                <div
                  key={t.key}
                  className="flex items-center justify-between rounded border border-[var(--colour-back-2)] px-2.5 py-1.5"
                >
                  <span className="text-[var(--colour-front-2)]">
                    {t.label}
                  </span>
                  <span className="font-mono font-semibold">
                    {loadingCounts ? "…" : (tableCounts[t.key] ?? 0)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <ExportCSVButton />
              <ImportCSVButton onImported={loadTableCounts} />
              <FullBackupButtons onRestored={loadTableCounts} />

              <button
                type="button"
                onClick={handleOpenDocumentsFolder}
                className="cursor-pointer rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-xs font-medium transition hover:border-[var(--colour-purple)]"
              >
                Open Documents Folder
              </button>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    </div>
  );
};
