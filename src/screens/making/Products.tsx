import { useCallback, useEffect, useState } from "react";
import { Product } from "../../global/type/sql";
import { searchTable } from "../../utils/sql/select";
import { usePopup } from "../../store/PopupContext";
import { ScreenHeader } from "../../component/ScreenHeader";
import { PaginationFooter } from "../../component/PaginationFooter";
import { ProductForm, ProductInfo } from "../../screens/tabs/forms/ProductForm";

const PAGE_SIZE = 20;

export function Products({
  onNavigate,
  activeScreen = "Inventory",
  activeSubScreen = "Products",
}: {
  onNavigate?: (screenName: string, subScreenName?: string) => void;
  activeScreen?: string;
  activeSubScreen?: string;
}) {
  const { openPopup, closePopup, closeAllPopups } = usePopup();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [maxKnownPage, setMaxKnownPage] = useState(1);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const filters: Partial<Product> = {};
      if (statusFilter) filters.status = statusFilter;

      const rows = await searchTable<Product>("products", {
        query: searchQuery,
        filters: Object.keys(filters).length > 0 ? filters : undefined,
        offset: (page - 1) * PAGE_SIZE,
        limit: PAGE_SIZE, // Strictly <= 20
      });

      setProducts(rows);

      if (rows.length === PAGE_SIZE) {
        setMaxKnownPage((prev) => Math.max(prev, page + 1));
      } else {
        setMaxKnownPage(page);
      }
    } finally {
      setLoading(false);
    }
  }, [searchQuery, statusFilter, page]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Layer 1: Add Product
  const openAddPopup = () => {
    openPopup(
      "Add Product",
      <ProductForm
        onSaved={() => {
          closePopup();
          setPage(1);
          setMaxKnownPage(1);
          loadProducts();
        }}
      />,
    );
  };

  // Layer 2: Edit Product (stacks over Info popup)
  const openEditPopup = (item: Product) => {
    openPopup(
      `Edit Product • ${item.product_name}`,
      <ProductForm
        initialData={item}
        onSaved={() => {
          closeAllPopups();
          loadProducts();
        }}
      />,
    );
  };

  // Layer 1: View Product Info + Edit / Delete
  const openInfoPopup = async (productId: number) => {
    const rows = await searchTable<Product>("products", {
      filters: { product_id: productId },
      limit: 1,
    });
    const fresh = rows[0];
    if (!fresh) return;

    openPopup(
      `Product Info • ${fresh.product_name}`,
      <ProductInfo
        data={fresh}
        onEdit={() => openEditPopup(fresh)}
        onDeleted={() => {
          closePopup();
          loadProducts();
        }}
      />,
    );
  };

  return (
    <div className="flex h-full flex-col gap-4 p-4 text-[var(--colour-front-1)]">
      {/* Screen Header with + Add Product action */}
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
          + Add Product
        </button>
      </ScreenHeader>

      {/* Search & Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setPage(1);
            setMaxKnownPage(1);
          }}
          placeholder="Search product name, SKU, barcode, or HSN/SAC..."
          className="min-w-[240px] flex-1 rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-sm outline-none focus:border-[var(--colour-purple)]"
        />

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
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Discontinued">Discontinued</option>
        </select>
      </div>

      {/* Products Table (Strictly <= 20 rows) */}
      <div className="flex-1 overflow-auto rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-1)]">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="sticky top-0 border-b border-[var(--colour-back-2)] bg-[var(--colour-back-1)] text-xs uppercase text-[var(--colour-front-2)]">
            <tr>
              <th className="px-4 py-2.5">Product & SKU</th>
              <th className="px-4 py-2.5">HSN & GST</th>
              <th className="px-4 py-2.5">Stock</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5 text-right">Cost Price</th>
              <th className="px-4 py-2.5 text-right">Selling Price</th>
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
            ) : products.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-[var(--colour-front-2)]"
                >
                  No products found.
                </td>
              </tr>
            ) : (
              products.map((item) => {
                const isLowStock = item.stocks <= item.reorder_level;
                return (
                  <tr
                    key={item.product_id}
                    onClick={() => openInfoPopup(item.product_id)}
                    className="cursor-pointer transition hover:bg-[var(--colour-purple)]/10"
                  >
                    <td className="px-4 py-2.5">
                      <div className="font-medium">{item.product_name}</div>
                      <div className="font-mono text-xs text-[var(--colour-front-2)]">
                        {item.sku}
                        {item.barcode ? ` • ${item.barcode}` : ""}
                      </div>
                    </td>

                    <td className="px-4 py-2.5 text-xs">
                      <div className="font-mono">
                        {item.hsn_sac_code || "—"}
                      </div>
                      <div className="text-[var(--colour-front-2)]">
                        GST {item.tax_rate}%
                      </div>
                    </td>

                    <td className="px-4 py-2.5 text-xs">
                      <span
                        className={`font-semibold ${
                          isLowStock
                            ? "text-amber-400"
                            : "text-[var(--colour-front-1)]"
                        }`}
                      >
                        {item.stocks} units
                      </span>
                      {isLowStock && (
                        <div className="text-[10px] text-amber-400">
                          Low (Min {item.reorder_level})
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-2.5">
                      <span className="rounded-full border border-[var(--colour-back-2)] px-2 py-0.5 text-xs font-medium text-[var(--colour-purple)]">
                        {item.status}
                      </span>
                    </td>

                    <td className="px-4 py-2.5 text-right text-[var(--colour-front-2)]">
                      ₹{(item.cost_price ?? 0).toFixed(2)}
                    </td>

                    <td className="px-4 py-2.5 text-right font-medium">
                      ₹{(item.selling_price ?? 0).toFixed(2)}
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
        itemCount={products.length}
        maxKnownPage={maxKnownPage}
        loading={loading}
        onPageChange={setPage}
      />
    </div>
  );
}
