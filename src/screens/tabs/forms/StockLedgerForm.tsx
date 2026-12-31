import { useMemo } from "react";
import { DynamicForm } from "../../../component/Dynamic/DynamicForm";
import { DynamicInfo } from "../../../component/Dynamic/DynamicInfo";
import { withInitialValues } from "../../../component/WithInitialValues";
import { FormSchema } from "../../../global/type";
import { StockLedger } from "../../../global/type/sql";
import { insertStockLedger } from "../../../utils/sql/insert";
import { updateStockLedger } from "../../../utils/sql/update";
import { deleteStockLedger } from "../../../utils/sql/delete";

type StockLedgerFormValues = Omit<
  StockLedger,
  "stockledger_id" | "created_at" | "updated_at"
>;

export const stockLedgerFormSchema: FormSchema<StockLedgerFormValues> = {
  transaction_number: {
    label: "Transaction Number",
    type: "text",
    inline: true,
    required: true,
    placeholder: "e.g., STK-2026-001",
  },
  movement_type: {
    label: "Movement Type",
    type: "select",
    inline: true,
    required: true,
    defaultValue: "IN",
    options: [
      { label: "Stock IN (Purchase / Receipt)", value: "IN" },
      { label: "Stock OUT (Sale / Issue)", value: "OUT" },
      { label: "Adjustment (Audit / Correction)", value: "ADJUSTMENT" },
    ],
  },
  status: {
    label: "Status",
    type: "select",
    inline: true,
    required: true,
    defaultValue: "CAME",
    options: [
      { label: "Coming (In Transit IN)", value: "COMING" },
      { label: "Came (Received)", value: "CAME" },
      { label: "Dispatched (In Transit OUT)", value: "DISPATCHED" },
      { label: "Delivered", value: "DELIVERED" },
      { label: "Returned", value: "RETURNED" },
      { label: "Damaged", value: "DAMAGED" },
    ],
  },
  product_id: {
    label: "Product ID",
    type: "number",
    inline: true,
    decimal: false,
    placeholder: "Enter Product ID",
  },
  quantity: {
    label: "Quantity",
    type: "number",
    inline: true,
    decimal: false,
    required: true,
    defaultValue: 1,
  },
  unit_cost: {
    label: "Unit Cost",
    type: "number",
    inline: true,
    decimal: true,
    required: true,
    defaultValue: 0,
  },
  warehouse: {
    label: "Warehouse / Location",
    type: "text",
    inline: true,
    placeholder: "e.g., Main Godown, Store A",
  },
  party_id: {
    label: "Party ID (Supplier / Customer)",
    type: "number",
    inline: true,
    decimal: false,
    placeholder: "Optional Party ID",
  },
  transaction_date: {
    label: "Transaction Date",
    type: "date",
    inline: true,
    required: true,
    defaultValue: new Date().toISOString().split("T")[0],
  },
  expected_date: {
    label: "Expected Delivery / Arrival Date",
    type: "date",
    inline: true,
  },
  tracking_number: {
    label: "Tracking / LR / Docket No.",
    type: "text",
    inline: true,
    placeholder: "Courier or transport docket number",
  },
  remarks: {
    label: "Remarks",
    type: "textarea",
    inline: false,
    rows: 2,
    placeholder: "Batch info, damage notes, or transfer details...",
  },
};

export function StockLedgerForm({
  initialData,
  onSaved,
}: {
  initialData?: StockLedger | null;
  onSaved: () => void;
}) {
  const isEditMode = Boolean(initialData?.stockledger_id);

  // Normalize transaction_date to YYYY-MM-DD in case SQLite stored a full timestamp
  const schema = useMemo(() => {
    const normalizedInitial = initialData
      ? {
          ...initialData,
          transaction_date:
            initialData.transaction_date?.split("T")[0]?.split(" ")[0] ?? "",
        }
      : null;

    return withInitialValues(stockLedgerFormSchema, normalizedInitial);
  }, [initialData]);

  return (
    <DynamicForm
      key={initialData?.stockledger_id ?? "new"}
      schema={schema}
      submitLabel={isEditMode ? "Update Stock Entry" : "Record Stock Movement"}
      onSubmit={async (values) => {
        const payload: StockLedgerFormValues = {
          ...values,
          product_id: values.product_id ? Number(values.product_id) : null,
          party_id: values.party_id ? Number(values.party_id) : null,
          quantity: Number(values.quantity ?? 0),
          unit_cost: Number(values.unit_cost ?? 0),
          expected_date: values.expected_date?.trim() || null,
        };

        if (isEditMode && initialData) {
          await updateStockLedger(initialData.stockledger_id, payload);
        } else {
          await insertStockLedger(payload);
        }
        onSaved();
      }}
    />
  );
}

export function StockLedgerInfo({
  data,
  onEdit,
  onDeleted,
}: {
  data: StockLedger;
  onEdit: () => void;
  onDeleted: () => void;
}) {
  const normalizedData = useMemo(
    () => ({
      ...data,
      transaction_date:
        data.transaction_date?.split("T")[0]?.split(" ")[0] ?? "",
    }),
    [data],
  );

  return (
    <DynamicInfo
      key={data.stockledger_id}
      schema={stockLedgerFormSchema}
      data={normalizedData}
      onEdit={onEdit}
      onDelete={async () => {
        await deleteStockLedger(data.stockledger_id);
        onDeleted();
      }}
    />
  );
}
