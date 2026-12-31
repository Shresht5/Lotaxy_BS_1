import { useMemo } from "react";
import { DynamicForm } from "../../../component/Dynamic/DynamicForm";
import { DynamicInfo } from "../../../component/Dynamic/DynamicInfo";
import { withInitialValues } from "../../../component/WithInitialValues";
import { FormSchema } from "../../../global/type";
import { Employee } from "../../../global/type/sql";
import { insertEmployee } from "../../../utils/sql/insert";
import { updateEmployee } from "../../../utils/sql/update";
import { deleteEmployee } from "../../../utils/sql/delete";

type EmployeeFormValues = Omit<
  Employee,
  "employee_id" | "created_at" | "updated_at"
>;

export const employeeFormSchema: FormSchema<EmployeeFormValues> = {
  first_name: {
    label: "First Name",
    type: "text",
    inline: true,
    required: true,
    placeholder: "e.g., Aarav",
  },
  last_name: {
    label: "Last Name",
    type: "text",
    inline: true,
    required: true,
    placeholder: "e.g., Sharma",
  },
  email: {
    label: "Email",
    type: "text",
    inline: true,
    required: true,
    placeholder: "aarav@company.com",
  },
  phone_number: {
    label: "Phone Number",
    type: "text",
    inline: true,
    placeholder: "+91 98765 43210",
  },
  date_of_birth: {
    label: "Date of Birth",
    type: "date",
    inline: true,
  },
  gender: {
    label: "Gender",
    type: "select",
    inline: true,
    defaultValue: "",
    options: [
      { label: "Select Gender", value: "" },
      { label: "Male", value: "Male" },
      { label: "Female", value: "Female" },
      { label: "Other", value: "Other" },
    ],
  },
  hire_date: {
    label: "Hire Date",
    type: "date",
    inline: true,
    required: true,
    defaultValue: new Date().toISOString().split("T")[0],
  },
  department: {
    label: "Department",
    type: "text",
    inline: true,
    placeholder: "e.g., Sales, Production, Accounts",
  },
  designation: {
    label: "Designation",
    type: "text",
    inline: true,
    placeholder: "e.g., Manager, Technician",
  },
  employment_type: {
    label: "Employment Type",
    type: "select",
    inline: true,
    required: true,
    defaultValue: "Full-Time",
    options: [
      { label: "Full-Time", value: "Full-Time" },
      { label: "Part-Time", value: "Part-Time" },
      { label: "Contract", value: "Contract" },
      { label: "Intern", value: "Intern" },
    ],
  },
  work_mode: {
    label: "Work Mode",
    type: "select",
    inline: true,
    required: true,
    defaultValue: "Office",
    options: [
      { label: "Office", value: "Office" },
      { label: "On-Site / Field", value: "On-Site" },
      { label: "Remote", value: "Remote" },
      { label: "Hybrid", value: "Hybrid" },
    ],
  },
  base_salary: {
    label: "Base Salary",
    type: "number",
    inline: true,
    decimal: true,
    placeholder: "Monthly base pay",
  },
  status: {
    label: "Status",
    type: "select",
    inline: true,
    required: true,
    defaultValue: "Active",
    options: [
      { label: "Active", value: "Active" },
      { label: "On Leave", value: "On Leave" },
      { label: "Inactive", value: "Inactive" },
      { label: "Terminated", value: "Terminated" },
    ],
  },
  discription: {
    label: "Description / Notes",
    type: "textarea",
    inline: false,
    rows: 2,
    placeholder: "Additional employee notes, skills, or address...",
  },
};

export function EmployeeForm({
  initialData,
  onSaved,
}: {
  initialData?: Employee | null;
  onSaved: () => void;
}) {
  const isEditMode = Boolean(initialData?.employee_id);

  const schema = useMemo(
    () => withInitialValues(employeeFormSchema, initialData),
    [initialData],
  );

  return (
    <DynamicForm
      key={initialData?.employee_id ?? "new"}
      schema={schema}
      submitLabel={isEditMode ? "Update Employee" : "Add Employee"}
      onSubmit={async (values) => {
        const payload: EmployeeFormValues = {
          ...values,
          gender: values.gender?.trim() || null,
          date_of_birth: values.date_of_birth?.trim() || null,
          base_salary:
            values.base_salary !== undefined &&
            values.base_salary !== null &&
            String(values.base_salary) !== ""
              ? Number(values.base_salary)
              : null,
        };

        if (isEditMode && initialData) {
          await updateEmployee(initialData.employee_id, payload);
        } else {
          await insertEmployee(payload);
        }
        onSaved();
      }}
    />
  );
}

export function EmployeeInfo({
  data,
  onEdit,
  onDeleted,
}: {
  data: Employee;
  onEdit: () => void;
  onDeleted: () => void;
}) {
  return (
    <DynamicInfo
      key={data.employee_id}
      schema={employeeFormSchema}
      data={data}
      onEdit={onEdit}
      onDelete={async () => {
        await deleteEmployee(data.employee_id);
        onDeleted();
      }}
    />
  );
}
