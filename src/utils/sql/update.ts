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
export async function updateParty(
  party_id: number,
  party: NewParty,
): Promise<number> {
  const db = await getDb();

  const result = await db.execute(
    `UPDATE parties SET
      party_type = $1,
      name = $2,
      company_name = $3,
      gstin = $4,
      phone = $5,
      email = $6,
      billing_address = $7,
      discription = $8,
      credit = $9,
      updated_at = CURRENT_TIMESTAMP
    WHERE party_id = $10`,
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
      party_id,
    ],
  );

  return result.rowsAffected;
}

// -----------------------------------------------------PAYMENT-----------------------------------------------------
export async function updatePayment(
  payment_id: number,
  payment: NewPayment,
): Promise<number> {
  const db = await getDb();

  const result = await db.execute(
    `UPDATE payments SET
      voucher_number = $1,
      direction = $2,
      company_account = $3,
      party_id = $4,
      party_account = $5,
      payment_date = $6,
      amount = $7,
      payment_mode = $8,
      transaction_ref = $9,
      category = $10,
      reason = $11,
      status = $12,
      updated_at = CURRENT_TIMESTAMP
    WHERE payment_id = $13`,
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
      payment_id,
    ],
  );

  return result.rowsAffected;
}

// -----------------------------------------------------PRODUCT-----------------------------------------------------
export async function updateProduct(
  product_id: number,
  product: NewProduct,
): Promise<number> {
  const db = await getDb();

  const result = await db.execute(
    `UPDATE products SET
      sku = $1,
      barcode = $2,
      product_name = $3,
      description = $4,
      category_id = $5,
      stocks = $6,
      hsn_sac_code = $7,
      tax_rate = $8,
      cost_price = $9,
      selling_price = $10,
      reorder_level = $11,
      status = $12,
      updated_at = CURRENT_TIMESTAMP
    WHERE product_id = $13`,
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
      product_id,
    ],
  );

  return result.rowsAffected;
}

// -----------------------------------------------------BILLING-----------------------------------------------------
export async function updateBilling(
  document_id: number,
  billing: NewBilling,
): Promise<number> {
  const db = await getDb();

  const result = await db.execute(
    `UPDATE billings SET
      document_type = $1,
      document_number = $2,
      parent_document_id = $3,
      party_name = $4,
      party_company_name = $5,
      document_date = $6,
      due_date = $7,
      reference_number = $8,
      place_of_supply = $9,
      units = $10,
      subtotal = $11,
      discount_amount = $12,
      tax_amount = $13,
      grand_total = $14,
      amount_paid = $15,
      status = $16,
      notes = $17,
      terms_and_conditions = $18,
      updated_at = CURRENT_TIMESTAMP
    WHERE document_id = $19`,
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
      document_id,
    ],
  );

  return result.rowsAffected;
}

// -----------------------------------------------------PARTIES FOLLOWUP-----------------------------------------------------
export async function updatePartyFollowup(
  followup_id: number,
  followup: NewPFU,
): Promise<number> {
  const db = await getDb();

  const result = await db.execute(
    `UPDATE partiesfu SET
      party_name = $1,
      party_id = $2,
      activity_type = $3,
      subject = $4,
      notes = $5,
      scheduled_at = $6,
      location_or_link = $7,
      status = $8,
      outcome = $9,
      updated_at = CURRENT_TIMESTAMP
    WHERE followup_id = $10`,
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
      followup_id,
    ],
  );

  return result.rowsAffected;
}

// -----------------------------------------------------EMPLOYEE-----------------------------------------------------
export async function updateEmployee(
  employee_id: number,
  employee: NewEmployee,
): Promise<number> {
  const db = await getDb();

  const result = await db.execute(
    `UPDATE employees SET
      first_name = $1,
      last_name = $2,
      email = $3,
      phone_number = $4,
      date_of_birth = $5,
      gender = $6,
      discription = $7,
      hire_date = $8,
      department = $9,
      designation = $10,
      employment_type = $11,
      status = $12,
      base_salary = $13,
      work_mode = $14,
      updated_at = CURRENT_TIMESTAMP
    WHERE employee_id = $15`,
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
      employee_id,
    ],
  );

  return result.rowsAffected;
}

