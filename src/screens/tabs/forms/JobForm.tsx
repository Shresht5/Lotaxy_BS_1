import { useMemo } from "react";
import { DynamicForm } from "../../../component/Dynamic/DynamicForm";
import { DynamicInfo } from "../../../component/Dynamic/DynamicInfo";
import { withInitialValues } from "../../../component/WithInitialValues";
import { FormSchema } from "../../../global/type";
import { Job } from "../../../global/type/sql";
import { insertJob } from "../../../utils/sql/insert";
import { updateJob } from "../../../utils/sql/update";
import { deleteJob } from "../../../utils/sql/delete";

type JobFormValues = Omit<Job, "job_id" | "created_at" | "updated_at">;

export const jobFormSchema: FormSchema<JobFormValues> = {
  job_number: {
    label: "Job Number",
    type: "text",
    inline: true,
    required: true,
    placeholder: "e.g., JOB-2026-001",
  },
  job_type: {
    label: "Job Type",
    type: "select",
    inline: true,
    required: true,
    defaultValue: "Project",
    options: [
      { label: "Project", value: "Project" },
      { label: "Production Run", value: "Production" },
      { label: "Service / Maintenance", value: "Service" },
      { label: "Internal Task", value: "Internal" },
    ],
  },
  job_title: {
    label: "Job Title",
    type: "text",
    inline: true,
    required: true,
    placeholder: "Enter project or production title",
  },
  status: {
    label: "Status",
    type: "select",
    inline: true,
    required: true,
    defaultValue: "Not_Started",
    options: [
      { label: "Not Started", value: "Not_Started" },
      { label: "In Progress", value: "In_Progress" },
      { label: "On Hold", value: "On_Hold" },
      { label: "Completed", value: "Completed" },
      { label: "Cancelled", value: "Cancelled" },
    ],
  },
  party_id: {
    label: "Party / Client ID",
    type: "number",
    inline: true,
    decimal: false,
    placeholder: "Optional Party ID",
  },
  product_id: {
    label: "Product ID",
    type: "number",
    inline: true,
    decimal: false,
    placeholder: "Optional Product ID",
  },
  assigned_manager_id: {
    label: "Assigned Manager ID",
    type: "number",
    inline: true,
    decimal: false,
    placeholder: "Employee ID of manager",
  },
  done_percent: {
    label: "Completion (%)",
    type: "number",
    inline: true,
    decimal: false,
    required: true,
    defaultValue: 0,
    placeholder: "0 to 100",
  },
  start_date: {
    label: "Start Date",
    type: "date",
    inline: true,
    required: true,
    defaultValue: new Date().toISOString().split("T")[0],
  },
  target_end_date: {
    label: "Target End Date",
    type: "date",
    inline: true,
    required: true,
  },
  actual_end_date: {
    label: "Actual End Date",
    type: "date",
    inline: true,
  },
  estimated_cost: {
    label: "Estimated Cost",
    type: "number",
    inline: true,
    decimal: true,
    required: true,
    defaultValue: 0,
  },
  actual_cost: {
    label: "Actual Cost",
    type: "number",
    inline: true,
    decimal: true,
    required: true,
    defaultValue: 0,
  },
  description: {
    label: "Description",
    type: "textarea",
    inline: false,
    rows: 2,
    placeholder: "Scope, specifications, or deliverables...",
  },
  planning: {
    label: "Planning Steps",
    type: "textarea",
    inline: false,
    rows: 2,
    placeholder: "Milestones, BOM notes, or execution plan...",
  },
  job_done: {
    label: "Work Completed",
    type: "textarea",
    inline: false,
    rows: 2,
    placeholder: "Summary of progress made so far...",
  },
  next_job: {
    label: "Next Steps",
    type: "textarea",
    inline: false,
    rows: 2,
    placeholder: "Upcoming tasks or dependencies...",
  },
};

export function JobForm({
  initialData,
  onSaved,
}: {
  initialData?: Job | null;
  onSaved: () => void;
}) {
  const isEditMode = Boolean(initialData?.job_id);

  const schema = useMemo(
    () => withInitialValues(jobFormSchema, initialData),
    [initialData],
  );

  return (
    <DynamicForm
      key={initialData?.job_id ?? "new"}
      schema={schema}
      submitLabel={isEditMode ? "Update Job" : "Create Job"}
      onSubmit={async (values) => {
        const clampedPercent = Math.min(
          100,
          Math.max(0, Number(values.done_percent ?? 0)),
        );

        const payload: JobFormValues = {
          ...values,
          party_id: values.party_id ? Number(values.party_id) : null,
          product_id: values.product_id ? Number(values.product_id) : null,
          assigned_manager_id: values.assigned_manager_id
            ? Number(values.assigned_manager_id)
            : null,
          actual_end_date: values.actual_end_date?.trim() || null,
          done_percent: clampedPercent,
          estimated_cost: Number(values.estimated_cost ?? 0),
          actual_cost: Number(values.actual_cost ?? 0),
        };

        if (isEditMode && initialData) {
          await updateJob(initialData.job_id, payload);
        } else {
          await insertJob(payload);
        }
        onSaved();
      }}
    />
  );
}

export function JobInfo({
  data,
  onEdit,
  onDeleted,
}: {
  data: Job;
  onEdit: () => void;
  onDeleted: () => void;
}) {
  return (
    <DynamicInfo
      key={data.job_id}
      schema={jobFormSchema}
      data={data}
      onEdit={onEdit}
      onDelete={async () => {
        await deleteJob(data.job_id);
        onDeleted();
      }}
    />
  );
}
