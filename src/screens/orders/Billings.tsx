import { useCallback, useEffect, useState } from "react";
import { Billing } from "../../global/type/sql";
import { searchTable } from "../../utils/sql/select";
import { usePopup } from "../../store/PopupContext";
import { ScreenHeader } from "../../component/Screen/ScreenHeader";
import { PaginationFooter } from "../../component/PaginationFooter";
import { BillingForm, BillingInfo } from "../../screens/tabs/forms/BillingForm";

const PAGE_SIZE = 20;

export function Billings({
  onNavigate,
  activeScreen = "Sales",
  activeSubScreen = "Billing",
}: {
  onNavigate?: (screenName: string, subScreenName?: string) => void;
  activeScreen?: string;
  activeSubScreen?: string;
}) {
  const { openPopup, closePopup, closeAllPopups } = usePopup();

  const [billings, setBillings] = useState<Billing[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [maxKnownPage, setMaxKnownPage] = useState(1);

  const loadBillings = useCallback(async () => {
    setLoading(true);
    try {
      const filters: Partial<Billing> = {};
      if (typeFilter) filters.document_type = typeFilter;
      if (statusFilter) filters.status = statusFilter;

      const rows = await searchTable<Billing>("billings", {
        query: searchQuery,
        filters: Object.keys(filters).length > 0 ? filters : undefined,
        offset: (page - 1) * PAGE_SIZE,
        limit: PAGE_SIZE, // Strictly <= 20
      });

      setBillings(rows);

      if (rows.length === PAGE_SIZE) {
        setMaxKnownPage((prev) => Math.max(prev, page + 1));
      } else {
        setMaxKnownPage(page);
      }
    } finally {
      setLoading(false);
    }
  }, [searchQuery, typeFilter, statusFilter, page]);

  useEffect(() => {
    loadBillings();
  }, [loadBillings]);

  // Layer 1: Create Billing Document
  const openAddPopup = () => {
    openPopup(
      "New Document",
      <BillingForm
        onSaved={() => {
          closePopup();
          setPage(1);
          setMaxKnownPage(1);
          loadBillings();
        }}
      />,
    );
  };

  // Layer 2: Edit Billing Document (stacks over Info popup)
  const openEditPopup = (doc: Billing) => {
    openPopup(
      `Edit ${doc.document_type} • ${doc.document_number}`,
      <BillingForm
        initialData={doc}
        onSaved={() => {
          closeAllPopups();
          loadBillings();
        }}
      />,
    );
  };

  // Layer 1: View Document Info + Edit / Delete
  const openInfoPopup = async (documentId: number) => {
    const rows = await searchTable<Billing>("billings", {
      filters: { document_id: documentId },
      limit: 1,
    });
    const fresh = rows[0];
    if (!fresh) return;

    openPopup(
      `${fresh.document_type} Info • ${fresh.document_number}`,
      <BillingInfo
        data={fresh}
        onEdit={() => openEditPopup(fresh)}
        onDeleted={() => {
          closePopup();
          loadBillings();
        }}
      />,
    );
  };

  return (
    <div className="flex h-full flex-col gap-4 p-4 text-[var(--colour-front-1)]">
      {/* Screen Header with + New Document action */}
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
          + New Document
        </button>
      </ScreenHeader>

      {/* Search & Filters Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setPage(1);
            setMaxKnownPage(1);
          }}
          placeholder="Search doc no, party name, company, or ref no..."
          className="min-w-[240px] flex-1 rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-sm outline-none focus:border-[var(--colour-purple)]"
        />

        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setPage(1);
            setMaxKnownPage(1);
          }}
          className="rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-sm outline-none focus:border-[var(--colour-purple)]"
        >
          <option value="">All Types</option>
          <option value="INVOICE">Tax Invoice</option>
          <option value="PI">Proforma Invoice (PI)</option>
          <option value="QUOTATION">Quotation / Estimate</option>
          <option value="PO">Purchase Order (PO)</option>
          <option value="CREDIT_NOTE">Credit Note</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
            setMaxKnownPage(1);
          }}
          className="rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-sm outline-none focus:border-[var(--colour-purple)]"
        >
          <option value="">All Status</option>
          <option value="Draft">Draft</option>
          <option value="Issued">Sent / Issued</option>
          <option value="Partial">Partially Paid</option>
          <option value="Paid">Paid</option>
          <option value="Overdue">Overdue</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {/* Billings Table (Strictly <= 20 rows) */}
      <div className="flex-1 overflow-auto rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-1)]">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="sticky top-0 border-b border-[var(--colour-back-2)] bg-[var(--colour-back-1)] text-xs uppercase text-[var(--colour-front-2)]">
            <tr>
              <th className="px-4 py-2.5">Doc No & Type</th>
              <th className="px-4 py-2.5">Party / Company</th>
              <th className="px-4 py-2.5">Date / Due</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5 text-right">Paid</th>
              <th className="px-4 py-2.5 text-right">Grand Total</th>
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
            ) : billings.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-[var(--colour-front-2)]"
                >
                  No billing documents found.
                </td>
              </tr>
            ) : (
              billings.map((doc) => (
                <tr
                  key={doc.document_id}
                  onClick={() => openInfoPopup(doc.document_id)}
                  className="cursor-pointer transition hover:bg-[var(--colour-purple)]/10"
                >
                  <td className="px-4 py-2.5">
                    <div className="font-mono text-xs font-semibold">
                      {doc.document_number}
                    </div>
                    <div className="text-xs text-[var(--colour-purple)]">
                      {doc.document_type}
                    </div>
                  </td>

                  <td className="px-4 py-2.5">
                    <div className="font-medium">
                      {doc.party_company_name || doc.party_name || "—"}
                    </div>
                    {doc.party_company_name && doc.party_name && (
                      <div className="text-xs text-[var(--colour-front-2)]">
                        {doc.party_name}
                      </div>
                    )}
                  </td>

                  <td className="px-4 py-2.5 text-xs">
                    <div>{doc.document_date}</div>
                    {doc.due_date && (
                      <div className="text-[var(--colour-front-2)]">
                        Due: {doc.due_date}
                      </div>
                    )}
                  </td>

                  <td className="px-4 py-2.5">
                    <span className="rounded-full border border-[var(--colour-back-2)] px-2 py-0.5 text-xs font-medium text-[var(--colour-purple)]">
                      {doc.status}
                    </span>
                  </td>

                  <td className="px-4 py-2.5 text-right text-[var(--colour-front-2)]">
                    ₹{(doc.amount_paid ?? 0).toFixed(2)}
                  </td>

                  <td className="px-4 py-2.5 text-right font-medium">
                    ₹{(doc.grand_total ?? 0).toFixed(2)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Selectable Multi-Page Footer */}
      <PaginationFooter
        page={page}
        pageSize={PAGE_SIZE}
        itemCount={billings.length}
        maxKnownPage={maxKnownPage}
        loading={loading}
        onPageChange={setPage}
      />
    </div>
  );
}