// -----------------------------------------------------JOBS-----------------------------------------------------
export async function updateJob(job_id: number, job: NewJob): Promise<number> {
  const db = await getDb();

  const result = await db.execute(
    `UPDATE jobs SET
      job_number = $1,
      job_type = $2,
      job_title = $3,
      description = $4,
      party_id = $5,
      product_id = $6,
      assigned_manager_id = $7,
      start_date = $8,
      target_end_date = $9,
      actual_end_date = $10,
      planning = $11,
      job_done = $12,
      next_job = $13,
      done_percent = $14,
      status = $15,
      estimated_cost = $16,
      actual_cost = $17,
      updated_at = CURRENT_TIMESTAMP
    WHERE job_id = $18`,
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
      job_id,
    ],
  );

  return result.rowsAffected;
}

// -----------------------------------------------------STOCK LEDGER-----------------------------------------------------
export async function updateStockLedger(
  stockledger_id: number,
  entry: NewSL,
): Promise<number> {
  const db = await getDb();

  const result = await db.execute(
    `UPDATE stockledger SET
      transaction_number = $1,
      product_id = $2,
      warehouse = $3,
      movement_type = $4,
      status = $5,
      quantity = $6,
      unit_cost = $7,
      party_id = $8,
      transaction_date = $9,
      expected_date = $10,
      tracking_number = $11,
      remarks = $12,
      updated_at = CURRENT_TIMESTAMP
    WHERE stockledger_id = $13`,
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
      stockledger_id,
    ],
  );

  return result.rowsAffected;
}

// -----------------------------------------------------ATTENDANCE-----------------------------------------------------
export async function updateAttendance(
  attendance_id: number,
  attendance: NewAtt,
): Promise<number> {
  const db = await getDb();

  const result = await db.execute(
    `UPDATE attendance SET
      employee_id = $1,
      attendance_date = $2,
      check_in = $3,
      check_out = $4,
      overtime_hours = $5,
      status = $6,
      is_late = $7,
      remarks = $8,
      updated_at = CURRENT_TIMESTAMP
    WHERE attendance_id = $9`,
    [
      attendance.employee_id,
      attendance.attendance_date.trim(),
      attendance.check_in?.trim() || null,
      attendance.check_out?.trim() || null,
      attendance.overtime_hours ?? 0.0,
      attendance.status?.trim() || "Present",
      attendance.is_late ?? false,
      attendance.remarks?.trim() || null,
      attendance_id,
    ],
  );

  return result.rowsAffected;
}

// -----------------------------------------------------PAYROLLS-----------------------------------------------------
export async function updatePayroll(
  payroll_id: number,
  payroll: NewPayroll,
): Promise<number> {
  const db = await getDb();

  const result = await db.execute(
    `UPDATE payrolls SET
      payroll_number = $1,
      employee_id = $2,
      pay_month = $3,
      pay_year = $4,
      total_working_days = $5,
      days_present = $6,
      paid_leaves = $7,
      unpaid_leaves = $8,
      overtime_hours = $9,
      base_salary = $10,
      hra_allowance = $11,
      other_allowances = $12,
      overtime_pay = $13,
      bonus = $14,
      gross_salary = $15,
      pf_deduction = $16,
      esi_deduction = $17,
      professional_tax = $18,
      tds_deduction = $19,
      loan_or_advance_deduction = $20,
      leave_deduction = $21,
      total_deductions = $22,
      net_salary = $23,
      payment_done = $24,
      payment_date = $25,
      status = $26,
      remarks = $27,
      updated_at = CURRENT_TIMESTAMP
    WHERE payroll_id = $28`,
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
      payroll_id,
    ],
  );

  return result.rowsAffected;
}
