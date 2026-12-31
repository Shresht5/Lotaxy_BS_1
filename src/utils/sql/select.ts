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

const MAX_LIMIT = 20;

function clampLimit(limit?: number): number {
  if (!limit || limit <= 0) return MAX_LIMIT;
  return Math.min(limit, MAX_LIMIT);
}

// 1. Strict Whitelist: Only these tables and columns can ever be queried dynamically
const TABLE_CONFIG = {
  parties: {
    pk: "party_id",
    orderBy: "created_at DESC",
    searchable: [
      "name",
      "company_name",
      "gstin",
      "phone",
      "email",
      "party_type",
    ],
  },
  payments: {
    pk: "payment_id",
    orderBy: "payment_date DESC, created_at DESC",
    searchable: [
      "voucher_number",
      "transaction_ref",
      "category",
      "payment_mode",
      "status",
    ],
  },
  products: {
    pk: "product_id",
    orderBy: "created_at DESC",
    searchable: ["sku", "barcode", "product_name", "hsn_sac_code", "status"],
  },
  billings: {
    pk: "document_id",
    orderBy: "document_date DESC, created_at DESC",
    searchable: [
      "document_number",
      "party_name",
      "party_company_name",
      "reference_number",
      "document_type",
      "status",
    ],
  },
  partiesfu: {
    pk: "followup_id",
    orderBy: "scheduled_at DESC",
    searchable: ["party_name", "subject", "activity_type", "status"],
  },
  employees: {
    pk: "employee_id",
    orderBy: "created_at DESC",
    searchable: [
      "first_name",
      "last_name",
      "email",
      "phone_number",
      "department",
      "designation",
      "status",
    ],
  },
  jobs: {
    pk: "job_id",
    orderBy: "start_date DESC, created_at DESC",
    searchable: ["job_number", "job_title", "job_type", "status"],
  },
  stockledger: {
    pk: "stockledger_id",
    orderBy: "transaction_date DESC, created_at DESC",
    searchable: [
      "transaction_number",
      "warehouse",
      "movement_type",
      "tracking_number",
      "status",
    ],
  },
  attendance: {
    pk: "attendance_id",
    orderBy: "attendance_date DESC, created_at DESC",
    searchable: ["attendance_date", "status"],
  },
  payrolls: {
    pk: "payroll_id",
    orderBy: "pay_year DESC, pay_month DESC, created_at DESC",
    searchable: ["payroll_number", "status"],
  },
} as const;

type TableName = keyof typeof TABLE_CONFIG;

export interface SearchOptions<T> {
  query?: string; // Global search box text (searches all searchable columns via OR)
  filters?: Partial<T>; // Exact column filters e.g. { status: "Active", party_id: 5 }
  offset?: number;
  limit?: number;
}

// 2. Single Reusable Query Builder
export async function searchTable<T>(
  table: TableName,
  options: SearchOptions<T> = {},
): Promise<T[]> {
  const config = TABLE_CONFIG[table];
  if (!config) throw new Error(`Invalid table: ${table}`);

  const db = await getDb();
  const conditions: string[] = [];
  const params: unknown[] = [];

  // A. Global text search across whitelisted columns (OR condition)
  const cleanQuery = options.query?.trim();
  if (cleanQuery) {
    const orClauses = config.searchable.map((col) => {
      params.push(`%${cleanQuery}%`);
      return `${col} LIKE $${params.length}`;
    });
    conditions.push(`(${orClauses.join(" OR ")})`);
  }

  // B. Exact field filters (AND condition)
  if (options.filters) {
    for (const [key, value] of Object.entries(options.filters)) {
      if (value === undefined || value === null || value === "") continue;

      // Security check: column must be in searchable list or be the primary key / foreign key
      const isAllowed =
        (config.searchable as readonly string[]).includes(key) ||
        key === config.pk ||
        key.endsWith("_id");

      if (!isAllowed) {
        throw new Error(
          `Unauthorized filter column "${key}" on table "${table}"`,
        );
      }

      params.push(value);
      conditions.push(`${key} = $${params.length}`);
    }
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  // C. Enforce strict 20-row cap
  const safeLimit = clampLimit(options.limit);
  const safeOffset = Math.max(0, options.offset ?? 0);

  params.push(safeLimit);
  const limitParam = `$${params.length}`;

  params.push(safeOffset);
  const offsetParam = `$${params.length}`;

  const sql = `
    SELECT * FROM ${table}
    ${whereClause}
    ORDER BY ${config.orderBy}
    LIMIT ${limitParam} OFFSET ${offsetParam}
  `;

  return await db.select<T[]>(sql, params);
}
