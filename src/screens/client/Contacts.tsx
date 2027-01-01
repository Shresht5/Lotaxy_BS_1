import { useCallback, useEffect, useState } from "react";
import { Party } from "../../global/type/sql";
import { searchTable } from "../../utils/sql/select";
import { usePopup } from "../../store/PopupContext";
import { ScreenHeader } from "../../component/Screen/ScreenHeader";
import { PartyForm, PartyInfo } from "../../screens/tabs/forms/PartyForm";
import { PaginationFooter } from "../../component/PaginationFooter";

const PAGE_SIZE = 20;

export function Contacts({
  onNavigate,
  activeScreen = "Client",
  activeSubScreen = "Contacts",
}: {
  onNavigate?: (screenName: string, subScreenName?: string) => void;
  activeScreen?: string;
  activeSubScreen?: string;
}) {
  const { openPopup, closePopup, closeAllPopups } = usePopup();

  const [parties, setParties] = useState<Party[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<Party["party_type"] | "">("");
  const [page, setPage] = useState(1);
  const [maxKnownPage, setMaxKnownPage] = useState(1);

  const loadParties = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await searchTable<Party>("parties", {
        query: searchQuery,
        filters: typeFilter ? { party_type: typeFilter } : undefined,
        offset: (page - 1) * PAGE_SIZE,
        limit: PAGE_SIZE, // Strictly <= 20
      });

      setParties(rows);

      if (rows.length === PAGE_SIZE) {
        setMaxKnownPage((prev) => Math.max(prev, page + 1));
      } else {
        setMaxKnownPage(page);
      }
    } finally {
      setLoading(false);
    }
  }, [searchQuery, typeFilter, page]);

  useEffect(() => {
    loadParties();
  }, [loadParties]);

  // Layer 1: Add Party
  const openAddPopup = () => {
    openPopup(
      "Add Party",
      <PartyForm
        onSaved={() => {
          closePopup();
          setPage(1);
          setMaxKnownPage(1);
          loadParties();
        }}
      />,
    );
  };

  // Layer 2: Edit Party (stacks over Info popup)
  const openEditPopup = (party: Party) => {
    openPopup(
      `Edit Party • ${party.name}`,
      <PartyForm
        initialData={party}
        onSaved={() => {
          closeAllPopups();
          loadParties();
        }}
      />,
    );
  };

  // Layer 1: View Party Info + Edit / Delete
  const openInfoPopup = async (partyId: number) => {
    const rows = await searchTable<Party>("parties", {
      filters: { party_id: partyId },
      limit: 1,
    });
    const fresh = rows[0];
    if (!fresh) return;

    openPopup(
      `Party Info • ${fresh.name}`,
      <PartyInfo
        data={fresh}
        onEdit={() => openEditPopup(fresh)}
        onDeleted={() => {
          closePopup();
          loadParties();
        }}
      />,
    );
  };

  return (
    <div className="flex h-full flex-col gap-4 p-4 text-[var(--colour-front-1)]">
      {/* Screen Header with + Add Party action */}
      <ScreenHeader
        onNavigate={onNavigate}
        activeScreen={activeScreen}
        activeSubScreen={activeSubScreen}
      >
        <button
          type="button"
          onClick={openAddPopup}
          className="cursor-pointer rounded-md bg-[var(--colour-purple)] px-4 py-1.5 text-sm font-medium text-white transition hover:opacity-90"
        >
          + Add Party
        </button>
      </ScreenHeader>

      {/* Search & Type Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setPage(1);
            setMaxKnownPage(1);
          }}
          placeholder="Search name, company, GSTIN, phone, or email..."
          className="min-w-[240px] flex-1 rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-sm outline-none focus:border-[var(--colour-purple)]"
        />

        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value as Party["party_type"] | "");
            setPage(1);
            setMaxKnownPage(1);
          }}
          className="rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-sm outline-none focus:border-[var(--colour-purple)]"
        >
          <option value="">All Types</option>
          <option value="CUSTOMER">Customer</option>
          <option value="VENDOR">Vendor</option>
          <option value="BOTH">Both</option>
        </select>
      </div>

      {/* Contacts Table (Strictly <= 20 rows) */}
      <div className="flex-1 overflow-auto rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-1)]">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="sticky top-0 border-b border-[var(--colour-back-2)] bg-[var(--colour-back-1)] text-xs uppercase text-[var(--colour-front-2)]">
            <tr>
              <th className="px-4 py-2.5">Name / Company</th>
              <th className="px-4 py-2.5">Type</th>
              <th className="px-4 py-2.5">Phone</th>
              <th className="px-4 py-2.5">Email</th>
              <th className="px-4 py-2.5">GSTIN</th>
              <th className="px-4 py-2.5 text-right">Credit</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--colour-back-2)]">
            {loading ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-[var(--colour-front-2)]"
                >
                  Loading...
                </td>
              </tr>
            ) : parties.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-[var(--colour-front-2)]"
                >
                  No contacts found.
                </td>
              </tr>
            ) : (
              parties.map((party) => (
                <tr
                  key={party.party_id}
                  onClick={() => openInfoPopup(party.party_id)}
                  className="cursor-pointer transition hover:bg-[var(--colour-purple)]/10"
                >
                  <td className="px-4 py-2.5">
                    <div className="font-medium">{party.name}</div>
                    {party.company_name && (
                      <div className="text-xs text-[var(--colour-front-2)]">
                        {party.company_name}
                      </div>
                    )}
                  </td>

                  <td className="px-4 py-2.5">
                    <span className="rounded-full border border-[var(--colour-back-2)] px-2 py-0.5 text-xs font-medium text-[var(--colour-purple)]">
                      {party.party_type}
                    </span>
                  </td>

                  <td className="px-4 py-2.5">{party.phone || "—"}</td>

                  <td className="px-4 py-2.5 text-[var(--colour-front-2)]">
                    {party.email || "—"}
                  </td>

                  <td className="px-4 py-2.5 font-mono text-xs">
                    {party.gstin || "—"}
                  </td>

                  <td className="px-4 py-2.5 text-right font-medium">
                    ₹{(party.credit ?? 0).toFixed(2)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <PaginationFooter
        page={page}
        pageSize={PAGE_SIZE}
        itemCount={parties.length}
        maxKnownPage={maxKnownPage}
        loading={loading}
        onPageChange={setPage}
      />
    </div>
  );
}
