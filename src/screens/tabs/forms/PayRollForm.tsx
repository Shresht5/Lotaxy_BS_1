import { useEffect, useMemo, useState } from "react";
import { DynamicForm } from "../../../component/Dynamic/DynamicForm";
import { DynamicInfo } from "../../../component/Dynamic/DynamicInfo";
import { withInitialValues } from "../../../component/WithInitialValues";
import { FormSchema, SelectOption } from "../../../global/type";
import { Payroll } from "../../../global/type/sql";
import {
  searchEntityOptions,
  resolveEntityOption,
} from "../../../utils/sql/entitySearch";
import { insertPayroll } from "../../../utils/sql/insert";
import { updatePayroll } from "../../../utils/sql/update";
import { deletePayroll } from "../../../utils/sql/delete";

type PayrollFormValues = Omit<
  Payroll,
  "payroll_id" | "created_at" | "updated_at"
>;

const now = new Date();

export const payrollFormSchema: FormSchema<PayrollFormValues> = {
  payroll_number: {
    label: "Payroll Number",
    type: "text",
    inline: true,
    required: true,
    placeholder: "e.g., PAY-2027-01-001",
  },
  employee_id: {
    label: "Employee (Search ID or Name)",
    type: "search-select",
    inline: true,
    required: true,
    placeholder: "Type employee ID or name...",
    onSearch: (q) => searchEntityOptions("employees", q),
  },
  pay_month: {
    label: "Pay Month",
    type: "select",
    inline: true,
    required: true,
    defaultValue: now.getMonth() + 1,
    options: [
      { label: "January (1)", value: 1 },
      { label: "February (2)", value: 2 },
      { label: "March (3)", value: 3 },
      { label: "April (4)", value: 4 },
      { label: "May (5)", value: 5 },
      { label: "June (6)", value: 6 },
      { label: "July (7)", value: 7 },
      { label: "August (8)", value: 8 },
      { label: "September (9)", value: 9 },
      { label: "October (10)", value: 10 },
      { label: "November (11)", value: 11 },
      { label: "December (12)", value: 12 },
    ],
  },
  pay_year: {
    label: "Pay Year",
    type: "number",
    inline: true,
    decimal: false,
    required: true,
    defaultValue: now.getFullYear(),
  },
  total_working_days: {
    label: "Working Days",
    type: "number",
    inline: true,
    decimal: true,
    required: true,
    defaultValue: 26,
  },
  days_present: {
    label: "Days Present",
    type: "number",
    inline: true,
    decimal: true,
    required: true,
    defaultValue: 0,
  },
  paid_leaves: {
    label: "Paid Leaves",
    type: "number",
    inline: true,
    decimal: true,
    defaultValue: 0,
  },
  unpaid_leaves: {
    label: "Unpaid Leaves",
    type: "number",
    inline: true,
    decimal: true,
    defaultValue: 0,
  },
  overtime_hours: {
    label: "Overtime Hours",
    type: "number",
    inline: true,
    decimal: true,
    defaultValue: 0,
  },
  base_salary: {
    label: "Base Salary",
    type: "number",
    inline: true,
    decimal: true,
    required: true,
    defaultValue: 0,
  },
  hra_allowance: {
    label: "HRA Allowance",
    type: "number",
    inline: true,
    decimal: true,
    defaultValue: 0,
  },
  other_allowances: {
    label: "Other Allowances",
    type: "number",
    inline: true,
    decimal: true,
    defaultValue: 0,
  },
  overtime_pay: {
    label: "Overtime Pay",
    type: "number",
    inline: true,
    decimal: true,
    defaultValue: 0,
  },
  bonus: {
    label: "Bonus / Incentives",
    type: "number",
    inline: true,
    decimal: true,
    defaultValue: 0,
  },
  gross_salary: {
    label: "Gross Salary",
    type: "number",
    inline: true,
    decimal: true,
    required: true,
    defaultValue: 0,
  },
  pf_deduction: {
    label: "PF Deduction",
    type: "number",
    inline: true,
    decimal: true,
    defaultValue: 0,
  },
  esi_deduction: {
    label: "ESI Deduction",
    type: "number",
    inline: true,
    decimal: true,
    defaultValue: 0,
  },
  professional_tax: {
    label: "Professional Tax (PT)",
    type: "number",
    inline: true,
    decimal: true,
    defaultValue: 0,
  },
  tds_deduction: {
    label: "TDS Deduction",
    type: "number",
    inline: true,
    decimal: true,
    defaultValue: 0,
  },
  loan_or_advance_deduction: {
    label: "Loan / Advance Deduction",
    type: "number",
    inline: true,
    decimal: true,
    defaultValue: 0,
  },
  leave_deduction: {
    label: "Leave Deduction",
    type: "number",
    inline: true,
    decimal: true,
    defaultValue: 0,
  },
  total_deductions: {
    label: "Total Deductions",
    type: "number",
    inline: true,
    decimal: true,
    defaultValue: 0,
  },
  net_salary: {
    label: "Net Salary (Payable)",
    type: "number",
    inline: true,
    decimal: true,
    required: true,
    defaultValue: 0,
  },
  status: {
    label: "Status",
    type: "select",
    inline: true,
    required: true,
    defaultValue: "Draft",
    options: [
      { label: "Draft", value: "Draft" },
      { label: "Processed / Approved", value: "Processed" },
      { label: "Paid", value: "Paid" },
      { label: "On Hold", value: "On Hold" },
    ],
  },
  payment_done: {
    label: "Payment Done",
    type: "boolean",
    inline: true,
    defaultValue: false,
  },
  payment_date: {
    label: "Payment Date",
    type: "date",
    inline: true,
  },
  remarks: {
    label: "Remarks",
    type: "textarea",
    inline: false,
    rows: 2,
    placeholder: "Payslip notes, payment reference, or adjustment reasons...",
  },
};

