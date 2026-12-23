import React, { useState } from "react";
import { useToast } from "../../store/ToastContext";

type ChangeType = "Feature" | "Fix" | "UI";

interface ReleaseNote {
  version: string;
  date: string;
  title: string;
  isLatest?: boolean;
  changes: {
    type: ChangeType;
    text: string;
  }[];
}

const RELEASE_NOTES: ReleaseNote[] = [
  {
    version: "v1.4.0",
    date: "Dec 23, 2026",
    title: "Dual-Rail Navigation & Business Portal",
    isLatest: true,
    changes: [
      {
        type: "Feature",
        text: "Added real-time Business Portal with KPI cards, revenue trend chart, and Quick Jump shortcuts.",
      },
      {
        type: "UI",
        text: "Introduced collapsible icon-rail sidebar with floating sub-screen menus and purple neon glow accents.",
      },
      {
        type: "UI",
        text: "Added custom frameless titlebar with dynamic maximize/restore state and custom padded scrollbars.",
      },
      {
        type: "Fix",
        text: "Resolved horizontal scrollbar flicker during slide-in toast notifications.",
      },
    ],
  },
  {
    version: "v1.3.2",
    date: "Dec 10, 2026",
    title: "Ledger & Invoice Export Improvements",
    changes: [
      {
        type: "Feature",
        text: "Added GST summary breakdown inside Ledger → Taxation.",
      },
      {
        type: "Fix",
        text: "Fixed rounding discrepancy on multi-item tax calculations in Orders → Invoices.",
      },
    ],
  },
  {
    version: "v1.2.0",
    date: "Nov 24, 2026",
    title: "Inventory Tracking & Work Orders",
    changes: [
      {
        type: "Feature",
        text: "Launched low-stock threshold alerts in Stocks → Tracking.",
      },
      {
        type: "UI",
        text: "Streamlined compact table row spacing for high-density desktop viewing.",
      },
    ],
  },
];

export const Updates = () => {
  const { addToast } = useToast();
  const [filter, setFilter] = useState<"All" | ChangeType>("All");
  const [checking, setChecking] = useState(false);

  const handleCheckUpdate = () => {
    setChecking(true);
    setTimeout(() => {
      setChecking(false);
      addToast("Lotaxy v1.4.0 is up to date!");
    }, 800);
  };

  const getBadgeStyle = (type: ChangeType) => {
    if (type === "Feature") {
      return "border-[var(--colour-purple)]/40 bg-[var(--colour-purple)]/15 text-[var(--colour-purple)]";
    }
    if (type === "Fix") {
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-400";
    }
    return "border-sky-500/30 bg-sky-500/10 text-sky-400";
  };

  return (
    <div className="flex flex-col gap-5 text-[var(--colour-front-1)]">
      {/* Top Version Status Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-2)]/30 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--colour-purple)]/40 bg-[var(--colour-purple)]/15 text-sm font-bold text-[var(--colour-purple)] shadow-[0_0_10px_-3px_var(--colour-purple)]">
            1.4
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-semibold">What’s New in Lotaxy</h1>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                Up to date
              </span>
            </div>
            <p className="text-xs text-[var(--colour-front-2)]">
              Current version:{" "}
              <span className="font-mono text-[var(--colour-front-1)]">
                v1.4.0
              </span>{" "}
              • Desktop Build
            </p>
          </div>
        </div>

        <button
          onClick={handleCheckUpdate}
          disabled={checking}
          className="rounded-md bg-[var(--colour-purple)] px-3.5 py-1.5 text-xs font-medium text-white shadow-[0_0_10px_-2px_var(--colour-purple)] transition hover:opacity-90 disabled:opacity-50"
        >
          {checking ? "Checking..." : "Check for Updates"}
        </button>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--colour-front-2)]">
          Release History
        </span>

        <div className="flex gap-1 rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-2)]/25 p-1 text-[11px]">
          {(["All", "Feature", "UI", "Fix"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`rounded px-2.5 py-1 transition ${
                filter === tab
                  ? "bg-[var(--colour-purple)] font-medium text-white"
                  : "text-[var(--colour-front-2)] hover:text-[var(--colour-front-1)]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline List */}
      <div className="relative flex flex-col gap-4 border-l border-[var(--colour-back-2)] pl-5 ml-2">
        {RELEASE_NOTES.map((release) => {
          const visibleChanges =
            filter === "All"
              ? release.changes
              : release.changes.filter((c) => c.type === filter);

          if (visibleChanges.length === 0) return null;

          return (
            <div
              key={release.version}
              className="relative rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-2)]/25 p-4 transition hover:border-[var(--colour-purple)]/40"
            >
              {/* Timeline Dot */}
              <span
                className={`absolute -left-[25px] top-5 h-2.5 w-2.5 rounded-full border-2 border-[var(--colour-back-1)] ${
                  release.isLatest
                    ? "bg-[var(--colour-purple)] shadow-[0_0_8px_var(--colour-purple)]"
                    : "bg-[var(--colour-front-2)]"
                }`}
              />

              {/* Version Header */}
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--colour-back-2)]/70 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[var(--colour-purple)]">
                    {release.version}
                  </span>
                  <span className="text-xs font-semibold">{release.title}</span>
                  {release.isLatest && (
                    <span className="rounded bg-[var(--colour-purple)]/20 px-1.5 py-0.5 text-[10px] font-medium text-[var(--colour-purple)]">
                      Latest
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-[var(--colour-front-2)]">
                  {release.date}
                </span>
              </div>

              {/* Change Items */}
              <ul className="flex flex-col gap-2 text-xs">
                {visibleChanges.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span
                      className={`mt-0.5 w-14 shrink-0 rounded border py-0.5 text-center text-[10px] font-medium ${getBadgeStyle(
                        item.type,
                      )}`}
                    >
                      {item.type}
                    </span>
                    <span className="leading-relaxed text-[var(--colour-front-1)]/90">
                      {item.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
};
