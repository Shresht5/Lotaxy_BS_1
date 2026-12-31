import { getDb } from "./db";

// -----------------------------------------------------PARTY-----------------------------------------------------
export async function deleteParty(party_id: number): Promise<number> {
  const db = await getDb();

  const result = await db.execute(`DELETE FROM parties WHERE party_id = $1`, [
    party_id,
  ]);

  return result.rowsAffected;
}

// -----------------------------------------------------PAYMENT-----------------------------------------------------
export async function deletePayment(payment_id: number): Promise<number> {
  const db = await getDb();

  const result = await db.execute(
    `DELETE FROM payments WHERE payment_id = $1`,
    [payment_id],
  );

  return result.rowsAffected;
}

// -----------------------------------------------------PRODUCT-----------------------------------------------------
export async function deleteProduct(product_id: number): Promise<number> {
  const db = await getDb();

  const result = await db.execute(
    `DELETE FROM products WHERE product_id = $1`,
    [product_id],
  );

  return result.rowsAffected;
}

// -----------------------------------------------------BILLING-----------------------------------------------------
export async function deleteBilling(document_id: number): Promise<number> {
  const db = await getDb();

  const result = await db.execute(
    `DELETE FROM billings WHERE document_id = $1`,
    [document_id],
  );

  return result.rowsAffected;
}

// -----------------------------------------------------PARTIES FOLLOWUP-----------------------------------------------------
export async function deletePartyFollowup(
  followup_id: number,
): Promise<number> {
  const db = await getDb();

  const result = await db.execute(
    `DELETE FROM partiesfu WHERE followup_id = $1`,
    [followup_id],
  );

  return result.rowsAffected;
}

// -----------------------------------------------------EMPLOYEE-----------------------------------------------------
export async function deleteEmployee(employee_id: number): Promise<number> {
  const db = await getDb();

  const result = await db.execute(
    `DELETE FROM employees WHERE employee_id = $1`,
    [employee_id],
  );

  return result.rowsAffected;
}

// -----------------------------------------------------JOBS-----------------------------------------------------
export async function deleteJob(job_id: number): Promise<number> {
  const db = await getDb();

  const result = await db.execute(`DELETE FROM jobs WHERE job_id = $1`, [
    job_id,
  ]);

  return result.rowsAffected;
}

// -----------------------------------------------------STOCK LEDGER-----------------------------------------------------
export async function deleteStockLedger(
  stockledger_id: number,
): Promise<number> {
  const db = await getDb();

  const result = await db.execute(
    `DELETE FROM stockledger WHERE stockledger_id = $1`,
    [stockledger_id],
  );

  return result.rowsAffected;
}

// -----------------------------------------------------ATTENDANCE-----------------------------------------------------
export async function deleteAttendance(attendance_id: number): Promise<number> {
  const db = await getDb();

  const result = await db.execute(
    `DELETE FROM attendance WHERE attendance_id = $1`,
    [attendance_id],
  );

  return result.rowsAffected;
}

// -----------------------------------------------------PAYROLLS-----------------------------------------------------
export async function deletePayroll(payroll_id: number): Promise<number> {
  const db = await getDb();

  const result = await db.execute(
    `DELETE FROM payrolls WHERE payroll_id = $1`,
    [payroll_id],
  );

  return result.rowsAffected;
}
