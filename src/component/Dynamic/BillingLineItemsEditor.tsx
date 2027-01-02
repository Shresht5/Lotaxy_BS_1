import { useMemo } from "react";

export interface BillingLineItem {
  code: string;
  description: string;
  qty: number;
  rate: number;
  discount: number;
  tax: number; // GST slab: 0, 5, 12, 18, 28
  amount: number; // Taxable amount before GST: (qty * rate) - discount
}

export interface BillingTotals {
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  grand_total: number;
}

export const GST_SLABS = [
  { label: "0%", value: 0 },
  { label: "5%", value: 5 },
  { label: "12%", value: 12 },
  { label: "18%", value: 18 },
  { label: "28%", value: 28 },
];

export const createEmptyLineItem = (): BillingLineItem => ({
  code: "",
  description: "",
  qty: 1,
  rate: 0,
  discount: 0,
  tax: 18,
  amount: 0,
});

// Row amount = (qty * rate) - discount (excludes GST)
export function calcRowAmount(item: BillingLineItem): number {
  const taxable = Math.max(0, item.qty * item.rate - item.discount);
  return Number(taxable.toFixed(2));
}

export function calcBillingTotals(items: BillingLineItem[]): BillingTotals {
  const raw = items.reduce(
    (acc, item) => {
      const gross = item.qty * item.rate;
      const taxable = calcRowAmount(item);
      const gst = (taxable * item.tax) / 100;
      return {
        subtotal: acc.subtotal + gross,
        discount_amount: acc.discount_amount + item.discount,
        tax_amount: acc.tax_amount + gst,
        grand_total: acc.grand_total + taxable + gst,
      };
    },
    { subtotal: 0, discount_amount: 0, tax_amount: 0, grand_total: 0 },
  );

  return {
    subtotal: Number(raw.subtotal.toFixed(2)),
    discount_amount: Number(raw.discount_amount.toFixed(2)),
    tax_amount: Number(raw.tax_amount.toFixed(2)),
    grand_total: Number(raw.grand_total.toFixed(2)),
  };
}

export function parseBillingUnits(rawUnits?: string | null): BillingLineItem[] {
  if (!rawUnits) return [];
  try {
    const parsed = JSON.parse(rawUnits);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => {
      const normalized: BillingLineItem = {
        code: String(item.code ?? ""),
        description: String(
          item.description ??
            item.discription ??
            item.name ??
            item.product_name ??
            "",
        ),
        qty: Number(item.qty ?? item.quantity ?? 1),
        rate: Number(item.rate ?? item.price ?? 0),
        discount: Number(item.discount ?? 0),
        tax: Number(item.tax ?? item.tax_rate ?? 0),
        amount: Number(item.amount ?? 0),
      };
      // Ensure amount matches (qty * rate - discount)
      normalized.amount = calcRowAmount(normalized);
      return normalized;
    });
  } catch {
    return [];
  }
}

interface BillingLineItemsEditorProps {
  items: BillingLineItem[];
  onChange: (items: BillingLineItem[]) => void;
}

