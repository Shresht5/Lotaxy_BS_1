import { useMemo } from "react";
import { DynamicForm } from "../../../component/Dynamic/DynamicForm";
import { DynamicInfo } from "../../../component/Dynamic/DynamicInfo";
import { withInitialValues } from "../../../component/WithInitialValues";
import { FormSchema } from "../../../global/type";
import { Billing } from "../../../global/type/sql";
import { insertBilling } from "../../../utils/sql/insert";
import { updateBilling } from "../../../utils/sql/update";
import { deleteBilling } from "../../../utils/sql/delete";

type BillingFormValues = Omit<
  Billing,
  "document_id" | "created_at" | "updated_at"
>;

export const billingFormSchema: FormSchema<BillingFormValues> = {
  document_type: {
    label: "Document Type",
    type: "select",
    inline: true,
    required: true,
    defaultValue: "INVOICE",
    options: [
      { label: "Tax Invoice", value: "INVOICE" },
      { label: "Proforma Invoice (PI)", value: "PI" },
      { label: "Quotation / Estimate", value: "QUOTATION" },
      { label: "Purchase Order (PO)", value: "PO" },
      { label: "Credit Note", value: "CREDIT_NOTE" },
    ],
  },
  document_number: {
    label: "Document Number",
    type: "text",
    inline: true,
    required: true,
    placeholder: "e.g., INV-2026-001",
  },
  document_date: {
    label: "Document Date",
    type: "date",
    inline: true,
    required: true,
    defaultValue: new Date().toISOString().split("T")[0],
  },
  due_date: {
    label: "Due Date",
    type: "date",
    inline: true,
  },
  party_name: {
    label: "Party Contact Name",
    type: "text",
    inline: true,
    placeholder: "Contact person name",
  },
  party_company_name: {
    label: "Party Company Name",
    type: "text",
    inline: true,
    placeholder: "Client or vendor company",
  },
  place_of_supply: {
    label: "Place of Supply",
    type: "select",
    inline: true,
    defaultValue: "STATE",
    options: [
      { label: "Intra-State (CGST + SGST)", value: "STATE" },
      { label: "Inter-State / National (IGST)", value: "NATATIONAL" },
      { label: "International (Export / Zero-Rated)", value: "INTERNATIONAL" },
    ],
  },
  reference_number: {
    label: "Reference / PO Number",
    type: "text",
    inline: true,
    placeholder: "e.g., PO-9876",
  },
  parent_document_id: {
    label: "Parent Document ID",
    type: "number",
    inline: true,
    decimal: false,
    placeholder: "Linked PI / Invoice ID (optional)",
  },
  status: {
    label: "Status",
    type: "select",
    inline: true,
    required: true,
    defaultValue: "Draft",
    options: [
      { label: "Draft", value: "Draft" },
      { label: "Sent / Issued", value: "Issued" },
      { label: "Partially Paid", value: "Partial" },
      { label: "Paid", value: "Paid" },
      { label: "Overdue", value: "Overdue" },
      { label: "Cancelled", value: "Cancelled" },
    ],
  },
  subtotal: {
    label: "Subtotal",
    type: "number",
    inline: true,
    decimal: true,
    required: true,
    defaultValue: 0,
  },
  discount_amount: {
    label: "Discount Amount",
    type: "number",
    inline: true,
    decimal: true,
    required: true,
    defaultValue: 0,
  },
  tax_amount: {
    label: "Tax Amount (GST)",
    type: "number",
    inline: true,
    decimal: true,
    required: true,
    defaultValue: 0,
  },
  grand_total: {
    label: "Grand Total",
    type: "number",
    inline: true,
    decimal: true,
    required: true,
    defaultValue: 0,
  },
  amount_paid: {
    label: "Amount Paid",
    type: "number",
    inline: true,
    decimal: true,
    required: true,
    defaultValue: 0,
  },
  units: {
    label: "Line Items (JSON)",
    type: "textarea",
    inline: false,
    rows: 3,
    defaultValue: "",
    placeholder:
      '[{"code": "919399","discription":"UIUX design of 5 pages", "qty": 1, "rate": 1000, "tax": 18, "discount":200,:"amount":800}]',
  },
  notes: {
    label: "Notes",
    type: "textarea",
    inline: false,
    rows: 2,
    placeholder: "Internal or customer remarks...",
  },
  terms_and_conditions: {
    label: "Terms & Conditions",
    type: "textarea",
    inline: false,
    rows: 2,
    placeholder: "Payment terms, warranty, or delivery conditions...",
  },
};

