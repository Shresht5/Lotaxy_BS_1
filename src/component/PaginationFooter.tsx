import React from "react";

interface PaginationFooterProps {
  page: number;
  pageSize?: number;
  itemCount: number;
  maxKnownPage: number;
  loading?: boolean;
  onPageChange: (newPage: number) => void;
}

export function PaginationFooter({
  page,
  pageSize = 20,
  itemCount,
  maxKnownPage,
  loading = false,
  onPageChange,
}: PaginationFooterProps) {
  const start = itemCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = (page - 1) * pageSize + itemCount;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--colour-front-2)]">
      <span>
        Page {page} • Showing {start} – {end}
      </span>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1 || loading}
          onClick={() => onPageChange(Math.max(1, page - 1))}
          className="cursor-pointer rounded border border-[var(--colour-back-2)] px-2.5 py-1 transition hover:border-[var(--colour-purple)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Prev
        </button>

        <select
          value={page}
          disabled={loading || maxKnownPage <= 1}
          onChange={(e) => onPageChange(Number(e.target.value))}
          aria-label="Select page"
          className="cursor-pointer rounded border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-2 py-1 text-[var(--colour-front-1)] outline-none focus:border-[var(--colour-purple)]"
        >
          {Array.from({ length: maxKnownPage }, (_, i) => i + 1).map((num) => (
            <option key={num} value={num}>
              Page {num}
            </option>
          ))}
        </select>

        <button
          type="button"
          disabled={itemCount < pageSize || loading}
          onClick={() => onPageChange(page + 1)}
          className="cursor-pointer rounded border border-[var(--colour-back-2)] px-2.5 py-1 transition hover:border-[var(--colour-purple)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}
