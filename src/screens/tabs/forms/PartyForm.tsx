import { useMemo } from "react";
import { DynamicForm } from "../../../component/Dynamic/DynamicForm";
import { DynamicInfo } from "../../../component/Dynamic/DynamicInfo";
import { FormSchema } from "../../../global/type";
import { Party } from "../../../global/type/sql";
import { insertParty } from "../../../utils/sql/insert";
import { updateParty } from "../../../utils/sql/update";
import { deleteParty } from "../../../utils/sql/delete";
import { withInitialValues } from "../../../component/WithInitialValues";

export const partyFormSchema: FormSchema<
  Omit<Party, "party_id" | "created_at" | "updated_at">
> = {
  party_type: {
    label: "Party Type",
    type: "select",
    inline: true,
    defaultValue: "CUSTOMER",
    options: [
      { label: "Customer", value: "CUSTOMER" },
      { label: "Vendor", value: "VENDOR" },
      { label: "Both", value: "BOTH" },
    ],
  },
  name: {
    label: "Contact Name",
    type: "text",
    inline: true,
    required: true,
    placeholder: "e.g., Rajesh Sharma",
  },
  company_name: {
    label: "Company Name",
    type: "text",
    inline: true,
    placeholder: "e.g., Narmada Traders Pvt Ltd",
  },
  gstin: {
    label: "GSTIN",
    type: "text",
    inline: true,
    placeholder: "e.g., 23AAAAA0000A1Z5",
  },
  phone: {
    label: "Phone",
    type: "text",
    inline: true,
    placeholder: "e.g., +91 98765 43210",
  },
  email: {
    label: "Email",
    type: "text",
    inline: true,
    placeholder: "e.g., contact@company.in",
  },
  credit: {
    label: "Credit Balance",
    type: "number",
    inline: true,
    decimal: true,
    defaultValue: 0,
    placeholder: "e.g., 0.00",
  },
  billing_address: {
    label: "Billing Address",
    type: "textarea",
    inline: false,
    rows: 2,
    placeholder: "e.g., Plot 14, MP Nagar Zone II, Bhopal, MP 462011",
  },
  discription: {
    label: "Description / Notes",
    type: "textarea",
    inline: false,
    rows: 2,
    placeholder:
      "e.g., Payment terms, preferred transport, or special notes...",
  },
};

export function PartyForm({
  initialData,
  onSaved,
}: {
  initialData?: Party | null;
  onSaved: () => void;
}) {
  const isEditMode = Boolean(initialData?.party_id);

  // Merge database row values into schema defaultValues when editing
  const schema = useMemo(
    () => withInitialValues(partyFormSchema, initialData),
    [initialData],
  );

  return (
    <DynamicForm
      key={initialData?.party_id ?? "new"}
      schema={schema}
      submitLabel={isEditMode ? "Update Party" : "Add Party"}
      onSubmit={async (values) => {
        if (isEditMode && initialData) {
          await updateParty(initialData.party_id, values);
        } else {
          await insertParty(values);
        }
        onSaved();
      }}
    />
  );
}

export function PartyInfo({
  data,
  onEdit,
  onDeleted,
}: {
  data: Party;
  onEdit: () => void;
  onDeleted: () => void;
}) {
  return (
    <DynamicInfo
      key={data.party_id}
      schema={partyFormSchema}
      data={data}
      onEdit={onEdit}
      onDelete={async () => {
        await deleteParty(data.party_id);
        onDeleted();
      }}
    />
  );
}
