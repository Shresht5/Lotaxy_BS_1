export interface Party {
  party_id: number;
  party_type?: "CUSTOMER" | "VENDOR" | "BOTH";
  name: string;
  company_name?: string | null;
  gstin?: string | null;
  phone?: string | null;
  email?: string | null;
  billing_address?: string | null;
  discription?: string | null; // Matches your exact column name in SQLite
  credit: number;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  payment_id: number;
  voucher_number?: string | null;
  direction: boolean; // true (1) = 'IN' (Receipt), false (0) = 'OUT' (Payment)
  company_account?: string | null;
  party_id?: number | null;
  party_account?: string | null;
  payment_date: string; // ISO format: 'YYYY-MM-DD'
  amount: number;
  payment_mode: string; // e.g., 'Cash', 'UPI', 'NEFT', 'Cheque'
  transaction_ref?: string | null; // e.g., 'PI-20111202001'
  category: string; // e.g., 'pi', 'invoice', 'salary', 'expense'
  reason?: string | null;
  status: string; // Default: 'Cleared'
  created_at: string;
  updated_at: string;
}

export interface Product {
  product_id: number;
  sku: string; // e.g., 'pro-000112'
  barcode?: string | null;
  product_name: string;
  description?: string | null;
  category_id?: number | null;
  stocks: number;
  hsn_sac_code?: string | null;
  tax_rate: number;
  cost_price: number;
  selling_price: number;
  reorder_level: number;
  status: string; // Default: 'Active'
  created_at: string;
  updated_at: string;
}

export interface Billing {
  document_id: number;
  document_type: string; // e.g., 'QUOTATION', 'PI', 'INVOICE', 'PO', 'CREDIT_NOTE'
  document_number: string; // e.g., 'PI-2026-01'
  parent_document_id?: number | null;
  party_name?: string | null;
  party_company_name?: string | null;
  document_date: string; // ISO format: 'YYYY-MM-DD'
  due_date?: string | null;
  reference_number?: string | null;
  place_of_supply?: "STATE" | "NATATIONAL" | "INTERNATIONAL" | string | null;
  units: string; // Stored as JSON string in SQLite (max 20 items)
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  grand_total: number;
  amount_paid: number;
  status: string; // Default: 'Draft'
  notes?: string | null;
  terms_and_conditions?: string | null;
  created_at: string;
  updated_at: string;
}

export interface PartyFollowup {
  followup_id: number;
  party_name: string;
  party_id?: number | null;
  activity_type: string; // e.g., 'Call', 'Meeting', 'Email', 'Reminder'
  subject: string;
  notes?: string | null;
  scheduled_at: string; // ISO format: 'YYYY-MM-DD HH:MM:SS'
  location_or_link?: string | null;
  status: string; // Default: 'Scheduled'
  outcome?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Employee {
  employee_id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone_number?: string | null;
  date_of_birth?: string | null;
  gender?: string | null;
  discription?: string | null; // Matches your exact column name in SQLite
  hire_date: string; // ISO format: 'YYYY-MM-DD'
  department?: string | null;
  designation?: string | null;
  employment_type: string; // Default: 'Full-Time'
  status: string; // Default: 'Active'
  base_salary?: number | null;
  work_mode: string; // Default: 'Office'
  created_at: string;
  updated_at: string;
}

export interface Job {
  job_id: number;
  job_number: string;
  job_type: string;
  job_title: string;
  description?: string | null;
  party_id?: number | null;
  product_id?: number | null;
  assigned_manager_id?: number | null;
  start_date: string; // ISO format: 'YYYY-MM-DD'
  target_end_date: string; // ISO format: 'YYYY-MM-DD'
  actual_end_date?: string | null;
  planning?: string | null;
  job_done?: string | null;
  next_job?: string | null;
  done_percent: number; // 0 to 100, Default: 0
  status: string; // Default: 'Not_Started'
  estimated_cost: number; // Default: 0.0
  actual_cost: number; // Default: 0.0
  created_at: string;
  updated_at: string;
}

export interface StockLedger {
  stockledger_id: number;
  transaction_number: string;
  product_id?: number | null;
  warehouse?: string | null;
  movement_type: "IN" | "OUT" | "ADJUSTMENT" | string;
  status:
    | "COMING"
    | "CAME"
    | "DISPATCHED"
    | "DELIVERED"
    | "RETURNED"
    | "DAMAGED"
    | string;
  quantity: number;
  unit_cost: number; // Default: 0.0
  party_id?: number | null;
  transaction_date: string; // Default: CURRENT_TIMESTAMP
  expected_date?: string | null;
  tracking_number?: string | null;
  remarks?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Attendance {
  attendance_id: number;
  employee_id: number;
  attendance_date: string; // ISO format: 'YYYY-MM-DD'
  check_in?: string | null;
  check_out?: string | null;
  overtime_hours: number; // Default: 0.0
  status: string; // Default: 'Present'
  is_late: boolean; // 0 = False, 1 = True (Default: 0)
  remarks?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Payroll {
  payroll_id: number;
  payroll_number: string;
  employee_id: number;
  pay_month: number; // 1 to 12
  pay_year: number;
  total_working_days: number; // Default: 26.0
  days_present: number; // Default: 0.0
  paid_leaves: number; // Default: 0.0
  unpaid_leaves: number; // Default: 0.0
  overtime_hours: number; // Default: 0.0
  base_salary: number;
  hra_allowance: number; // Default: 0.0
  other_allowances: number; // Default: 0.0
  overtime_pay: number; // Default: 0.0
  bonus: number; // Default: 0.0
  gross_salary: number;
  pf_deduction: number; // Default: 0.0
  esi_deduction: number; // Default: 0.0
  professional_tax: number; // Default: 0.0
  tds_deduction: number; // Default: 0.0
  loan_or_advance_deduction: number; // Default: 0.0
  leave_deduction: number; // Default: 0.0
  total_deductions: number; // Default: 0.0
  net_salary: number;
  payment_done: boolean; // 0 = False, 1 = True (Default: 0)
  payment_date?: string | null;
  status: string; // Default: 'Draft'
  remarks?: string | null;
  created_at: string;
  updated_at: string;
}
