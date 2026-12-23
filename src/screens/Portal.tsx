import { useState } from "react";
import { useToast } from "../store/ToastContext";
import { usePopup } from "../store/PopupContext";
import { Updates } from "./popup/Update";

interface PortalProps {
  onNavigate?: (screenName: string, subScreenName?: string) => void;
}

const KPI_STATS = [
  {
    label: "Total Revenue",
    value: "₹ 14,82,500",
    change: "+12.4%",
    positive: true,
  },
  {
    label: "Pending Invoices",
    value: "₹ 2,45,000",
    change: "14 Due",
    positive: false,
  },
  {
    label: "Low Stock Alerts",
    value: "8 Items",
    change: "Reorder",
    positive: false,
  },
  {
    label: "Active Work Orders",
    value: "23 Jobs",
    change: "94% On-Time",
    positive: true,
  },
];

const MONTHLY_SALES = [
  { month: "Jul", amount: 62 },
  { month: "Aug", amount: 78 },
  { month: "Sep", amount: 71 },
  { month: "Oct", amount: 89 },
  { month: "Nov", amount: 84 },
  { month: "Dec", amount: 100 },
];

const RECENT_ORDERS = [
  {
    id: "INV-1048",
    client: "Apex Industries",
    module: "Orders",
    amount: "₹ 48,200",
    status: "Paid",
  },
  {
    id: "PO-0892",
    client: "Metro Steel Co.",
    module: "Buying",
    amount: "₹ 1,12,000",
    status: "Pending",
  },
  {
    id: "WO-0415",
    client: "Batch #44-A",
    module: "Making",
    amount: "320 Units",
    status: "In Progress",
  },
  {
    id: "INV-1047",
    client: "Verma Traders",
    module: "Orders",
    amount: "₹ 19,500",
    status: "Overdue",
  },
];

export const Portal = ({ onNavigate }: PortalProps) => {
  const { addToast } = useToast();
  const { openPopup } = usePopup();
  const [period, setPeriod] = useState<"7D" | "30D" | "1Y">("30D");

  const getStatusStyle = (status: string) => {
    if (status === "Paid")
      return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
    if (status === "Overdue")
      return "text-rose-400 bg-rose-500/10 border-rose-500/20";
    return "text-amber-400 bg-amber-500/10 border-amber-500/20";
  };

  return (
    <div className="flex flex-col gap-5 text-[var(--colour-front-1)]">
      {/* Top Header & Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-base font-semibold tracking-wide">
            Business <span className="text-[var(--colour-purple)]">Portal</span>
          </h1>
          <p className="text-xs text-[var(--colour-front-2)]">
            Real-time overview across Ledger, Stocks, Orders & Production
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              addToast("Opening New Invoice...");
              onNavigate?.("Orders", "Invoices");
            }}
            className="rounded-md bg-[var(--colour-purple)] px-3 py-1.5 text-xs font-medium text-white shadow-[0_0_10px_-2px_var(--colour-purple)] transition hover:opacity-90"
          >
            + New Invoice
          </button>
          <button
            onClick={() => {
              addToast("Stock levels synced!");
            }}
            className="rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-2)]/50 px-3 py-1.5 text-xs text-[var(--colour-front-1)] transition hover:border-[var(--colour-purple)]"
          >
            Sync Data
          </button>
          <button onClick={() => openPopup("App Updates", <Updates />)}>
            What's New
          </button>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {KPI_STATS.map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col justify-between rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-2)]/30 p-4 transition hover:border-[var(--colour-purple)]/50"
          >
            <span className="text-[11px] font-medium text-[var(--colour-front-2)]">
              {stat.label}
            </span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-lg font-bold tracking-tight">
                {stat.value}
              </span>
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                  stat.positive
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "bg-amber-500/15 text-amber-400"
                }`}
              >
                {stat.change}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Middle Section: Revenue Bar Chart + Module Shortcuts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Lightweight Pure-Tailwind Bar Chart */}
        <div className="flex flex-col justify-between rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-2)]/25 p-4 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--colour-front-2)]">
              Revenue Trend
            </h2>
            <div className="flex gap-1 rounded-md bg-[var(--colour-back-1)] p-0.5 text-[10px]">
              {(["7D", "30D", "1Y"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setPeriod(tab)}
                  className={`rounded px-2 py-0.5 transition ${
                    period === tab
                      ? "bg-[var(--colour-purple)] text-white"
                      : "text-[var(--colour-front-2)] hover:text-[var(--colour-front-1)]"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="flex h-36 items-end justify-between gap-3 pt-4">
            {MONTHLY_SALES.map((item) => (
              <div
                key={item.month}
                className="group flex flex-1 flex-col items-center gap-2"
              >
                <div className="relative flex h-28 w-full items-end justify-center rounded-t bg-[var(--colour-back-1)]/60 p-1">
                  <div
                    style={{ height: `${item.amount}%` }}
                    className="w-full max-w-[32px] rounded-t bg-[var(--colour-purple)]/80 transition-all duration-300 group-hover:bg-[var(--colour-purple)] group-hover:shadow-[0_0_10px_var(--colour-purple)]"
                  />
                </div>
                <span className="text-[10px] text-[var(--colour-front-2)]">
                  {item.month}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Module Jump Panel */}
        <div className="flex flex-col justify-between rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-2)]/25 p-4">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--colour-front-2)]">
            Quick Jump
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: "Accounts", screen: "Ledger", sub: "Accounts" },
              { label: "Products", screen: "Stocks", sub: "Products" },
              { label: "Sales Ord", screen: "Orders", sub: "SalesOrd" },
              { label: "Purchase", screen: "Buying", sub: "Purchase" },
              { label: "Presence", screen: "People", sub: "Presence" },
              { label: "Work Ordr", screen: "Making", sub: "WorkOrdr" },
            ].map((item) => (
              <button
                key={item.label}
                onClick={() => onNavigate?.(item.screen, item.sub)}
                className="flex flex-col items-start rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)]/70 p-2.5 text-left transition hover:border-[var(--colour-purple)] hover:text-[var(--colour-purple)]"
              >
                <span className="text-xs font-medium">{item.label}</span>
                <span className="text-[10px] text-[var(--colour-front-2)]">
                  {item.screen}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Section: Recent Activity Table */}
      <div className="rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-2)]/25 p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--colour-front-2)]">
            Recent Operations
          </h2>
          <button
            onClick={() => onNavigate?.("Report", "Financal")}
            className="text-[11px] text-[var(--colour-purple)] hover:underline"
          >
            View Reports →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--colour-back-2)] text-[11px] text-[var(--colour-front-2)]">
                <th className="py-2 font-medium">Reference</th>
                <th className="py-2 font-medium">Entity / Batch</th>
                <th className="py-2 font-medium">Module</th>
                <th className="py-2 font-medium">Value</th>
                <th className="py-2 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--colour-back-2)]/60">
              {RECENT_ORDERS.map((row) => (
                <tr
                  key={row.id}
                  className="transition hover:bg-[var(--colour-back-2)]/40"
                >
                  <td className="py-2.5 font-mono text-[11px] text-[var(--colour-purple)]">
                    {row.id}
                  </td>
                  <td className="py-2.5 font-medium">{row.client}</td>
                  <td className="py-2.5 text-[var(--colour-front-2)]">
                    {row.module}
                  </td>
                  <td className="py-2.5">{row.amount}</td>
                  <td className="py-2.5 text-right">
                    <span
                      className={`inline-block rounded border px-2 py-0.5 text-[10px] font-medium ${getStatusStyle(
                        row.status,
                      )}`}
                    >
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
