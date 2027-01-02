import { useEffect, useMemo, useState } from "react";
import { DynamicForm } from "../../../component/Dynamic/DynamicForm";
import { DynamicInfo } from "../../../component/Dynamic/DynamicInfo";
import {
  BillingLineItem,
  BillingLineItemsEditor,
  calcBillingTotals,
  createEmptyLineItem,
  parseBillingUnits,
} from "../../../component/Dynamic/BillingLineItemsEditor";
import { withInitialValues } from "../../../component/WithInitialValues";
import { FormSchema, SelectOption } from "../../../global/type";
import { Billing } from "../../../global/type/sql";
import {
  searchEntityOptions,
  resolveEntityOption,
} from "../../../utils/sql/entitySearch";
import { insertBilling } from "../../../utils/sql/insert";
import { updateBilling } from "../../../utils/sql/update";
import { deleteBilling } from "../../../utils/sql/delete";
import { BillingPdfButton } from "../../../component/Button/BillingPdfButton";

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
    label: "Parent Document (Search ID, Number or Party)",
    type: "search-select",
    inline: true,
    placeholder: "Type PI / Invoice ID, number, or party...",
    onSearch: (q) => searchEntityOptions("billings", q),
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
  units: {
    label: "Line Items (JSON)",
    type: "textarea",
    inline: false,
    rows: 3,
    defaultValue: "",
    placeholder:
      '[{"code": "919399","description":"UIUX design of 5 pages", "qty": 5, "rate": 1000, "tax": 18, "discount":200,"amount":4800}]',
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

export function BillingForm({
  initialData,
  onSaved,
}: {
  initialData?: Billing | null;
  onSaved: () => void;
}) {
  const isEditMode = Boolean(initialData?.document_id);
  const [parentDocOpt, setParentDocOpt] = useState<SelectOption[]>([]);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [lineItems, setLineItems] = useState<BillingLineItem[]>(() => {
    const parsed = parseBillingUnits(initialData?.units);
    return parsed.length > 0 ? parsed : [createEmptyLineItem()];
  });

  useEffect(() => {
    resolveEntityOption("billings", initialData?.parent_document_id).then(
      setParentDocOpt,
    );
  }, [initialData?.parent_document_id]);

  const computedTotals = useMemo(
    () => calcBillingTotals(lineItems),
    [lineItems],
  );

  const schema = useMemo<FormSchema<BillingFormValues>>(() => {
    const baseWithOpts: FormSchema<BillingFormValues> = {
      ...billingFormSchema,
      parent_document_id: {
        ...billingFormSchema.parent_document_id!,
        options: parentDocOpt,
      },
    };

    const normalizedInitial = initialData
      ? {
          ...initialData,
          document_date:
            initialData.document_date?.split("T")[0]?.split(" ")[0] ?? "",
          due_date: initialData.due_date?.split("T")[0]?.split(" ")[0] ?? "",
        }
      : null;

    const base = withInitialValues(baseWithOpts, normalizedInitial);

    return {
      ...base,
      units: {
        ...billingFormSchema.units!,
        ...base.units,
        render: () => (
          <BillingLineItemsEditor items={lineItems} onChange={setLineItems} />
        ),
      } as FormSchema<BillingFormValues>["units"],
    };
  }, [initialData, parentDocOpt, lineItems]);

  const resolvedKey = `${initialData?.document_id ?? "new"}-${parentDocOpt.length}`;

  return (
    <div className="space-y-3">
      {submitError && (
        <div className="rounded-md border border-[var(--colour-red)] bg-[var(--colour-red)]/10 px-3 py-2 text-sm text-[var(--colour-red)]">
          {submitError}
        </div>
      )}

      <DynamicForm<BillingFormValues>
        key={resolvedKey}
        schema={schema}
        externalValues={computedTotals}
        submitLabel={isEditMode ? "Update Document" : "Save Document"}
        onSubmit={async (values) => {
          setSubmitError(null);
          const validItems = lineItems.filter(
            (item) => item.description.trim() !== "" || item.amount > 0,
          );

          const payload: BillingFormValues = {
            ...values,
            document_number: values.document_number.trim(),
            parent_document_id: values.parent_document_id
              ? Number(values.parent_document_id)
              : null,
            due_date: values.due_date?.trim() || null,
            units: JSON.stringify(validItems),
            subtotal: Number(values.subtotal ?? 0),
            discount_amount: Number(values.discount_amount ?? 0),
            tax_amount: Number(values.tax_amount ?? 0),
            grand_total: Number(values.grand_total ?? 0),
            amount_paid: Number(values.amount_paid ?? 0),
          };

          try {
            if (isEditMode && initialData) {
              await updateBilling(initialData.document_id, payload);
            } else {
              await insertBilling(payload);
            }
            onSaved();
          } catch (err: any) {
            const msg = String(err?.message ?? err);
            if (
              msg.includes("UNIQUE constraint failed: billings.document_number")
            ) {
              setSubmitError(
                `Document number "${payload.document_number}" already exists. Please use a unique number.`,
              );
            } else {
              setSubmitError(msg);
            }
          }
        }}
      />
    </div>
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
  const [parentDocOpt, setParentDocOpt] = useState<SelectOption[]>([]);

  useEffect(() => {
    resolveEntityOption("billings", data.parent_document_id).then(
      setParentDocOpt,
    );
  }, [data.parent_document_id]);

  const parsedUnits = useMemo(
    () => parseBillingUnits(data.units),
    [data.units],
  );

  const infoSchema = useMemo(() => {
    const { units: _ignoredUnits, ...rest } = billingFormSchema;
    return {
      ...rest,
      parent_document_id: {
        ...billingFormSchema.parent_document_id!,
        options: parentDocOpt,
      },
    };
  }, [parentDocOpt]);

  const normalizedData = useMemo(
    () => ({
      ...data,
      document_date: data.document_date?.split("T")[0]?.split(" ")[0] ?? "",
      due_date: data.due_date?.split("T")[0]?.split(" ")[0] ?? "",
    }),
    [data],
  );

  return (
    <DynamicInfo
      key={data.document_id}
      schema={infoSchema}
      data={normalizedData}
      onEdit={onEdit}
      onDelete={async () => {
        await deleteBilling(data.document_id);
        onDeleted();
      }}
      extraContent={
        <div className="space-y-2">
          <span className="text-[length:var(--t-3)] font-medium text-[var(--colour-front-2)]">
            Line Items
          </span>
          {parsedUnits.length === 0 ? (
            <div className="rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-2 text-sm text-[var(--colour-front-2)]">
              No line items added
            </div>
          ) : (
            <div className="overflow-x-auto rounded-md border border-[var(--colour-back-2)]">
              <table className="min-w-full divide-y divide-[var(--colour-back-2)] text-sm">
                <thead className="bg-[var(--colour-back-2)]/40 text-left text-[length:var(--t-3)] font-medium uppercase text-[var(--colour-front-2)]">
                  <tr>
                    <th className="px-3 py-2">#</th>
                    <th className="px-3 py-2">Code</th>
                    <th className="px-3 py-2">Description</th>
                    <th className="px-3 py-2 text-right">Qty</th>
                    <th className="px-3 py-2 text-right">Rate</th>
                    <th className="px-3 py-2 text-right">Discount</th>
                    <th className="px-3 py-2 text-right">Tax %</th>
                    <th className="px-3 py-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--colour-back-2)] bg-[var(--colour-back-1)]">
                  {parsedUnits.map((item, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-2 text-[var(--colour-front-2)]">
                        {idx + 1}
                      </td>
                      <td className="px-3 py-2 text-[var(--colour-front-2)]">
                        {item.code || "—"}
                      </td>
                      <td className="px-3 py-2 font-medium text-[var(--colour-front-1)]">
                        {item.description || "—"}
                      </td>
                      <td className="px-3 py-2 text-right text-[var(--colour-front-1)]">
                        {item.qty}
                      </td>
                      <td className="px-3 py-2 text-right text-[var(--colour-front-1)]">
                        {item.rate.toFixed(2)}
                      </td>
                      <td className="px-3 py-2 text-right text-[var(--colour-front-1)]">
                        {item.discount.toFixed(2)}
                      </td>
                      <td className="px-3 py-2 text-right text-[var(--colour-front-1)]">
                        {item.tax}%
                      </td>
                      <td className="px-3 py-2 text-right font-medium text-[var(--colour-front-1)]">
                        {item.amount.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <BillingPdfButton data={data} />
        </div>
      }
    />
  );
}
