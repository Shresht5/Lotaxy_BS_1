import { useCallback, useEffect, useState } from "react";
import { documentDir } from "@tauri-apps/api/path";
import { openPath } from "@tauri-apps/plugin-opener";
import { getDb } from "../utils/sql/db";
import { ScreenHeader } from "../component/ScreenHeader";
import { ExportCSVButton } from "../component/Button/ExportCSVButton";
import { ImportCSVButton } from "../component/Button/ImportCSVButton";
import { FullBackupButtons } from "../component/Button/FullBackupButtons";

const SETTINGS_STORAGE_KEY = "erp_app_settings_v1";

export interface AppSettings {
  companyName: string;
  gstin: string;
  pan: string;
  phone: string;
  email: string;
  address: string;
  defaultState: string;
  invoicePrefix: string;
  piPrefix: string;
  defaultTaxRate: number;
  defaultReorderLevel: number;
  invoiceTerms: string;
}

const DEFAULT_SETTINGS: AppSettings = {
  companyName: "",
  gstin: "",
  pan: "",
  phone: "",
  email: "",
  address: "Bhopal, Madhya Pradesh",
  defaultState: "Madhya Pradesh (23)",
  invoicePrefix: "INV-2026-",
  piPrefix: "PI-2026-",
  defaultTaxRate: 18,
  defaultReorderLevel: 10,
  invoiceTerms:
    "1. Goods once sold will not be taken back.\n2. Subject to local jurisdiction.",
};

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
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      return saved
        ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) }
        : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [savedBanner, setSavedBanner] = useState(false);
  const [tableCounts, setTableCounts] = useState<Record<string, number>>({});
  const [loadingCounts, setLoadingCounts] = useState(true);
  const [confirmReset, setConfirmReset] = useState(false);
  const [clearingDb, setClearingDb] = useState(false);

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

  const handleChange = <K extends keyof AppSettings>(
    key: K,
    value: AppSettings[K],
  ) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setSavedBanner(false);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  const handleOpenDocumentsFolder = async () => {
    try {
      const docs = await documentDir();
      await openPath(docs);
    } catch (err) {
      console.error("Failed to open Documents folder:", err);
    }
  };

  const handleClearAllRecords = async () => {
    setClearingDb(true);
    try {
      const db = await getDb();
      for (const t of ALL_TABLES) {
        await db.execute(`DELETE FROM ${t.key}`);
      }
      setConfirmReset(false);
      await loadTableCounts();
    } finally {
      setClearingDb(false);
    }
  };

  const totalRecords = Object.values(tableCounts).reduce((a, b) => a + b, 0);

  const inputClass =
    "w-full rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-sm text-[var(--colour-front-1)] outline-none focus:border-[var(--colour-purple)]";

  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto p-4 text-[var(--colour-front-1)]">
      {/* Header */}
      <ScreenHeader
        onNavigate={onNavigate}
        activeScreen={activeScreen}
        activeSubScreen={activeSubScreen}
      >
        <div className="flex items-center gap-2">
          <ExportCSVButton />
        </div>
      </ScreenHeader>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* LEFT COLUMN (7 cols): Business Profile & Billing Defaults */}
        <form onSubmit={handleSaveSettings} className="space-y-5 lg:col-span-7">
          {/* Section 1: Business & GST Identity */}
          <div className="space-y-4 rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] p-4">
            <div className="border-b border-[var(--colour-back-2)] pb-2">
              <h3 className="text-xs font-semibold uppercase text-[var(--colour-purple)]">
                Business &amp; Tax Profile
              </h3>
              <p className="text-xs text-[var(--colour-front-2)]">
                Used as sender details on tax invoices, quotations, and exports
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-[var(--colour-front-2)]">
                  Company / Trade Name
                </label>
                <input
                  type="text"
                  value={settings.companyName}
                  onChange={(e) => handleChange("companyName", e.target.value)}
                  placeholder="e.g., Narmada Enterprises Pvt Ltd"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-[var(--colour-front-2)]">
                  GSTIN
                </label>
                <input
                  type="text"
                  value={settings.gstin}
                  onChange={(e) =>
                    handleChange("gstin", e.target.value.toUpperCase())
                  }
                  placeholder="23AAAAA0000A1Z5"
                  className={`${inputClass} font-mono`}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-[var(--colour-front-2)]">
                  PAN Number
                </label>
                <input
                  type="text"
                  value={settings.pan}
                  onChange={(e) =>
                    handleChange("pan", e.target.value.toUpperCase())
                  }
                  placeholder="AAAAA0000A"
                  className={`${inputClass} font-mono`}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-[var(--colour-front-2)]">
                  Home State &amp; Code
                </label>
                <input
                  type="text"
                  value={settings.defaultState}
                  onChange={(e) => handleChange("defaultState", e.target.value)}
                  placeholder="Madhya Pradesh (23)"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-[var(--colour-front-2)]">
                  Business Phone
                </label>
                <input
                  type="text"
                  value={settings.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  placeholder="+91 98765 43210"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-[var(--colour-front-2)]">
                  Business Email
                </label>
                <input
                  type="email"
                  value={settings.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  placeholder="billing@company.in"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-[var(--colour-front-2)]">
                  Registered Address
                </label>
                <textarea
                  rows={2}
                  value={settings.address}
                  onChange={(e) => handleChange("address", e.target.value)}
                  placeholder="Full office or warehouse address..."
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Section 2: Billing & Inventory Defaults */}
          <div className="space-y-4 rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] p-4">
            <div className="border-b border-[var(--colour-back-2)] pb-2">
              <h3 className="text-xs font-semibold uppercase text-[var(--colour-purple)]">
                Billing &amp; Inventory Preferences
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-[var(--colour-front-2)]">
                  Invoice Number Prefix
                </label>
                <input
                  type="text"
                  value={settings.invoicePrefix}
                  onChange={(e) =>
                    handleChange("invoicePrefix", e.target.value)
                  }
                  className={`${inputClass} font-mono`}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-[var(--colour-front-2)]">
                  Proforma (PI) Prefix
                </label>
                <input
                  type="text"
                  value={settings.piPrefix}
                  onChange={(e) => handleChange("piPrefix", e.target.value)}
                  className={`${inputClass} font-mono`}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-[var(--colour-front-2)]">
                  Default GST Rate (%)
                </label>
                <select
                  value={settings.defaultTaxRate}
                  onChange={(e) =>
                    handleChange("defaultTaxRate", Number(e.target.value))
                  }
                  className={inputClass}
                >
                  <option value={0}>0% (Exempt)</option>
                  <option value={5}>5% GST</option>
                  <option value={12}>12% GST</option>
                  <option value={18}>18% GST</option>
                  <option value={28}>28% GST</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-[var(--colour-front-2)]">
                  Default Low-Stock Alert Level
                </label>
                <input
                  type="number"
                  min={0}
                  value={settings.defaultReorderLevel}
                  onChange={(e) =>
                    handleChange("defaultReorderLevel", Number(e.target.value))
                  }
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-[var(--colour-front-2)]">
                  Default Terms &amp; Conditions
                </label>
                <textarea
                  rows={2}
                  value={settings.invoiceTerms}
                  onChange={(e) => handleChange("invoiceTerms", e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Save Preferences Bar */}
          <div className="flex items-center justify-between">
            {savedBanner ? (
              <span className="text-xs font-medium text-emerald-400">
                ✓ Preferences saved locally
              </span>
            ) : (
              <span className="text-xs text-[var(--colour-front-2)]">
                Stored locally on this machine
              </span>
            )}

            <button
              type="submit"
              className="cursor-pointer rounded-md bg-[var(--colour-purple)] px-5 py-1.5 text-sm font-medium text-white transition hover:opacity-90"
            >
              Save Preferences
            </button>
          </div>
        </form>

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
                onClick={loadTableCounts}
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

          {/* Section 4: Danger Zone */}
          <div className="space-y-3 rounded-lg border border-rose-500/30 bg-[var(--colour-back-1)] p-4">
            <div>
              <h3 className="text-xs font-semibold uppercase text-rose-400">
                Danger Zone
              </h3>
              <p className="mt-0.5 text-xs text-[var(--colour-front-2)]">
                Permanently delete all rows from every table. Export a CSV
                backup before clearing.
              </p>
            </div>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="cursor-pointer rounded-md border border-rose-500/40 px-3 py-1.5 text-xs font-medium text-rose-400 transition hover:bg-rose-500/10"
              >
                Clear All Database Records
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={clearingDb}
                  onClick={handleClearAllRecords}
                  className="cursor-pointer rounded-md bg-rose-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-rose-700 disabled:opacity-50"
                >
                  {clearingDb ? "Clearing..." : "Yes, Delete Everything"}
                </button>

                <button
                  type="button"
                  disabled={clearingDb}
                  onClick={() => setConfirmReset(false)}
                  className="cursor-pointer rounded-md border border-[var(--colour-back-2)] px-3 py-1.5 text-xs text-[var(--colour-front-2)]"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