export function PayrollForm({
  initialData,
  onSaved,
}: {
  initialData?: Payroll | null;
  onSaved: () => void;
}) {
  const isEditMode = Boolean(initialData?.payroll_id);
  const [employeeOpt, setEmployeeOpt] = useState<SelectOption[]>([]);

  useEffect(() => {
    resolveEntityOption("employees", initialData?.employee_id).then(
      setEmployeeOpt,
    );
  }, [initialData?.employee_id]);

  // Normalize SQLite integer booleans (0 / 1) & merge resolved employee label
  const schema = useMemo(() => {
    const baseWithOpt: FormSchema<PayrollFormValues> = {
      ...payrollFormSchema,
      employee_id: {
        ...payrollFormSchema.employee_id!,
        options: employeeOpt,
      },
    };

    const normalizedInitial = initialData
      ? {
          ...initialData,
          payment_done: Boolean(initialData.payment_done),
        }
      : null;

    return withInitialValues(baseWithOpt, normalizedInitial);
  }, [initialData, employeeOpt]);

  return (
    <DynamicForm
      key={`${initialData?.payroll_id ?? "new"}-${employeeOpt.length}`}
      schema={schema}
      submitLabel={isEditMode ? "Update Payroll" : "Save Payroll"}
      onSubmit={async (values) => {
        const baseSalary = Number(values.base_salary ?? 0);
        const hra = Number(values.hra_allowance ?? 0);
        const otherAllow = Number(values.other_allowances ?? 0);
        const overtimePay = Number(values.overtime_pay ?? 0);
        const bonus = Number(values.bonus ?? 0);

        const computedGross =
          baseSalary + hra + otherAllow + overtimePay + bonus;
        const grossSalary =
          Number(values.gross_salary ?? 0) > 0
            ? Number(values.gross_salary)
            : computedGross;

        const pf = Number(values.pf_deduction ?? 0);
        const esi = Number(values.esi_deduction ?? 0);
        const pt = Number(values.professional_tax ?? 0);
        const tds = Number(values.tds_deduction ?? 0);
        const loan = Number(values.loan_or_advance_deduction ?? 0);
        const leaveDed = Number(values.leave_deduction ?? 0);

        const computedDeductions = pf + esi + pt + tds + loan + leaveDed;
        const totalDeductions =
          Number(values.total_deductions ?? 0) > 0
            ? Number(values.total_deductions)
            : computedDeductions;

        const netSalary =
          Number(values.net_salary ?? 0) > 0
            ? Number(values.net_salary)
            : grossSalary - totalDeductions;

        const payload: PayrollFormValues = {
          ...values,
          employee_id: Number(values.employee_id),
          pay_month: Number(values.pay_month),
          pay_year: Number(values.pay_year),
          total_working_days: Number(values.total_working_days ?? 26),
          days_present: Number(values.days_present ?? 0),
          paid_leaves: Number(values.paid_leaves ?? 0),
          unpaid_leaves: Number(values.unpaid_leaves ?? 0),
          overtime_hours: Number(values.overtime_hours ?? 0),
          base_salary: baseSalary,
          hra_allowance: hra,
          other_allowances: otherAllow,
          overtime_pay: overtimePay,
          bonus: bonus,
          gross_salary: grossSalary,
          pf_deduction: pf,
          esi_deduction: esi,
          professional_tax: pt,
          tds_deduction: tds,
          loan_or_advance_deduction: loan,
          leave_deduction: leaveDed,
          total_deductions: totalDeductions,
          net_salary: netSalary,
          payment_done: Boolean(values.payment_done),
          payment_date: values.payment_date?.trim() || null,
        };

        if (isEditMode && initialData) {
          await updatePayroll(initialData.payroll_id, payload);
        } else {
          await insertPayroll(payload);
        }
        onSaved();
      }}
    />
  );
}

export function PayrollInfo({
  data,
  onEdit,
  onDeleted,
}: {
  data: Payroll;
  onEdit: () => void;
  onDeleted: () => void;
}) {
  const [employeeOpt, setEmployeeOpt] = useState<SelectOption[]>([]);

  useEffect(() => {
    resolveEntityOption("employees", data.employee_id).then(setEmployeeOpt);
  }, [data.employee_id]);

  const infoSchema = useMemo(
    () => ({
      ...payrollFormSchema,
      employee_id: {
        ...payrollFormSchema.employee_id!,
        options: employeeOpt,
      },
    }),
    [employeeOpt],
  );

  // Normalize SQLite integer booleans (0 / 1) for clean Yes/No badge rendering
  const normalizedData = useMemo(
    () => ({
      ...data,
      payment_done: Boolean(data.payment_done),
    }),
    [data],
  );

  return (
    <DynamicInfo
      key={data.payroll_id}
      schema={infoSchema}
      data={normalizedData}
      onEdit={onEdit}
      onDelete={async () => {
        await deletePayroll(data.payroll_id);
        onDeleted();
      }}
    />
  );
}
