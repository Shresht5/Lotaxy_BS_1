import { useMemo } from "react";
import { DynamicForm } from "../../../component/Dynamic/DynamicForm";
import { DynamicInfo } from "../../../component/Dynamic/DynamicInfo";
import { withInitialValues } from "../../../component/WithInitialValues";
import { FormSchema } from "../../../global/type";
import { PartyFollowup } from "../../../global/type/sql";
import { insertPartyFollowup } from "../../../utils/sql/insert";
import { updatePartyFollowup } from "../../../utils/sql/update";
import { deletePartyFollowup } from "../../../utils/sql/delete";

type PartyFollowupFormValues = Omit<
  PartyFollowup,
  "followup_id" | "created_at" | "updated_at"
>;

export const partyFollowupFormSchema: FormSchema<PartyFollowupFormValues> = {
  party_name: {
    label: "Party / Lead Name",
    type: "text",
    inline: true,
    required: true,
    placeholder: "Contact or company name",
  },
  party_id: {
    label: "Party ID (Optional)",
    type: "number",
    inline: true,
    decimal: false,
    placeholder: "Linked Party ID",
  },
  activity_type: {
    label: "Activity Type",
    type: "select",
    inline: true,
    required: true,
    defaultValue: "Call",
    options: [
      { label: "Call", value: "Call" },
      { label: "Meeting", value: "Meeting" },
      { label: "Email / WhatsApp", value: "Email" },
      { label: "Reminder", value: "Reminder" },
      { label: "Site Visit", value: "Site Visit" },
    ],
  },
  scheduled_at: {
    label: "Scheduled Date & Time",
    type: "datetime-local",
    inline: true,
    required: true,
    defaultValue: new Date().toISOString().slice(0, 16),
  },
  subject: {
    label: "Subject",
    type: "text",
    inline: true,
    required: true,
    placeholder: "e.g., Payment follow-up or Demo call",
  },
  location_or_link: {
    label: "Location / Meeting Link",
    type: "text",
    inline: true,
    placeholder: "Office address or Google Meet / Zoom URL",
  },
  status: {
    label: "Status",
    type: "select",
    inline: true,
    required: true,
    defaultValue: "Scheduled",
    options: [
      { label: "Scheduled", value: "Scheduled" },
      { label: "Completed", value: "Completed" },
      { label: "Rescheduled", value: "Rescheduled" },
      { label: "Cancelled", value: "Cancelled" },
    ],
  },
  notes: {
    label: "Agenda / Notes",
    type: "textarea",
    inline: false,
    rows: 2,
    placeholder: "Discussion points or reminder details...",
  },
  outcome: {
    label: "Outcome / Summary",
    type: "textarea",
    inline: false,
    rows: 2,
    placeholder: "Fill after completing the follow-up...",
  },
};

export function PartyFollowupForm({
  initialData,
  onSaved,
}: {
  initialData?: PartyFollowup | null;
  onSaved: () => void;
}) {
  const isEditMode = Boolean(initialData?.followup_id);

  // Format SQLite 'YYYY-MM-DD HH:MM:SS' to 'YYYY-MM-DDTHH:MM' for datetime-local input
  const schema = useMemo(() => {
    const normalizedInitial = initialData
      ? {
          ...initialData,
          scheduled_at: initialData.scheduled_at.replace(" ", "T").slice(0, 16),
        }
      : null;

    return withInitialValues(partyFollowupFormSchema, normalizedInitial);
  }, [initialData]);

  return (
    <DynamicForm
      key={initialData?.followup_id ?? "new"}
      schema={schema}
      submitLabel={isEditMode ? "Update Follow-up" : "Schedule Follow-up"}
      onSubmit={async (values) => {
        const formattedSchedule = values.scheduled_at.includes("T")
          ? `${values.scheduled_at.replace("T", " ")}:00`
          : values.scheduled_at;

        const payload: PartyFollowupFormValues = {
          ...values,
          party_id: values.party_id ? Number(values.party_id) : null,
          scheduled_at: formattedSchedule,
        };

        if (isEditMode && initialData) {
          await updatePartyFollowup(initialData.followup_id, payload);
        } else {
          await insertPartyFollowup(payload);
        }
        onSaved();
      }}
    />
  );
}

export function PartyFollowupInfo({
  data,
  onEdit,
  onDeleted,
}: {
  data: PartyFollowup;
  onEdit: () => void;
  onDeleted: () => void;
}) {
  // Format 'YYYY-MM-DDTHH:MM:SS' cleanly as 'YYYY-MM-DD HH:MM' for read-only display
  const formattedData = useMemo(
    () => ({
      ...data,
      scheduled_at: data.scheduled_at
        ? data.scheduled_at.replace("T", " ").slice(0, 16)
        : "",
    }),
    [data],
  );

  return (
    <DynamicInfo
      key={data.followup_id}
      schema={partyFollowupFormSchema}
      data={formattedData}
      onEdit={onEdit}
      onDelete={async () => {
        await deletePartyFollowup(data.followup_id);
        onDeleted();
      }}
    />
  );
}