export function BillingLineItemsEditor({
  items,
  onChange,
}: BillingLineItemsEditorProps) {
  const updateItem = (
    index: number,
    field: keyof BillingLineItem,
    value: string | number,
  ) => {
    const next = items.map((row, idx) => {
      if (idx !== index) return row;
      const updated = { ...row, [field]: value };
      updated.amount = calcRowAmount(updated);
      return updated;
    });
    onChange(next);
  };

  const addItem = () => onChange([...items, createEmptyLineItem()]);
  const removeItem = (index: number) =>
    onChange(items.filter((_, idx) => idx !== index));

  const totals = useMemo(() => calcBillingTotals(items), [items]);

  const cellInputClass =
    "w-full rounded border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-2 py-1.5 text-sm text-[var(--colour-front-1)] placeholder:text-[var(--colour-front-2)] transition focus:border-[var(--colour-purple)] focus:outline-none";

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-[length:var(--t-3)] font-medium text-[var(--colour-front-2)]">
          Line Items
        </label>
        <button
          type="button"
          onClick={addItem}
          className="cursor-pointer rounded-md bg-[var(--colour-purple)] px-3 py-1 text-[length:var(--t-3)] font-medium text-[var(--colour-white)] transition hover:opacity-90"
        >
          + Add Item
        </button>
      </div>

      <div className="overflow-x-auto rounded-md border border-[var(--colour-back-2)]">
        <table className="min-w-full divide-y divide-[var(--colour-back-2)] text-sm">
          <thead className="bg-[var(--colour-back-2)]/40 text-left text-[length:var(--t-3)] font-medium uppercase text-[var(--colour-front-2)]">
            <tr>
              <th className="w-28 px-2 py-2">HSN/Code</th>
              <th className="px-2 py-2">Description</th>
              <th className="w-20 px-2 py-2 text-right">Qty</th>
              <th className="w-28 px-2 py-2 text-right">Rate</th>
              <th className="w-24 px-2 py-2 text-right">Discount</th>
              <th className="w-24 px-2 py-2 text-right">GST %</th>
              <th className="w-28 px-2 py-2 text-right">Amount</th>
              <th className="w-10 px-2 py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--colour-back-2)] bg-[var(--colour-back-1)]">
            {items.map((item, idx) => (
              <tr key={idx}>
                <td className="p-1.5">
                  <input
                    type="text"
                    value={item.code}
                    placeholder="919399"
                    onChange={(e) => updateItem(idx, "code", e.target.value)}
                    className={cellInputClass}
                  />
                </td>
                <td className="p-1.5">
                  <input
                    type="text"
                    value={item.description}
                    placeholder="UI/UX design of 5 pages"
                    onChange={(e) =>
                      updateItem(idx, "description", e.target.value)
                    }
                    className={`${cellInputClass} min-w-[180px]`}
                  />
                </td>
                <td className="p-1.5">
                  <input
                    type="number"
                    min={0}
                    step="1"
                    value={item.qty}
                    onChange={(e) =>
                      updateItem(idx, "qty", Number(e.target.value) || 0)
                    }
                    className={`${cellInputClass} text-right`}
                  />
                </td>
                <td className="p-1.5">
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={item.rate}
                    onChange={(e) =>
                      updateItem(idx, "rate", Number(e.target.value) || 0)
                    }
                    className={`${cellInputClass} text-right`}
                  />
                </td>
                <td className="p-1.5">
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={item.discount}
                    onChange={(e) =>
                      updateItem(idx, "discount", Number(e.target.value) || 0)
                    }
                    className={`${cellInputClass} text-right`}
                  />
                </td>
                <td className="p-1.5">
                  <select
                    value={item.tax}
                    onChange={(e) =>
                      updateItem(idx, "tax", Number(e.target.value))
                    }
                    className={`${cellInputClass} text-right cursor-pointer`}
                  >
                    {GST_SLABS.map((slab) => (
                      <option key={slab.value} value={slab.value}>
                        {slab.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="p-1.5 text-right font-medium text-[var(--colour-front-1)]">
                  {item.amount.toFixed(2)}
                </td>
                <td className="p-1.5 text-center">
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    disabled={items.length === 1}
                    title="Remove row"
                    className="cursor-pointer px-1.5 py-0.5 text-[var(--colour-red)] transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap justify-end gap-4 rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-2)]/30 px-3 py-2 text-[length:var(--t-3)] text-[var(--colour-front-2)]">
        <span>
          Subtotal:{" "}
          <strong className="text-[var(--colour-front-1)]">
            {totals.subtotal.toFixed(2)}
          </strong>
        </span>
        <span>
          Discount:{" "}
          <strong className="text-[var(--colour-front-1)]">
            {totals.discount_amount.toFixed(2)}
          </strong>
        </span>
        <span>
          GST Tax:{" "}
          <strong className="text-[var(--colour-front-1)]">
            {totals.tax_amount.toFixed(2)}
          </strong>
        </span>
        <span>
          Grand Total:{" "}
          <strong className="text-[var(--colour-purple)]">
            {totals.grand_total.toFixed(2)}
          </strong>
        </span>
      </div>
    </div>
  );
}
