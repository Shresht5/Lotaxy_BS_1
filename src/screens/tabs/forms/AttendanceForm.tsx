import { useMemo } from "react";
import { DynamicForm } from "../../../component/Dynamic/DynamicForm";
import { DynamicInfo } from "../../../component/Dynamic/DynamicInfo";
import { withInitialValues } from "../../../component/WithInitialValues";
import { FormSchema } from "../../../global/type";
import { Attendance } from "../../../global/type/sql";
import { insertAttendance } from "../../../utils/sql/insert";
import { updateAttendance } from "../../../utils/sql/update";
import { deleteAttendance } from "../../../utils/sql/delete";

type AttendanceFormValues = Omit<
  Attendance,
  "attendance_id" | "created_at" | "updated_at"
>;

export const attendanceFormSchema: FormSchema<AttendanceFormValues> = {
  employee_id: {
    label: "Employee ID",
    type: "number",
    inline: true,
    decimal: false,
    required: true,
    placeholder: "Enter Employee ID",
  },
  attendance_date: {
    label: "Attendance Date",
    type: "date",
    inline: true,
    required: true,
    defaultValue: new Date().toISOString().split("T")[0],
  },
  status: {
    label: "Status",
    type: "select",
    inline: true,
    required: true,
    defaultValue: "Present",
    options: [
      { label: "Present", value: "Present" },
      { label: "Absent", value: "Absent" },
      { label: "Half-Day", value: "Half-Day" },
      { label: "Leave", value: "Leave" },
      { label: "Holiday / Week-Off", value: "Holiday" },
    ],
  },
  is_late: {
    label: "Late Arrival",
    type: "boolean",
    inline: true,
    defaultValue: false,
  },
  check_in: {
    label: "Check-In Time",
    type: "text",
    inline: true,
    placeholder: "e.g., 09:30",
  },
  check_out: {
    label: "Check-Out Time",
    type: "text",
    inline: true,
    placeholder: "e.g., 18:30",
  },
  overtime_hours: {
    label: "Overtime Hours",
    type: "number",
    inline: true,
    decimal: true,
    required: true,
    defaultValue: 0,
  },
  remarks: {
    label: "Remarks",
    type: "textarea",
    inline: false,
    rows: 2,
    placeholder: "Leave reason, late note, or shift details...",
  },
};

export function AttendanceForm({
  initialData,
  onSaved,
}: {
  initialData?: Attendance | null;
  onSaved: () => void;
}) {
  const isEditMode = Boolean(initialData?.attendance_id);

  // Normalize SQLite integer booleans (0 / 1) to strict boolean for the checkbox
  const schema = useMemo(() => {
    const normalizedInitial = initialData
      ? {
          ...initialData,
          is_late: Boolean(initialData.is_late),
        }
      : null;

    return withInitialValues(attendanceFormSchema, normalizedInitial);
  }, [initialData]);

  return (
    <DynamicForm
      key={initialData?.attendance_id ?? "new"}
      schema={schema}
      submitLabel={isEditMode ? "Update Attendance" : "Mark Attendance"}
      onSubmit={async (values) => {
        const payload: AttendanceFormValues = {
          ...values,
          employee_id: Number(values.employee_id),
          check_in: values.check_in?.trim() || null,
          check_out: values.check_out?.trim() || null,
          overtime_hours: Number(values.overtime_hours ?? 0),
          is_late: Boolean(values.is_late),
        };

        if (isEditMode && initialData) {
          await updateAttendance(initialData.attendance_id, payload);
        } else {
          await insertAttendance(payload);
        }
        onSaved();
      }}
    />
  );
}

export function AttendanceInfo({
  data,
  onEdit,
  onDeleted,
}: {
  data: Attendance;
  onEdit: () => void;
  onDeleted: () => void;
}) {
  // Normalize SQLite integer booleans (0 / 1) for clean Yes/No badge rendering
  const normalizedData = useMemo(
    () => ({
      ...data,
      is_late: Boolean(data.is_late),
    }),
    [data],
  );

  return (
    <DynamicInfo
      key={data.attendance_id}
      schema={attendanceFormSchema}
      data={normalizedData}
      onEdit={onEdit}
      onDelete={async () => {
        await deleteAttendance(data.attendance_id);
        onDeleted();
      }}
    />
  );
}
