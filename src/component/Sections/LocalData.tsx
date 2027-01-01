import { useState } from "react";
import { useToast } from "../../store/ToastContext";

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

export const LocalData = () => {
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
  const { addToast } = useToast();
  const [savedBanner, setSavedBanner] = useState(false);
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
    addToast("Saved");
  };

  const inputClass =
    "w-full rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-sm text-[var(--colour-front-1)] outline-none focus:border-[var(--colour-purple)]";

  return (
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
              onChange={(e) => handleChange("invoicePrefix", e.target.value)}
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
  );
};