// Exclude raw JSON string field from DynamicInfo grid so it renders cleanly as a table below
const { units: _ignoredUnits, ...billingInfoSchema } = billingFormSchema;

export function BillingForm({
  initialData,
  onSaved,
}: {
  initialData?: Billing | null;
  onSaved: () => void;
}) {
  const isEditMode = Boolean(initialData?.document_id);

  const schema = useMemo(
    () => withInitialValues(billingFormSchema, initialData),
    [initialData],
  );

  return (
    <DynamicForm
      key={initialData?.document_id ?? "new"}
      schema={schema}
      submitLabel={isEditMode ? "Update Document" : "Save Document"}
      onSubmit={async (values) => {
        const payload: BillingFormValues = {
          ...values,
          parent_document_id: values.parent_document_id
            ? Number(values.parent_document_id)
            : null,
          units: values.units?.trim() || "[]",
          subtotal: Number(values.subtotal ?? 0),
          discount_amount: Number(values.discount_amount ?? 0),
          tax_amount: Number(values.tax_amount ?? 0),
          grand_total: Number(values.grand_total ?? 0),
          amount_paid: Number(values.amount_paid ?? 0),
        };

        if (isEditMode && initialData) {
          await updateBilling(initialData.document_id, payload);
        } else {
          await insertBilling(payload);
        }
        onSaved();
      }}
    />
  );
}

export function BillingInfo({
  data,
  onEdit,
  onDeleted,
}: {
  data: Billing;
  onEdit: () => void;
  onDeleted: () => void;
}) {
  const parsedUnits = useMemo(() => {
    if (!data.units) return [];
    try {
      const parsed = JSON.parse(data.units);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [data.units]);

  return (
    <DynamicInfo
      key={data.document_id}
      schema={billingInfoSchema}
      data={data}
      onEdit={onEdit}
      onDelete={async () => {
        await deleteBilling(data.document_id);
        onDeleted();
      }}
      extraContent={
        <div className="space-y-2">
          <span className="text-xs font-medium text-gray-500">Line Items</span>
          {parsedUnits.length === 0 ? (
            <div className="rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-400">
              No line items added
            </div>
          ) : (
            <div className="overflow-x-auto rounded-md border border-gray-200">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50 text-left text-xs font-medium uppercase text-gray-500">
                  <tr>
                    <th className="px-3 py-2">#</th>
                    <th className="px-3 py-2">Item</th>
                    <th className="px-3 py-2 text-right">Qty</th>
                    <th className="px-3 py-2 text-right">Rate</th>
                    <th className="px-3 py-2 text-right">Tax %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {parsedUnits.map((item: Record<string, any>, idx: number) => (
                    <tr key={idx}>
                      <td className="px-3 py-2 text-gray-500">{idx + 1}</td>
                      <td className="px-3 py-2 font-medium text-gray-900">
                        {item.name ?? item.product_name ?? JSON.stringify(item)}
                      </td>
                      <td className="px-3 py-2 text-right text-gray-700">
                        {item.qty ?? item.quantity ?? "—"}
                      </td>
                      <td className="px-3 py-2 text-right text-gray-700">
                        {item.rate ?? item.price ?? "—"}
                      </td>
                      <td className="px-3 py-2 text-right text-gray-700">
                        {item.tax ?? item.tax_rate ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      }
    />
  );
}
