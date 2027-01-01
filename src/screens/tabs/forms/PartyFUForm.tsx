import { useEffect, useMemo, useState } from "react";
import { DynamicForm } from "../../../component/Dynamic/DynamicForm";
import { DynamicInfo } from "../../../component/Dynamic/DynamicInfo";
import { withInitialValues } from "../../../component/WithInitialValues";
import { FormSchema, SelectOption } from "../../../global/type";
import { Party, PartyFollowup } from "../../../global/type/sql";
import {
  searchEntityOptions,
  resolveEntityOption,
} from "../../../utils/sql/entitySearch";
import { searchTable } from "../../../utils/sql/select";
import { insertPartyFollowup } from "../../../utils/sql/insert";
import { updatePartyFollowup } from "../../../utils/sql/update";
import { deletePartyFollowup } from "../../../utils/sql/delete";

type PartyFollowupFormValues = Omit<
  PartyFollowup,
  "followup_id" | "created_at" | "updated_at"
>;

export const partyFollowupFormSchema: FormSchema<PartyFollowupFormValues> = {
  party_id: {
    label: "Link Party (Optional)",
    type: "search-select",
    inline: true,
    placeholder: "Type party ID or name...",
    onSearch: (q) => searchEntityOptions("parties", q),
  },
  party_name: {
    label: "Party / Lead Name",
    type: "text",
    inline: true,
    required: true,
    placeholder: "Auto-fills if party selected, or type lead name",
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
  const [initialPartyOpt, setInitialPartyOpt] = useState<SelectOption[]>([]);

  // Resolve linked party label when editing
  useEffect(() => {
    resolveEntityOption("parties", initialData?.party_id).then(
      setInitialPartyOpt,
    );
  }, [initialData?.party_id]);

  const schema = useMemo(() => {
    const baseWithPartyOpt: FormSchema<PartyFollowupFormValues> = {
      ...partyFollowupFormSchema,
      party_id: {
        ...partyFollowupFormSchema.party_id!,
        options: initialPartyOpt,
      },
    };

    const normalizedInitial = initialData
      ? {
          ...initialData,
          scheduled_at: initialData.scheduled_at.replace(" ", "T").slice(0, 16),
        }
      : null;

    return withInitialValues(baseWithPartyOpt, normalizedInitial);
  }, [initialData, initialPartyOpt]);

  return (
    <DynamicForm
      key={`${initialData?.followup_id ?? "new"}-${initialPartyOpt.length}`}
      schema={schema}
      submitLabel={isEditMode ? "Update Follow-up" : "Schedule Follow-up"}
      onSubmit={async (values) => {
        const formattedSchedule = values.scheduled_at.includes("T")
          ? `${values.scheduled_at.replace("T", " ")}:00`
          : values.scheduled_at;

        const selectedPartyId = values.party_id
          ? Number(values.party_id)
          : null;

        // Auto-fill party_name from database if user picked a party and left party_name blank
        let resolvedPartyName = values.party_name?.trim() || "";
        if (!resolvedPartyName && selectedPartyId) {
          const rows = await searchTable<Party>("parties", {
            filters: { party_id: selectedPartyId },
            limit: 1,
          });
          resolvedPartyName = rows[0]?.name || "Unknown Party";
        }

        const payload: PartyFollowupFormValues = {
          ...values,
          party_id: selectedPartyId,
          party_name: resolvedPartyName || "Unknown Party",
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
  const [partyOpt, setPartyOpt] = useState<SelectOption[]>([]);

  useEffect(() => {
    resolveEntityOption("parties", data.party_id).then(setPartyOpt);
  }, [data.party_id]);

  const infoSchema = useMemo(
    () => ({
      ...partyFollowupFormSchema,
      party_id: {
        ...partyFollowupFormSchema.party_id!,
        options: partyOpt,
      },
    }),
    [partyOpt],
  );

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
      schema={infoSchema}
      data={formattedData}
      onEdit={onEdit}
      onDelete={async () => {
        await deletePartyFollowup(data.followup_id);
        onDeleted();
      }}
    />
  );
}
