import React, { useEffect, useState } from "react";
import Database from "@tauri-apps/plugin-sql";
import { ScreenHeader } from "../../component/ScreenHeader";
import { usePopup } from "../../store/PopupContext";
import { useToast } from "../../store/ToastContext";

export type PartyType = "CUSTOMER" | "VENDOR" | "BOTH";

export interface Party {
  id: number;
  party_type: PartyType;
  name: string;
  company_name: string;
  gstin: string;
  phone: string;
  email: string;
  billing_address: string;
  credit_limit: number;
  created_at?: string;
}

const PARTY_BADGE_STYLES: Record<PartyType, string> = {
  CUSTOMER:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  VENDOR:
    "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  BOTH: "border-[var(--colour-purple)]/40 bg-[var(--colour-purple)]/10 text-[var(--colour-purple)]",
};

const PARTY_LABELS: Record<PartyType, string> = {
  CUSTOMER: "Customer",
  VENDOR: "Vendor",
  BOTH: "Customer & Vendor",
};

export const Contacts = ({
  onNavigate,
  activeScreen,
  activeSubScreen,
}: {
  onNavigate?: (screenName: string, subScreenName?: string) => void;
  activeScreen: string;
  activeSubScreen: string;
}) => {
  const { openPopup, closePopup } = usePopup();
  const { addToast } = useToast();

  const [parties, setParties] = useState<Party[]>([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"ALL" | PartyType>("ALL");
  const [loading, setLoading] = useState(true);

  const loadParties = async () => {
    try {
      setLoading(true);
      const db = await Database.load("sqlite:lotaxy.db");
      const rows = await db.select<Party[]>(
        "SELECT * FROM parties ORDER BY id DESC",
      );
      setParties(rows);
    } catch {
      addToast("Failed to load parties");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadParties();
  }, []);

  const handleDelete = async (party: Party) => {
    try {
      const db = await Database.load("sqlite:lotaxy.db");
      await db.execute("DELETE FROM parties WHERE id = $1", [party.id]);
      addToast(`Deleted ${party.name}`);
      closePopup();
      loadParties();
    } catch {
      addToast("Failed to delete party");
    }
  };

  const openAddPopup = () => {
    openPopup(
      "Add New Party",
      <PartyForm
        defaultType={typeFilter !== "ALL" ? typeFilter : "CUSTOMER"}
        onSaved={() => {
          closePopup();
          loadParties();
        }}
      />,
    );
  };

  const openEditPopup = (party: Party) => {
    openPopup(
      `Edit Party • ${party.name}`,
      <PartyForm
        initialData={party}
        onSaved={() => {
          closePopup();
          loadParties();
        }}
      />,
    );
  };

  const openInfoPopup = (party: Party) => {
    openPopup(
      "Party Details",
      <PartyInfo
        party={party}
        onEdit={() => openEditPopup(party)}
        onDelete={() => handleDelete(party)}
      />,
    );
  };

  const filtered = parties.filter((p) => {
    const matchesType =
      typeFilter === "ALL" ||
      p.party_type === typeFilter ||
      p.party_type === "BOTH";

    const q = search.toLowerCase();
    const matchesSearch =
      p.name.toLowerCase().includes(q) ||
      (p.company_name || "").toLowerCase().includes(q) ||
      (p.phone || "").includes(q) ||
      (p.email || "").toLowerCase().includes(q) ||
      (p.gstin || "").toLowerCase().includes(q);

    return matchesType && matchesSearch;
  });

  return (
    <div className="flex flex-col gap-4 text-[var(--colour-front-1)]">
      <ScreenHeader
        onNavigate={onNavigate}
        activeScreen={activeScreen}
        activeSubScreen={activeSubScreen}
      >
        <button
          onClick={openAddPopup}
          className="rounded-md bg-[var(--colour-purple)] px-3 py-1.5 text-xs font-medium text-white shadow-[0_0_10px_-2px_var(--colour-purple)] transition hover:opacity-90"
        >
          + Add Party
        </button>
      </ScreenHeader>

      {/* Filter Tabs, Search & Summary Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] p-0.5 text-[11px]">
            {(["ALL", "CUSTOMER", "VENDOR", "BOTH"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setTypeFilter(tab)}
                className={`rounded px-2.5 py-1 font-medium transition ${
                  typeFilter === tab
                    ? "bg-[var(--colour-purple)] text-white"
                    : "text-[var(--colour-front-2)] hover:text-[var(--colour-front-1)]"
                }`}
              >
                {tab === "ALL"
                  ? "All"
                  : tab === "BOTH"
                    ? "Both"
                    : `${PARTY_LABELS[tab]}s`}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, company, phone, email, or GSTIN..."
            className="w-64 rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-xs outline-none focus:border-[var(--colour-purple)] sm:w-72"
          />
        </div>

        <span className="text-[11px] text-[var(--colour-front-2)]">
          Showing{" "}
          <strong className="text-[var(--colour-front-1)]">
            {filtered.length}
          </strong>{" "}
          of {parties.length} parties
        </span>
      </div>

      {/* Parties Table */}
      <div className="overflow-x-auto rounded-lg border border-[var(--colour-back-2)]">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--colour-back-2)] bg-[var(--colour-back-2)]/30 text-[11px] text-[var(--colour-front-2)]">
              <th className="px-3 py-2.5 font-medium">Party / Company</th>
              <th className="px-3 py-2.5 font-medium">Type</th>
              <th className="px-3 py-2.5 font-medium">Phone & Email</th>
              <th className="px-3 py-2.5 font-medium">GSTIN</th>
              <th className="px-3 py-2.5 text-right font-medium">
                Credit Limit
              </th>
              <th className="px-3 py-2.5 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--colour-back-2)]/60">
            {loading ? (
              <tr>
                <td
                  colSpan={6}
                  className="py-8 text-center text-[var(--colour-front-2)]"
                >
                  Loading parties...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="py-8 text-center text-[var(--colour-front-2)]"
                >
                  No parties found. Click "+ Add Party" to create one.
                </td>
              </tr>
            ) : (
              filtered.map((item) => {
                const pType = (item.party_type || "CUSTOMER") as PartyType;
                return (
                  <tr
                    key={item.id}
                    onClick={() => openInfoPopup(item)}
                    className="cursor-pointer transition hover:bg-[var(--colour-back-2)]/25"
                  >
                    <td className="px-3 py-2.5">
                      <div className="font-semibold">{item.name}</div>
                      {item.company_name && (
                        <div className="text-[11px] text-[var(--colour-front-2)]">
                          {item.company_name}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`inline-block rounded border px-2 py-0.5 text-[10px] font-medium ${PARTY_BADGE_STYLES[pType]}`}
                      >
                        {PARTY_LABELS[pType]}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <div>{item.phone || "—"}</div>
                      <div className="text-[11px] text-[var(--colour-front-2)]">
                        {item.email || "—"}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px]">
                      {item.gstin || "—"}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      ₹ {Number(item.credit_limit || 0).toLocaleString("en-IN")}
                    </td>
                    <td
                      onClick={(e) => e.stopPropagation()}
                      className="px-3 py-2.5 text-right"
                    >
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => openInfoPopup(item)}
                          className="rounded border border-[var(--colour-back-2)] px-2 py-1 text-[11px] transition hover:border-[var(--colour-purple)] hover:text-[var(--colour-purple)]"
                        >
                          Info
                        </button>
                        <button
                          onClick={() => openEditPopup(item)}
                          className="rounded border border-[var(--colour-back-2)] px-2 py-1 text-[11px] transition hover:border-[var(--colour-purple)] hover:text-[var(--colour-purple)]"
                        >
                          Update
                        </button>
                        <button
                          onClick={() => handleDelete(item)}
                          className="rounded border border-[var(--colour-red)]/30 px-2 py-1 text-[11px] text-[var(--colour-red)] transition hover:bg-[var(--colour-red)]/10"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// --- ADD & UPDATE FORM ---
function PartyForm({
  initialData,
  defaultType = "CUSTOMER",
  onSaved,
}: {
  initialData?: Party;
  defaultType?: PartyType;
  onSaved: () => void;
}) {
  const { addToast } = useToast();
  const isEdit = !!initialData;

  const [form, setForm] = useState({
    party_type: (initialData?.party_type ?? defaultType) as PartyType,
    name: initialData?.name ?? "",
    company_name: initialData?.company_name ?? "",
    gstin: initialData?.gstin ?? "",
    phone: initialData?.phone ?? "",
    email: initialData?.email ?? "",
    billing_address: initialData?.billing_address ?? "",
    credit_limit: String(initialData?.credit_limit ?? 0),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      addToast("Party name is required");
      return;
    }

    try {
      const db = await Database.load("sqlite:lotaxy.db");

      if (isEdit && initialData) {
        await db.execute(
          `UPDATE parties
           SET party_type = $1, name = $2, company_name = $3, gstin = $4, phone = $5, email = $6, billing_address = $7, credit_limit = $8
           WHERE id = $9`,
          [
            form.party_type,
            form.name.trim(),
            form.company_name.trim(),
            form.gstin.trim().toUpperCase(),
            form.phone.trim(),
            form.email.trim(),
            form.billing_address.trim(),
            Number(form.credit_limit) || 0,
            initialData.id,
          ],
        );
        addToast("Party updated!");
      } else {
        await db.execute(
          `INSERT INTO parties (party_type, name, company_name, gstin, phone, email, billing_address, credit_limit)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            form.party_type,
            form.name.trim(),
            form.company_name.trim(),
            form.gstin.trim().toUpperCase(),
            form.phone.trim(),
            form.email.trim(),
            form.billing_address.trim(),
            Number(form.credit_limit) || 0,
          ],
        );
        addToast("Party added!");
      }

      onSaved();
    } catch (err) {
      console.error("SQLite Insert Error:", err);
      addToast(isEdit ? "Failed to update party" : "Failed to add party");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 text-xs">
      {/* Party Type Selector */}
      <div>
        <label className="mb-1 block text-[11px] text-[var(--colour-front-2)]">
          Party Type *
        </label>
        <div className="grid grid-cols-3 gap-2">
          {(["CUSTOMER", "VENDOR", "BOTH"] as PartyType[]).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setForm({ ...form, party_type: type })}
              className={`rounded border px-2.5 py-1.5 text-center font-medium transition ${
                form.party_type === type
                  ? "border-[var(--colour-purple)] bg-[var(--colour-purple)]/15 text-[var(--colour-purple)]"
                  : "border-[var(--colour-back-2)] text-[var(--colour-front-2)] hover:border-[var(--colour-front-2)]"
              }`}
            >
              {PARTY_LABELS[type]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-[11px] text-[var(--colour-front-2)]">
            Party Name *
          </label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded border border-[var(--colour-back-2)] bg-transparent px-2.5 py-1.5 outline-none focus:border-[var(--colour-purple)]"
          />
        </div>

        <div>
          <label className="mb-1 block text-[11px] text-[var(--colour-front-2)]">
            Company Name
          </label>
          <input
            value={form.company_name}
            onChange={(e) => setForm({ ...form, company_name: e.target.value })}
            className="w-full rounded border border-[var(--colour-back-2)] bg-transparent px-2.5 py-1.5 outline-none focus:border-[var(--colour-purple)]"
          />
        </div>

        <div>
          <label className="mb-1 block text-[11px] text-[var(--colour-front-2)]">
            Phone
          </label>
          <input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full rounded border border-[var(--colour-back-2)] bg-transparent px-2.5 py-1.5 outline-none focus:border-[var(--colour-purple)]"
          />
        </div>

        <div>
          <label className="mb-1 block text-[11px] text-[var(--colour-front-2)]">
            Email
          </label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded border border-[var(--colour-back-2)] bg-transparent px-2.5 py-1.5 outline-none focus:border-[var(--colour-purple)]"
          />
        </div>

        <div>
          <label className="mb-1 block text-[11px] text-[var(--colour-front-2)]">
            GSTIN
          </label>
          <input
            value={form.gstin}
            onChange={(e) => setForm({ ...form, gstin: e.target.value })}
            placeholder="23AAAAA0000A1Z5"
            className="w-full rounded border border-[var(--colour-back-2)] bg-transparent px-2.5 py-1.5 font-mono uppercase outline-none focus:border-[var(--colour-purple)]"
          />
        </div>

        <div>
          <label className="mb-1 block text-[11px] text-[var(--colour-front-2)]">
            Credit Limit (₹)
          </label>
          <input
            type="number"
            value={form.credit_limit}
            onChange={(e) => setForm({ ...form, credit_limit: e.target.value })}
            className="w-full rounded border border-[var(--colour-back-2)] bg-transparent px-2.5 py-1.5 outline-none focus:border-[var(--colour-purple)]"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-[11px] text-[var(--colour-front-2)]">
          Billing Address
        </label>
        <textarea
          rows={2}
          value={form.billing_address}
          onChange={(e) =>
            setForm({ ...form, billing_address: e.target.value })
          }
          className="w-full rounded border border-[var(--colour-back-2)] bg-transparent px-2.5 py-1.5 outline-none focus:border-[var(--colour-purple)]"
        />
      </div>

      <button
        type="submit"
        className="mt-2 ml-auto rounded-md bg-[var(--colour-purple)] px-4 py-1.5 font-medium text-white transition hover:opacity-90"
      >
        {isEdit ? "Update Party" : "Save Party"}
      </button>
    </form>
  );
}

// --- PARTY INFO VIEW ---
function PartyInfo({
  party,
  onEdit,
  onDelete,
}: {
  party: Party;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const pType = (party.party_type || "CUSTOMER") as PartyType;

  return (
    <div className="flex flex-col gap-4 text-xs">
      <div className="flex items-start justify-between border-b border-[var(--colour-back-2)] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-[var(--colour-front-1)]">
              {party.name}
            </h3>
            <span
              className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${PARTY_BADGE_STYLES[pType]}`}
            >
              {PARTY_LABELS[pType]}
            </span>
          </div>
          <p className="text-[11px] text-[var(--colour-front-2)]">
            {party.company_name || `Individual ${PARTY_LABELS[pType]}`} • ID #
            {party.id}
          </p>
        </div>

        <span className="rounded border border-[var(--colour-purple)]/40 bg-[var(--colour-purple)]/10 px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--colour-purple)]">
          {party.gstin || "No GSTIN"}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-2)]/20 p-3">
        <div>
          <span className="block text-[10px] text-[var(--colour-front-2)]">
            Phone
          </span>
          <span className="font-medium">{party.phone || "—"}</span>
        </div>

        <div>
          <span className="block text-[10px] text-[var(--colour-front-2)]">
            Email
          </span>
          <span className="font-medium">{party.email || "—"}</span>
        </div>

        <div>
          <span className="block text-[10px] text-[var(--colour-front-2)]">
            Credit Limit
          </span>
          <span className="font-semibold text-[var(--colour-purple)]">
            ₹ {Number(party.credit_limit || 0).toLocaleString("en-IN")}
          </span>
        </div>

        <div>
          <span className="block text-[10px] text-[var(--colour-front-2)]">
            Added On
          </span>
          <span className="font-medium">{party.created_at || "—"}</span>
        </div>

        <div className="col-span-2">
          <span className="block text-[10px] text-[var(--colour-front-2)]">
            Billing Address
          </span>
          <span className="font-medium">{party.billing_address || "—"}</span>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <button
          onClick={onDelete}
          className="rounded-md border border-[var(--colour-red)]/40 px-3 py-1.5 font-medium text-[var(--colour-red)] transition hover:bg-[var(--colour-red)]/10"
        >
          Delete
        </button>
        <button
          onClick={onEdit}
          className="rounded-md bg-[var(--colour-purple)] px-3.5 py-1.5 font-medium text-white transition hover:opacity-90"
        >
          Update Info
        </button>
      </div>
    </div>
  );
}
