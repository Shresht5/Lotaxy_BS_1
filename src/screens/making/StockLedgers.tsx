import { useCallback, useEffect, useState } from "react";
import { StockLedger } from "../../global/type/sql";
import { searchTable } from "../../utils/sql/select";
import { usePopup } from "../../store/PopupContext";
import { ScreenHeader } from "../../component/ScreenHeader";
import { PaginationFooter } from "../../component/PaginationFooter";
import {
  StockLedgerForm,
  StockLedgerInfo,
} from "../../screens/tabs/forms/StockLedgerForm";

const PAGE_SIZE = 20;

export function StockLedgers({
  onNavigate,
  activeScreen = "Inventory",
  activeSubScreen = "Stock Ledger",
}: {
  onNavigate?: (screenName: string, subScreenName?: string) => void;
  activeScreen?: string;
  activeSubScreen?: string;
}) {
  const { openPopup, closePopup, closeAllPopups } = usePopup();

  const [entries, setEntries] = useState<StockLedger[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [movementFilter, setMovementFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [maxKnownPage, setMaxKnownPage] = useState(1);

  const loadStockLedgers = useCallback(async () => {
    setLoading(true);
    try {
      const filters: Partial<StockLedger> = {};
      if (movementFilter) filters.movement_type = movementFilter;
      if (statusFilter) filters.status = statusFilter;

      const rows = await searchTable<StockLedger>("stockledger", {
        query: searchQuery,
        filters: Object.keys(filters).length > 0 ? filters : undefined,
        offset: (page - 1) * PAGE_SIZE,
        limit: PAGE_SIZE, // Strictly <= 20
      });

      setEntries(rows);

      if (rows.length === PAGE_SIZE) {
        setMaxKnownPage((prev) => Math.max(prev, page + 1));
      } else {
        setMaxKnownPage(page);
      }
    } finally {
      setLoading(false);
    }
  }, [searchQuery, movementFilter, statusFilter, page]);

  useEffect(() => {
    loadStockLedgers();
  }, [loadStockLedgers]);

  // Layer 1: Record Stock Movement
  const openAddPopup = () => {
    openPopup(
      "Record Stock Movement",
      <StockLedgerForm
        onSaved={() => {
          closePopup();
          setPage(1);
          setMaxKnownPage(1);
          loadStockLedgers();
        }}
      />,
    );
  };

  // Layer 2: Edit Stock Entry (stacks over Info popup)
  const openEditPopup = (item: StockLedger) => {
    openPopup(
      `Edit Stock Entry • ${item.transaction_number}`,
      <StockLedgerForm
        initialData={item}
        onSaved={() => {
          closeAllPopups();
          loadStockLedgers();
        }}
      />,
    );
  };

  // Layer 1: View Stock Entry Info + Edit / Delete
  const openInfoPopup = async (stockledgerId: number) => {
    const rows = await searchTable<StockLedger>("stockledger", {
      filters: { stockledger_id: stockledgerId },
      limit: 1,
    });
    const fresh = rows[0];
    if (!fresh) return;

    openPopup(
      `Stock Entry Info • ${fresh.transaction_number}`,
      <StockLedgerInfo
        data={fresh}
        onEdit={() => openEditPopup(fresh)}
        onDeleted={() => {
          closePopup();
          loadStockLedgers();
        }}
      />,
    );
  };

  return (
    <div className="flex h-full flex-col gap-4 p-4 text-[var(--colour-front-1)]">
      {/* Screen Header with + Record Movement action */}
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
          + Record Movement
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
          placeholder="Search transaction no, warehouse, tracking no, or status..."
          className="min-w-[240px] flex-1 rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-sm outline-none focus:border-[var(--colour-purple)]"
        />

        <select
          value={movementFilter}
          onChange={(e) => {
            setMovementFilter(e.target.value);
            setPage(1);
            setMaxKnownPage(1);
          }}
          className="rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-sm outline-none focus:border-[var(--colour-purple)]"
        >
          <option value="">All Movements</option>
          <option value="IN">Stock IN</option>
          <option value="OUT">Stock OUT</option>
          <option value="ADJUSTMENT">Adjustment</option>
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
          <option value="COMING">Coming (In Transit IN)</option>
          <option value="CAME">Came (Received)</option>
          <option value="DISPATCHED">Dispatched (In Transit OUT)</option>
          <option value="DELIVERED">Delivered</option>
          <option value="RETURNED">Returned</option>
          <option value="DAMAGED">Damaged</option>
        </select>
      </div>

      {/* Stock Ledger Table (Strictly <= 20 rows) */}
      <div className="flex-1 overflow-auto rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-1)]">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="sticky top-0 border-b border-[var(--colour-back-2)] bg-[var(--colour-back-1)] text-xs uppercase text-[var(--colour-front-2)]">
            <tr>
              <th className="px-4 py-2.5">Txn No & Date</th>
              <th className="px-4 py-2.5">Movement</th>
              <th className="px-4 py-2.5">Product & Warehouse</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5 text-right">Quantity</th>
              <th className="px-4 py-2.5 text-right">Unit Cost</th>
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
            ) : entries.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-[var(--colour-front-2)]"
                >
                  No stock ledger entries found.
                </td>
              </tr>
            ) : (
              entries.map((item) => {
                const isIn = item.movement_type === "IN";
                const isOut = item.movement_type === "OUT";

                return (
                  <tr
                    key={item.stockledger_id}
                    onClick={() => openInfoPopup(item.stockledger_id)}
                    className="cursor-pointer transition hover:bg-[var(--colour-purple)]/10"
                  >
                    <td className="px-4 py-2.5">
                      <div className="font-mono text-xs font-semibold">
                        {item.transaction_number}
                      </div>
                      <div className="text-xs text-[var(--colour-front-2)]">
                        {item.transaction_date?.split("T")[0]?.split(" ")[0] ??
                          "—"}
                      </div>
                    </td>

                    <td className="px-4 py-2.5">
                      <span
                        className={`rounded-full border border-[var(--colour-back-2)] px-2 py-0.5 text-xs font-medium ${
                          isIn
                            ? "text-emerald-400"
                            : isOut
                              ? "text-rose-400"
                              : "text-amber-400"
                        }`}
                      >
                        {item.movement_type}
                      </span>
                    </td>

                    <td className="px-4 py-2.5 text-xs">
                      <div className="font-medium">
                        {item.product_id != null
                          ? `Product #${item.product_id}`
                          : "Unassigned Product"}
                      </div>
                      <div className="text-[var(--colour-front-2)]">
                        {item.warehouse || "No warehouse"}
                      </div>
                    </td>

                    <td className="px-4 py-2.5">
                      <span className="rounded-full border border-[var(--colour-back-2)] px-2 py-0.5 text-xs font-medium text-[var(--colour-purple)]">
                        {item.status}
                      </span>
                    </td>

                    {/* Add this missing Quantity column */}
                    <td
                      className={`px-4 py-2.5 text-right font-medium ${
                        isIn
                          ? "text-emerald-400"
                          : isOut
                            ? "text-rose-400"
                            : "text-[var(--colour-front-1)]"
                      }`}
                    >
                      {isIn ? "+" : isOut ? "-" : ""}
                      {item.quantity}
                    </td>

                    <td className="px-4 py-2.5 text-right font-medium">
                      ₹{(item.unit_cost ?? 0).toFixed(2)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Selectable Multi-Page Footer */}
      <PaginationFooter
        page={page}
        pageSize={PAGE_SIZE}
        itemCount={entries.length}
        maxKnownPage={maxKnownPage}
        loading={loading}
        onPageChange={setPage}
      />
    </div>
  );
}
