import { useEffect, useMemo, useState } from "react";
import { DynamicForm } from "../../../component/Dynamic/DynamicForm";
import { DynamicInfo } from "../../../component/Dynamic/DynamicInfo";
import { withInitialValues } from "../../../component/WithInitialValues";
import { FormSchema, SelectOption } from "../../../global/type";
import { Payment } from "../../../global/type/sql";
import {
  searchEntityOptions,
  resolveEntityOption,
} from "../../../utils/sql/entitySearch";
import { insertPayment } from "../../../utils/sql/insert";
import { updatePayment } from "../../../utils/sql/update";
import { deletePayment } from "../../../utils/sql/delete";

type PaymentFormValues = Omit<
  Payment,
  "payment_id" | "created_at" | "updated_at"
>;

// Schema uses string ("true" | "false") for direction so select options match FormSchema
type PaymentSchemaValues = Omit<PaymentFormValues, "direction"> & {
  direction: string;
};

export const paymentFormSchema: FormSchema<PaymentSchemaValues> = {
  direction: {
    label: "Transaction Type",
    type: "select",
    inline: true,
    required: true,
    defaultValue: "true",
    options: [
      { label: "Receipt (IN)", value: "true" },
      { label: "Payment (OUT)", value: "false" },
    ],
  },
  voucher_number: {
    label: "Voucher Number",
    type: "text",
    inline: true,
    placeholder: "VCH-001",
  },
  payment_date: {
    label: "Payment Date",
    type: "date",
    inline: true,
    required: true,
    defaultValue: new Date().toISOString().split("T")[0],
  },
  amount: {
    label: "Amount",
    type: "number",
    inline: true,
    decimal: true,
    required: true,
    defaultValue: 0,
  },
  payment_mode: {
    label: "Payment Mode",
    type: "select",
    inline: true,
    required: true,
    defaultValue: "UPI",
    options: [
      { label: "Cash", value: "Cash" },
      { label: "UPI", value: "UPI" },
      { label: "NEFT / RTGS", value: "NEFT" },
      { label: "Cheque", value: "Cheque" },
      { label: "Card", value: "Card" },
    ],
  },
  category: {
    label: "Category",
    type: "select",
    inline: true,
    required: true,
    defaultValue: "invoice",
    options: [
      { label: "Invoice", value: "invoice" },
      { label: "Proforma Invoice (PI)", value: "pi" },
      { label: "Salary", value: "salary" },
      { label: "Expense", value: "expense" },
      { label: "Other", value: "other" },
    ],
  },
  party_id: {
    label: "Party (Search ID or Name)",
    type: "search-select",
    inline: true,
    placeholder: "Type party ID or name...",
    onSearch: (q) => searchEntityOptions("parties", q),
  },
  party_account: {
    label: "Party Account / UPI",
    type: "text",
    inline: true,
    placeholder: "e.g., vendor@upi or A/C No.",
  },
  company_account: {
    label: "Company Account",
    type: "text",
    inline: true,
    placeholder: "e.g., HDFC Current A/C",
  },
  transaction_ref: {
    label: "Transaction / Ref No.",
    type: "text",
    inline: true,
    placeholder: "e.g., PI-20111202001 / UTR",
  },
  status: {
    label: "Status",
    type: "select",
    inline: true,
    required: true,
    defaultValue: "Cleared",
    options: [
      { label: "Cleared", value: "Cleared" },
      { label: "Pending", value: "Pending" },
      { label: "Bounced / Failed", value: "Failed" },
    ],
  },
  reason: {
    label: "Reason / Notes",
    type: "textarea",
    inline: false,
    rows: 2,
    placeholder: "Add payment remarks or details...",
  },
};

export function PaymentForm({
  initialData,
  onSaved,
}: {
  initialData?: Payment | null;
  onSaved: () => void;
}) {
  const isEditMode = Boolean(initialData?.payment_id);
  const [initialPartyOpt, setInitialPartyOpt] = useState<SelectOption[]>([]);

  useEffect(() => {
    resolveEntityOption("parties", initialData?.party_id).then(
      setInitialPartyOpt,
    );
  }, [initialData?.party_id]);

  // Convert boolean direction to string & merge resolved party label
  const schema = useMemo(() => {
    const baseWithPartyOpt: FormSchema<PaymentSchemaValues> = {
      ...paymentFormSchema,
      party_id: {
        ...paymentFormSchema.party_id!,
        options: initialPartyOpt,
      },
    };

    const normalizedInitial = initialData
      ? { ...initialData, direction: String(Boolean(initialData.direction)) }
      : null;

    return withInitialValues(baseWithPartyOpt, normalizedInitial);
  }, [initialData, initialPartyOpt]);

  return (
    <DynamicForm
      key={`${initialData?.payment_id ?? "new"}-${initialPartyOpt.length}`}
      schema={schema}
      submitLabel={isEditMode ? "Update Payment" : "Save Payment"}
      onSubmit={async (values) => {
        const payload: PaymentFormValues = {
          ...values,
          direction: values.direction === "true",
          amount: Number(values.amount),
          party_id: values.party_id ? Number(values.party_id) : null,
        };

        if (isEditMode && initialData) {
          await updatePayment(initialData.payment_id, payload);
        } else {
          await insertPayment(payload);
        }
        onSaved();
      }}
    />
  );
}

export function PaymentInfo({
  data,
  onEdit,
  onDeleted,
}: {
  data: Payment;
  onEdit: () => void;
  onDeleted: () => void;
}) {
  const [partyOpt, setPartyOpt] = useState<SelectOption[]>([]);

  useEffect(() => {
    resolveEntityOption("parties", data.party_id).then(setPartyOpt);
  }, [data.party_id]);

  const infoSchema = useMemo(
    () => ({
      ...paymentFormSchema,
      party_id: {
        ...paymentFormSchema.party_id!,
        options: partyOpt,
      },
    }),
    [partyOpt],
  );

  // Normalize SQLite boolean/0-1 direction to "true" | "false" so select option label resolves
  const normalizedData = useMemo(
    () => ({
      ...data,
      direction: String(Boolean(data.direction)),
    }),
    [data],
  );

  return (
    <DynamicInfo
      key={data.payment_id}
      schema={infoSchema}
      data={normalizedData}
      onEdit={onEdit}
      onDelete={async () => {
        await deletePayment(data.payment_id);
        onDeleted();
      }}
    />
  );
}
