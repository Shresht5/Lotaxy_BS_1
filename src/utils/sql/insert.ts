import { getDb } from "./db";
import {
  Attendance,
  Billing,
  Employee,
  Job,
  Party,
  PartyFollowup,
  Payment,
  Payroll,
  Product,
  StockLedger,
} from "../../global/type/sql";

type NewParty = Omit<Party, "party_id" | "created_at" | "updated_at">;
type NewPayment = Omit<Payment, "payment_id" | "created_at" | "updated_at">;
type NewProduct = Omit<Product, "product_id" | "created_at" | "updated_at">;
type NewBilling = Omit<Billing, "document_id" | "created_at" | "updated_at">;
type NewPFU = Omit<PartyFollowup, "followup_id" | "created_at" | "updated_at">;
type NewEmployee = Omit<Employee, "employee_id" | "created_at" | "updated_at">;
type NewJob = Omit<Job, "job_id" | "created_at" | "updated_at">;
type NewSL = Omit<StockLedger, "stockledger_id" | "created_at" | "updated_at">;
type NewAtt = Omit<Attendance, "attendance_id" | "created_at" | "updated_at">;
type NewPayroll = Omit<Payroll, "payroll_id" | "created_at" | "updated_at">;

// -----------------------------------------------------PARTY-----------------------------------------------------
export async function insertParty(
  party: NewParty,
): Promise<number | undefined> {
  const db = await getDb();

  const result = await db.execute(
    `INSERT INTO parties (
      party_type,
      name,
      company_name,
      gstin,
      phone,
      email,
      billing_address,
      discription,
      credit
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [
      party.party_type ?? "CUSTOMER",
      party.name.trim(),
      party.company_name?.trim() || null,
      party.gstin?.trim().toUpperCase() || null,
      party.phone?.trim() || null,
      party.email?.trim() || null,
      party.billing_address?.trim() || null,
      party.discription?.trim() || null,
      party.credit ?? 0.0,
    ],
  );

  return result.lastInsertId;
}

// -----------------------------------------------------Payment-----------------------------------------------------
export async function insertPayment(
  payment: NewPayment,
): Promise<number | undefined> {
  const db = await getDb();

  const result = await db.execute(
    `INSERT INTO payments (
      voucher_number,
      direction,
      company_account,
      party_id,
      party_account,
      payment_date,
      amount,
      payment_mode,
      transaction_ref,
      category,
      reason,
      status
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
    [
      payment.voucher_number?.trim() || null,
      payment.direction,
      payment.company_account?.trim() || null,
      payment.party_id ?? null,
      payment.party_account?.trim() || null,
      payment.payment_date.trim(),
      payment.amount,
      payment.payment_mode.trim(),
      payment.transaction_ref?.trim() || null,
      payment.category.trim(),
      payment.reason?.trim() || null,
      payment.status?.trim() || "Cleared",
    ],
  );

  return result.lastInsertId;
}

// -----------------------------------------------------Product-----------------------------------------------------
export async function insertProduct(
  product: NewProduct,
): Promise<number | undefined> {
  const db = await getDb();

  const result = await db.execute(
    `INSERT INTO products (
      sku,
      barcode,
      product_name,
      description,
      category_id,
      stocks,
      hsn_sac_code,
      tax_rate,
      cost_price,
      selling_price,
      reorder_level,
      status
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
    [
      product.sku.trim(),
      product.barcode?.trim() || null,
      product.product_name.trim(),
      product.description?.trim() || null,
      product.category_id ?? null,
      product.stocks ?? 0,
      product.hsn_sac_code?.trim() || null,
      product.tax_rate ?? 0.0,
      product.cost_price ?? 0.0,
      product.selling_price ?? 0.0,
      product.reorder_level ?? 10,
      product.status?.trim() || "Active",
    ],
  );

  return result.lastInsertId;
}

// -----------------------------------------------------BILLING-----------------------------------------------------
export async function insertBilling(
  billing: NewBilling,
): Promise<number | undefined> {
  const db = await getDb();

  const result = await db.execute(
    `INSERT INTO billings (
      document_type,
      document_number,
      parent_document_id,
      party_name,
      party_company_name,
      document_date,
      due_date,
      reference_number,
      place_of_supply,
      units,
      subtotal,
      discount_amount,
      tax_amount,
      grand_total,
      amount_paid,
      status,
      notes,
      terms_and_conditions
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)`,
    [
      billing.document_type.trim(),
      billing.document_number.trim(),
      billing.parent_document_id ?? null,
      billing.party_name?.trim() || null,
      billing.party_company_name?.trim() || null,
      billing.document_date.trim(),
      billing.due_date?.trim() || null,
      billing.reference_number?.trim() || null,
      billing.place_of_supply?.trim() || null,
      billing.units?.trim() || null,
      billing.subtotal ?? 0.0,
      billing.discount_amount ?? 0.0,
      billing.tax_amount ?? 0.0,
      billing.grand_total ?? 0.0,
      billing.amount_paid ?? 0.0,
      billing.status?.trim() || "Draft",
      billing.notes?.trim() || null,
      billing.terms_and_conditions?.trim() || null,
    ],
  );

  return result.lastInsertId;
}

// -----------------------------------------------------PARTIES FOLLOWUP-----------------------------------------------------
export async function insertPartyFollowup(
  followup: NewPFU,
): Promise<number | undefined> {
  const db = await getDb();

  const result = await db.execute(
    `INSERT INTO partiesfu (
      party_name,
      party_id,
      activity_type,
      subject,
      notes,
      scheduled_at,
      location_or_link,
      status,
      outcome
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [
      followup.party_name.trim(),
      followup.party_id ?? null,
      followup.activity_type.trim(),
      followup.subject.trim(),
      followup.notes?.trim() || null,
      followup.scheduled_at.trim(),
      followup.location_or_link?.trim() || null,
      followup.status?.trim() || "Scheduled",
      followup.outcome?.trim() || null,
    ],
  );

  return result.lastInsertId;
}

// -----------------------------------------------------EMPLOYEE-----------------------------------------------------
export async function insertEmployee(
  employee: NewEmployee,
): Promise<number | undefined> {
  const db = await getDb();

  const result = await db.execute(
    `INSERT INTO employees (
      first_name,
      last_name,
      email,
      phone_number,
      date_of_birth,
      gender,
      discription,
      hire_date,
      department,
      designation,
      employment_type,
      status,
      base_salary,
      work_mode
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
    [
      employee.first_name.trim(),
      employee.last_name.trim(),
      employee.email.trim().toLowerCase(),
      employee.phone_number?.trim() || null,
      employee.date_of_birth?.trim() || null,
      employee.gender?.trim() || null,
      employee.discription?.trim() || null,
      employee.hire_date.trim(),
      employee.department?.trim() || null,
      employee.designation?.trim() || null,
      employee.employment_type?.trim() || "Full-Time",
      employee.status?.trim() || "Active",
      employee.base_salary ?? null,
      employee.work_mode?.trim() || "Office",
    ],
  );

  return result.lastInsertId;
}

// -----------------------------------------------------JOBS-----------------------------------------------------
export async function insertJob(job: NewJob): Promise<number | undefined> {
  const db = await getDb();

  const result = await db.execute(
    `INSERT INTO jobs (
      job_number,
      job_type,
      job_title,
      description,
      party_id,
      product_id,
      assigned_manager_id,
      start_date,
      target_end_date,
      actual_end_date,
      planning,
      job_done,
      next_job,
      done_percent,
      status,
      estimated_cost,
      actual_cost
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)`,
    [
      job.job_number.trim(),
      job.job_type.trim(),
      job.job_title.trim(),
      job.description?.trim() || null,
      job.party_id ?? null,
      job.product_id ?? null,
      job.assigned_manager_id ?? null,
      job.start_date.trim(),
      job.target_end_date.trim(),
      job.actual_end_date?.trim() || null,
      job.planning?.trim() || null,
      job.job_done?.trim() || null,
      job.next_job?.trim() || null,
      job.done_percent ?? 0,
      job.status?.trim() || "Not_Started",
      job.estimated_cost ?? 0.0,
      job.actual_cost ?? 0.0,
    ],
  );

  return result.lastInsertId;
}

// -----------------------------------------------------STOCK LEDGER-----------------------------------------------------
export async function insertStockLedger(
  entry: NewSL,
): Promise<number | undefined> {
  const db = await getDb();

  const result = await db.execute(
    `INSERT INTO stockledger (
      transaction_number,
      product_id,
      warehouse,
      movement_type,
      status,
      quantity,
      unit_cost,
      party_id,
      transaction_date,
      expected_date,
      tracking_number,
      remarks
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
    [
      entry.transaction_number.trim(),
      entry.product_id ?? null,
      entry.warehouse?.trim() || null,
      entry.movement_type.trim(),
      entry.status.trim(),
      entry.quantity,
      entry.unit_cost ?? 0.0,
      entry.party_id ?? null,
      entry.transaction_date?.trim() || new Date().toISOString(),
      entry.expected_date?.trim() || null,
      entry.tracking_number?.trim() || null,
      entry.remarks?.trim() || null,
    ],
  );

  return result.lastInsertId;
}

// -----------------------------------------------------ATTENDANCE-----------------------------------------------------
export async function insertAttendance(
  attendance: NewAtt,
): Promise<number | undefined> {
  const db = await getDb();

  const result = await db.execute(
    `INSERT INTO attendance (
      employee_id,
      attendance_date,
      check_in,
      check_out,
      overtime_hours,
      status,
      is_late,
      remarks
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      attendance.employee_id,
      attendance.attendance_date.trim(),
      attendance.check_in?.trim() || null,
      attendance.check_out?.trim() || null,
      attendance.overtime_hours ?? 0.0,
      attendance.status?.trim() || "Present",
      attendance.is_late ?? false,
      attendance.remarks?.trim() || null,
    ],
  );

  return result.lastInsertId;
}

// -----------------------------------------------------PAYROLLS-----------------------------------------------------
export async function insertPayroll(
  payroll: NewPayroll,
): Promise<number | undefined> {
  const db = await getDb();

  const result = await db.execute(
    `INSERT INTO payrolls (
      payroll_number,
      employee_id,
      pay_month,
      pay_year,
      total_working_days,
      days_present,
      paid_leaves,
      unpaid_leaves,
      overtime_hours,
      base_salary,
      hra_allowance,
      other_allowances,
      overtime_pay,
      bonus,
      gross_salary,
      pf_deduction,
      esi_deduction,
      professional_tax,
      tds_deduction,
      loan_or_advance_deduction,
      leave_deduction,
      total_deductions,
      net_salary,
      payment_done,
      payment_date,
      status,
      remarks
    ) VALUES (
      $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
      $11, $12, $13, $14, $15, $16, $17, $18, $19, $20,
      $21, $22, $23, $24, $25, $26, $27
    )`,
    [
      payroll.payroll_number.trim(),
      payroll.employee_id,
      payroll.pay_month,
      payroll.pay_year,
      payroll.total_working_days ?? 26.0,
      payroll.days_present ?? 0.0,
      payroll.paid_leaves ?? 0.0,
      payroll.unpaid_leaves ?? 0.0,
      payroll.overtime_hours ?? 0.0,
      payroll.base_salary,
      payroll.hra_allowance ?? 0.0,
      payroll.other_allowances ?? 0.0,
      payroll.overtime_pay ?? 0.0,
      payroll.bonus ?? 0.0,
      payroll.gross_salary,
      payroll.pf_deduction ?? 0.0,
      payroll.esi_deduction ?? 0.0,
      payroll.professional_tax ?? 0.0,
      payroll.tds_deduction ?? 0.0,
      payroll.loan_or_advance_deduction ?? 0.0,
      payroll.leave_deduction ?? 0.0,
      payroll.total_deductions ?? 0.0,
      payroll.net_salary,
      payroll.payment_done ?? false,
      payroll.payment_date?.trim() || null,
      payroll.status?.trim() || "Draft",
      payroll.remarks?.trim() || null,
    ],
  );

  return result.lastInsertId;
}
