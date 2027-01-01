import { useCallback, useEffect, useState } from "react";
import { Payroll } from "../../global/type/sql";
import { searchTable } from "../../utils/sql/select";
import { usePopup } from "../../store/PopupContext";
import { ScreenHeader } from "../../component/Screen/ScreenHeader";
import { PaginationFooter } from "../../component/PaginationFooter";
import { PayrollForm, PayrollInfo } from "../../screens/tabs/forms/PayRollForm";

const PAGE_SIZE = 20;

const MONTH_NAMES = [
  "",
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function Payrolls({
  onNavigate,
  activeScreen = "HRMS",
  activeSubScreen = "Payrolls",
}: {
  onNavigate?: (screenName: string, subScreenName?: string) => void;
  activeScreen?: string;
  activeSubScreen?: string;
}) {
  const { openPopup, closePopup, closeAllPopups } = usePopup();

  const [payrolls, setPayrolls] = useState<Payroll[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [monthFilter, setMonthFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [maxKnownPage, setMaxKnownPage] = useState(1);

  const loadPayrolls = useCallback(async () => {
    setLoading(true);
    try {
      const filters: Partial<Payroll> = {};
      if (monthFilter) filters.pay_month = Number(monthFilter);
      if (statusFilter) filters.status = statusFilter;

      const rows = await searchTable<Payroll>("payrolls", {
        query: searchQuery,
        filters: Object.keys(filters).length > 0 ? filters : undefined,
        offset: (page - 1) * PAGE_SIZE,
        limit: PAGE_SIZE, // Strictly <= 20
      });

      setPayrolls(rows);

      if (rows.length === PAGE_SIZE) {
        setMaxKnownPage((prev) => Math.max(prev, page + 1));
      } else {
        setMaxKnownPage(page);
      }
    } finally {
      setLoading(false);
    }
  }, [searchQuery, monthFilter, statusFilter, page]);

  useEffect(() => {
    loadPayrolls();
  }, [loadPayrolls]);

  // Layer 1: Create Payroll
  const openAddPopup = () => {
    openPopup(
      "Create Payroll",
      <PayrollForm
        onSaved={() => {
          closePopup();
          setPage(1);
          setMaxKnownPage(1);
          loadPayrolls();
        }}
      />,
    );
  };

  // Layer 2: Edit Payroll (stacks over Info popup)
  const openEditPopup = (item: Payroll) => {
    openPopup(
      `Edit Payroll • ${item.payroll_number}`,
      <PayrollForm
        initialData={item}
        onSaved={() => {
          closeAllPopups();
          loadPayrolls();
        }}
      />,
    );
  };

  // Layer 1: View Payroll Info + Edit / Delete
  const openInfoPopup = async (payrollId: number) => {
    const rows = await searchTable<Payroll>("payrolls", {
      filters: { payroll_id: payrollId },
      limit: 1,
    });
    const fresh = rows[0];
    if (!fresh) return;

    openPopup(
      `Payroll Info • ${fresh.payroll_number}`,
      <PayrollInfo
        data={fresh}
        onEdit={() => openEditPopup(fresh)}
        onDeleted={() => {
          closePopup();
          loadPayrolls();
        }}
      />,
    );
  };

  return (
    <div className="flex h-full flex-col gap-4 p-4 text-[var(--colour-front-1)]">
      {/* Screen Header with + Create Payroll action */}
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
          + Create Payroll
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
          placeholder="Search payroll number or status..."
          className="min-w-[240px] flex-1 rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-sm outline-none focus:border-[var(--colour-purple)]"
        />

        <select
          value={monthFilter}
          onChange={(e) => {
            setMonthFilter(e.target.value);
            setPage(1);
            setMaxKnownPage(1);
          }}
          className="rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-sm outline-none focus:border-[var(--colour-purple)]"
        >
          <option value="">All Months</option>
          {MONTH_NAMES.slice(1).map((name, idx) => (
            <option key={name} value={idx + 1}>
              {name} ({idx + 1})
            </option>
          ))}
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
          <option value="Processed">Processed / Approved</option>
          <option value="Paid">Paid</option>
          <option value="On Hold">On Hold</option>
        </select>
      </div>

      {/* Payrolls Table (Strictly <= 20 rows) */}
      <div className="flex-1 overflow-auto rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-1)]">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="sticky top-0 border-b border-[var(--colour-back-2)] bg-[var(--colour-back-1)] text-xs uppercase text-[var(--colour-front-2)]">
            <tr>
              <th className="px-4 py-2.5">Payroll No & Emp</th>
              <th className="px-4 py-2.5">Period</th>
              <th className="px-4 py-2.5">Days (Pres / Work)</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5 text-right">Gross / Ded</th>
              <th className="px-4 py-2.5 text-right">Net Salary</th>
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
            ) : payrolls.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-[var(--colour-front-2)]"
                >
                  No payroll records found.
                </td>
              </tr>
            ) : (
              payrolls.map((item) => {
                const isPaid = Boolean(item.payment_done);
                return (
                  <tr
                    key={item.payroll_id}
                    onClick={() => openInfoPopup(item.payroll_id)}
                    className="cursor-pointer transition hover:bg-[var(--colour-purple)]/10"
                  >
                    <td className="px-4 py-2.5">
                      <div className="font-mono text-xs font-semibold">
                        {item.payroll_number}
                      </div>
                      <div className="text-xs text-[var(--colour-front-2)]">
                        EMP-{item.employee_id}
                      </div>
                    </td>

                    <td className="px-4 py-2.5 text-xs">
                      {MONTH_NAMES[item.pay_month] ?? item.pay_month}{" "}
                      {item.pay_year}
                    </td>

                    <td className="px-4 py-2.5 text-xs text-[var(--colour-front-2)]">
                      {item.days_present} / {item.total_working_days} days
                    </td>

                    <td className="px-4 py-2.5">
                      <span className="rounded-full border border-[var(--colour-back-2)] px-2 py-0.5 text-xs font-medium text-[var(--colour-purple)]">
                        {item.status}
                      </span>
                      {isPaid && (
                        <span className="ml-1.5 text-[10px] text-emerald-400">
                          • Paid
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-2.5 text-right text-xs">
                      <div>₹{(item.gross_salary ?? 0).toFixed(2)}</div>
                      <div className="text-[var(--colour-front-2)]">
                        -₹{(item.total_deductions ?? 0).toFixed(2)}
                      </div>
                    </td>

                    <td className="px-4 py-2.5 text-right font-medium">
                      ₹{(item.net_salary ?? 0).toFixed(2)}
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
        itemCount={payrolls.length}
        maxKnownPage={maxKnownPage}
        loading={loading}
        onPageChange={setPage}
      />
    </div>
  );
}
