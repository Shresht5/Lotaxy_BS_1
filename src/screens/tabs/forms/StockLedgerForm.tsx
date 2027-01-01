import { useEffect, useMemo, useState } from "react";
import { DynamicForm } from "../../../component/Dynamic/DynamicForm";
import { DynamicInfo } from "../../../component/Dynamic/DynamicInfo";
import { withInitialValues } from "../../../component/WithInitialValues";
import { FormSchema, SelectOption } from "../../../global/type";
import { StockLedger } from "../../../global/type/sql";
import {
  searchEntityOptions,
  resolveEntityOption,
} from "../../../utils/sql/entitySearch";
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
    label: "Product (Search ID, Name or SKU)",
    type: "search-select",
    inline: true,
    placeholder: "Type product ID, name, or SKU...",
    onSearch: (q) => searchEntityOptions("products", q),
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
    label: "Party (Search ID or Name)",
    type: "search-select",
    inline: true,
    placeholder: "Type supplier/customer ID or name...",
    onSearch: (q) => searchEntityOptions("parties", q),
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
  const [productOpt, setProductOpt] = useState<SelectOption[]>([]);
  const [partyOpt, setPartyOpt] = useState<SelectOption[]>([]);

  useEffect(() => {
    resolveEntityOption("products", initialData?.product_id).then(
      setProductOpt,
    );
    resolveEntityOption("parties", initialData?.party_id).then(setPartyOpt);
  }, [initialData?.product_id, initialData?.party_id]);

  // Normalize transaction_date to YYYY-MM-DD and merge resolved entity labels
  const schema = useMemo(() => {
    const baseWithOpts: FormSchema<StockLedgerFormValues> = {
      ...stockLedgerFormSchema,
      product_id: { ...stockLedgerFormSchema.product_id!, options: productOpt },
      party_id: { ...stockLedgerFormSchema.party_id!, options: partyOpt },
    };

    const normalizedInitial = initialData
      ? {
          ...initialData,
          transaction_date:
            initialData.transaction_date?.split("T")[0]?.split(" ")[0] ?? "",
        }
      : null;

    return withInitialValues(baseWithOpts, normalizedInitial);
  }, [initialData, productOpt, partyOpt]);

  const resolvedKey = `${initialData?.stockledger_id ?? "new"}-${productOpt.length}-${partyOpt.length}`;

  return (
    <DynamicForm
      key={resolvedKey}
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
  const [productOpt, setProductOpt] = useState<SelectOption[]>([]);
  const [partyOpt, setPartyOpt] = useState<SelectOption[]>([]);

  useEffect(() => {
    resolveEntityOption("products", data.product_id).then(setProductOpt);
    resolveEntityOption("parties", data.party_id).then(setPartyOpt);
  }, [data.product_id, data.party_id]);

  const infoSchema = useMemo(
    () => ({
      ...stockLedgerFormSchema,
      product_id: { ...stockLedgerFormSchema.product_id!, options: productOpt },
      party_id: { ...stockLedgerFormSchema.party_id!, options: partyOpt },
    }),
    [productOpt, partyOpt],
  );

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
      schema={infoSchema}
      data={normalizedData}
      onEdit={onEdit}
      onDelete={async () => {
        await deleteStockLedger(data.stockledger_id);
        onDeleted();
      }}
    />
  );
}
