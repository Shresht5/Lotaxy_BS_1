import { useCallback, useEffect, useState } from "react";
import {
  Attendance,
  Billing,
  Job,
  PartyFollowup,
  Payment,
  Product,
} from "../../src/global/type/sql";
import { searchTable } from "../utils/sql/select";
import { usePopup } from "../store/PopupContext";
import { ScreenHeader } from "../component/Screen/ScreenHeader";
import { BillingForm, BillingInfo } from "../screens/tabs/forms/BillingForm";
import { PaymentForm } from "../screens/tabs/forms/PaymentForm";
import { PartyForm } from "../screens/tabs/forms/PartyForm";
import {
  PartyFollowupForm,
  PartyFollowupInfo,
} from "../screens/tabs/forms/PartyFUForm";
import { ProductForm, ProductInfo } from "../screens/tabs/forms/ProductForm";
import { JobForm, JobInfo } from "../screens/tabs/forms/JobForm";

export function Portal({
  onNavigate,
  activeScreen = "Dashboard",
  activeSubScreen = "Overview",
}: {
  onNavigate?: (screenName: string, subScreenName?: string) => void;
  activeScreen?: string;
  activeSubScreen?: string;
}) {
  const { openPopup, closePopup, closeAllPopups } = usePopup();

  const [loading, setLoading] = useState(true);
  const [billings, setBillings] = useState<Billing[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [followups, setFollowups] = useState<PartyFollowup[]>([]);
  const [todayAttendance, setTodayAttendance] = useState<Attendance[]>([]);

  const todayStr = new Date().toISOString().split("T")[0];

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [
        billingRows,
        paymentRows,
        productRows,
        jobRows,
        followupRows,
        attendanceRows,
      ] = await Promise.all([
        searchTable<Billing>("billings", { limit: 20 }),
        searchTable<Payment>("payments", { limit: 20 }),
        searchTable<Product>("products", {
          filters: { status: "Active" },
          limit: 20,
        }),
        searchTable<Job>("jobs", {
          filters: { status: "In_Progress" },
          limit: 20,
        }),
        searchTable<PartyFollowup>("partiesfu", {
          filters: { status: "Scheduled" },
          limit: 20,
        }),
        searchTable<Attendance>("attendance", {
          filters: { attendance_date: todayStr },
          limit: 20,
        }),
      ]);

      setBillings(billingRows);
      setPayments(paymentRows);
      setProducts(productRows);
      setJobs(jobRows);
      setFollowups(followupRows);
      setTodayAttendance(attendanceRows);
    } finally {
      setLoading(false);
    }
  }, [todayStr]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // --- Computed Metrics ---
  const totalInvoiced = billings
    .filter((b) => b.document_type === "INVOICE" && b.status !== "Cancelled")
    .reduce((sum, b) => sum + (b.grand_total ?? 0), 0);

  const totalPendingReceivable = billings
    .filter(
      (b) =>
        b.document_type === "INVOICE" &&
        b.status !== "Paid" &&
        b.status !== "Cancelled",
    )
    .reduce(
      (sum, b) =>
        sum + Math.max(0, (b.grand_total ?? 0) - (b.amount_paid ?? 0)),
      0,
    );

  const cashIn = payments
    .filter((p) => Boolean(p.direction) && p.status === "Cleared")
    .reduce((sum, p) => sum + (p.amount ?? 0), 0);

  const cashOut = payments
    .filter((p) => !Boolean(p.direction) && p.status === "Cleared")
    .reduce((sum, p) => sum + (p.amount ?? 0), 0);

  const lowStockProducts = products.filter((p) => p.stocks <= p.reorder_level);

  const presentTodayCount = todayAttendance.filter(
    (a) => a.status === "Present" || a.status === "Half-Day",
  ).length;

  // --- Quick Action Popups ---
  const handleQuickCreate = (title: string, node: React.ReactNode) => {
    openPopup(title, node);
  };

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto p-4 text-[var(--colour-front-1)]">
      {/* Header + Quick Actions */}
      <ScreenHeader
        onNavigate={onNavigate}
        activeScreen={activeScreen}
        activeSubScreen={activeSubScreen}
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              handleQuickCreate(
                "New Document",
                <BillingForm
                  onSaved={() => {
                    closePopup();
                    loadDashboard();
                  }}
                />,
              )
            }
            className="cursor-pointer rounded-md bg-[var(--colour-purple)] px-3 py-1.5 text-xs font-medium text-white transition hover:opacity-90"
          >
            + Invoice
          </button>

          <button
            type="button"
            onClick={() =>
              handleQuickCreate(
                "Add Payment",
                <PaymentForm
                  onSaved={() => {
                    closePopup();
                    loadDashboard();
                  }}
                />,
              )
            }
            className="cursor-pointer rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-xs font-medium transition hover:border-[var(--colour-purple)]"
          >
            + Payment
          </button>

          <button
            type="button"
            onClick={() =>
              handleQuickCreate(
                "Add Party",
                <PartyForm
                  onSaved={() => {
                    closePopup();
                    loadDashboard();
                  }}
                />,
              )
            }
            className="cursor-pointer rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-xs font-medium transition hover:border-[var(--colour-purple)]"
          >
            + Party
          </button>

          <button
            type="button"
            onClick={() =>
              handleQuickCreate(
                "Schedule Follow-up",
                <PartyFollowupForm
                  onSaved={() => {
                    closePopup();
                    loadDashboard();
                  }}
                />,
              )
            }
            className="cursor-pointer rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-xs font-medium transition hover:border-[var(--colour-purple)]"
          >
            + Follow-up
          </button>
        </div>
      </ScreenHeader>

      {/* Top 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] p-4">
          <div className="text-xs text-[var(--colour-front-2)]">
            Recent Invoiced (Last 20)
          </div>
          <div className="mt-1 text-xl font-semibold">
            ₹{totalInvoiced.toFixed(2)}
          </div>
          <div className="mt-1 text-xs text-amber-400">
            Due: ₹{totalPendingReceivable.toFixed(2)}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] p-4">
          <div className="text-xs text-[var(--colour-front-2)]">
            Recent Cashflow (Cleared)
          </div>
          <div className="mt-1 text-xl font-semibold text-emerald-400">
            +₹{cashIn.toFixed(2)}
          </div>
          <div className="mt-1 text-xs text-rose-400">
            Out: -₹{cashOut.toFixed(2)}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] p-4">
          <div className="text-xs text-[var(--colour-front-2)]">
            Operations & Stock
          </div>
          <div className="mt-1 text-xl font-semibold text-[var(--colour-purple)]">
            {jobs.length} Active Jobs
          </div>
          <div className="mt-1 text-xs text-amber-400">
            {lowStockProducts.length} Low-Stock Items
          </div>
        </div>

        <div className="rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] p-4">
          <div className="text-xs text-[var(--colour-front-2)]">
            Today&apos;s Pulse ({todayStr})
          </div>
          <div className="mt-1 text-xl font-semibold">
            {presentTodayCount} Present
          </div>
          <div className="mt-1 text-xs text-[var(--colour-purple)]">
            {followups.length} Scheduled Follow-ups
          </div>
        </div>
      </div>

      {/* Main 2x2 Action Widgets */}
      <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Widget 1: Upcoming Follow-ups */}
        <div className="flex flex-col rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-1)]">
          <div className="flex items-center justify-between border-b border-[var(--colour-back-2)] px-4 py-2.5">
            <h3 className="text-xs font-semibold uppercase text-[var(--colour-front-2)]">
              Scheduled Follow-ups
            </h3>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate("Client", "FollowUp")}
                className="cursor-pointer text-xs text-[var(--colour-purple)] hover:underline"
              >
                View All →
              </button>
            )}
          </div>

          <div className="divide-y divide-[var(--colour-back-2)] text-sm">
            {loading ? (
              <div className="p-4 text-center text-xs text-[var(--colour-front-2)]">
                Loading...
              </div>
            ) : followups.length === 0 ? (
              <div className="p-4 text-center text-xs text-[var(--colour-front-2)]">
                No scheduled follow-ups.
              </div>
            ) : (
              followups.slice(0, 5).map((item) => (
                <div
                  key={item.followup_id}
                  onClick={() =>
                    openPopup(
                      `Follow-up Info • ${item.party_name}`,
                      <PartyFollowupInfo
                        data={item}
                        onEdit={() =>
                          openPopup(
                            `Edit Follow-up • ${item.party_name}`,
                            <PartyFollowupForm
                              initialData={item}
                              onSaved={() => {
                                closeAllPopups();
                                loadDashboard();
                              }}
                            />,
                          )
                        }
                        onDeleted={() => {
                          closePopup();
                          loadDashboard();
                        }}
                      />,
                    )
                  }
                  className="flex cursor-pointer items-center justify-between px-4 py-2.5 transition hover:bg-[var(--colour-purple)]/10"
                >
                  <div>
                    <div className="font-medium">{item.party_name}</div>
                    <div className="text-xs text-[var(--colour-front-2)]">
                      {item.activity_type} • {item.subject}
                    </div>
                  </div>
                  <div className="font-mono text-xs text-[var(--colour-front-2)]">
                    {item.scheduled_at
                      ? item.scheduled_at.replace("T", " ").slice(0, 16)
                      : "—"}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Widget 2: Low-Stock Alerts */}
        <div className="flex flex-col rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-1)]">
          <div className="flex items-center justify-between border-b border-[var(--colour-back-2)] px-4 py-2.5">
            <h3 className="text-xs font-semibold uppercase text-[var(--colour-front-2)]">
              Low-Stock Alerts
            </h3>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate("Stocks", "Products")}
                className="cursor-pointer text-xs text-[var(--colour-purple)] hover:underline"
              >
                Inventory →
              </button>
            )}
          </div>

          <div className="divide-y divide-[var(--colour-back-2)] text-sm">
            {loading ? (
              <div className="p-4 text-center text-xs text-[var(--colour-front-2)]">
                Loading...
              </div>
            ) : lowStockProducts.length === 0 ? (
              <div className="p-4 text-center text-xs text-[var(--colour-front-2)]">
                All active products are above reorder levels.
              </div>
            ) : (
              lowStockProducts.slice(0, 5).map((prod) => (
                <div
                  key={prod.product_id}
                  onClick={() =>
                    openPopup(
                      `Product Info • ${prod.product_name}`,
                      <ProductInfo
                        data={prod}
                        onEdit={() =>
                          openPopup(
                            `Edit Product • ${prod.product_name}`,
                            <ProductForm
                              initialData={prod}
                              onSaved={() => {
                                closeAllPopups();
                                loadDashboard();
                              }}
                            />,
                          )
                        }
                        onDeleted={() => {
                          closePopup();
                          loadDashboard();
                        }}
                      />,
                    )
                  }
                  className="flex cursor-pointer items-center justify-between px-4 py-2.5 transition hover:bg-[var(--colour-purple)]/10"
                >
                  <div>
                    <div className="font-medium">{prod.product_name}</div>
                    <div className="font-mono text-xs text-[var(--colour-front-2)]">
                      {prod.sku}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-semibold text-amber-400">
                      {prod.stocks} left
                    </div>
                    <div className="text-[11px] text-[var(--colour-front-2)]">
                      Min: {prod.reorder_level}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Widget 3: Recent Billing Documents */}
        <div className="flex flex-col rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-1)]">
          <div className="flex items-center justify-between border-b border-[var(--colour-back-2)] px-4 py-2.5">
            <h3 className="text-xs font-semibold uppercase text-[var(--colour-front-2)]">
              Recent Billing Documents
            </h3>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate("Ledger", "Accounts")}
                className="cursor-pointer text-xs text-[var(--colour-purple)] hover:underline"
              >
                All Bills →
              </button>
            )}
          </div>

          <div className="divide-y divide-[var(--colour-back-2)] text-sm">
            {loading ? (
              <div className="p-4 text-center text-xs text-[var(--colour-front-2)]">
                Loading...
              </div>
            ) : billings.length === 0 ? (
              <div className="p-4 text-center text-xs text-[var(--colour-front-2)]">
                No billing documents yet.
              </div>
            ) : (
              billings.slice(0, 5).map((doc) => (
                <div
                  key={doc.document_id}
                  onClick={() =>
                    openPopup(
                      `${doc.document_type} Info • ${doc.document_number}`,
                      <BillingInfo
                        data={doc}
                        onEdit={() =>
                          openPopup(
                            `Edit ${doc.document_type} • ${doc.document_number}`,
                            <BillingForm
                              initialData={doc}
                              onSaved={() => {
                                closeAllPopups();
                                loadDashboard();
                              }}
                            />,
                          )
                        }
                        onDeleted={() => {
                          closePopup();
                          loadDashboard();
                        }}
                      />,
                    )
                  }
                  className="flex cursor-pointer items-center justify-between px-4 py-2.5 transition hover:bg-[var(--colour-purple)]/10"
                >
                  <div>
                    <div className="font-medium">
                      {doc.party_company_name ||
                        doc.party_name ||
                        doc.document_number}
                    </div>
                    <div className="text-xs text-[var(--colour-front-2)]">
                      {doc.document_number} • {doc.status}
                    </div>
                  </div>
                  <div className="font-medium">
                    ₹{(doc.grand_total ?? 0).toFixed(2)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Widget 4: Jobs In Progress */}
        <div className="flex flex-col rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-1)]">
          <div className="flex items-center justify-between border-b border-[var(--colour-back-2)] px-4 py-2.5">
            <h3 className="text-xs font-semibold uppercase text-[var(--colour-front-2)]">
              Jobs In Progress
            </h3>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate("Making", "WorkOrdr")}
                className="cursor-pointer text-xs text-[var(--colour-purple)] hover:underline"
              >
                All Jobs →
              </button>
            )}
          </div>

          <div className="divide-y divide-[var(--colour-back-2)] text-sm">
            {loading ? (
              <div className="p-4 text-center text-xs text-[var(--colour-front-2)]">
                Loading...
              </div>
            ) : jobs.length === 0 ? (
              <div className="p-4 text-center text-xs text-[var(--colour-front-2)]">
                No active jobs in progress.
              </div>
            ) : (
              jobs.slice(0, 5).map((job) => (
                <div
                  key={job.job_id}
                  onClick={() =>
                    openPopup(
                      `Job Info • ${job.job_number}`,
                      <JobInfo
                        data={job}
                        onEdit={() =>
                          openPopup(
                            `Edit Job • ${job.job_number}`,
                            <JobForm
                              initialData={job}
                              onSaved={() => {
                                closeAllPopups();
                                loadDashboard();
                              }}
                            />,
                          )
                        }
                        onDeleted={() => {
                          closePopup();
                          loadDashboard();
                        }}
                      />,
                    )
                  }
                  className="flex cursor-pointer items-center justify-between px-4 py-2.5 transition hover:bg-[var(--colour-purple)]/10"
                >
                  <div>
                    <div className="font-medium">{job.job_title}</div>
                    <div className="text-xs text-[var(--colour-front-2)]">
                      {job.job_number} • Due {job.target_end_date}
                    </div>
                  </div>
                  <div className="text-xs font-semibold text-[var(--colour-purple)]">
                    {job.done_percent ?? 0}%
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
