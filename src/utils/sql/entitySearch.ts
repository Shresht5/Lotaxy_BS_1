import { SelectOption } from "../../global/type";
import { Billing, Employee, Job, Party, Product } from "../../global/type/sql";
import { searchTable } from "./select";

type SearchableEntity =
  | "parties"
  | "employees"
  | "products"
  | "billings"
  | "jobs";

const ENTITY_CONFIG: Record<
  SearchableEntity,
  {
    pk: string;
    format: (row: any) => SelectOption;
  }
> = {
  parties: {
    pk: "party_id",
    format: (p: Party) => ({
      value: p.party_id,
      label: `#${p.party_id} • ${p.name}${p.company_name ? ` (${p.company_name})` : ""}`,
    }),
  },
  employees: {
    pk: "employee_id",
    format: (e: Employee) => ({
      value: e.employee_id,
      label: `#${e.employee_id} • ${e.first_name} ${e.last_name}${e.designation ? ` (${e.designation})` : ""}`,
    }),
  },
  products: {
    pk: "product_id",
    format: (pr: Product) => ({
      value: pr.product_id,
      label: `#${pr.product_id} • ${pr.product_name} [${pr.sku}]`,
    }),
  },
  billings: {
    pk: "document_id",
    format: (b: Billing) => ({
      value: b.document_id,
      label: `#${b.document_id} • ${b.document_number}${b.party_name ? ` (${b.party_name})` : ""}`,
    }),
  },
  jobs: {
    pk: "job_id",
    format: (j: Job) => ({
      value: j.job_id,
      label: `#${j.job_id} • ${j.job_number} — ${j.job_title}`,
    }),
  },
};

// 1. Live search by numeric ID OR text (name, SKU, doc number, etc.) — for DynamicForm
export async function searchEntityOptions(
  entity: SearchableEntity,
  query: string,
): Promise<SelectOption[]> {
  const cfg = ENTITY_CONFIG[entity];
  const trimmed = query.trim();
  const isNumericId = /^\d+$/.test(trimmed);

  const rows = await searchTable<any>(entity, {
    query: isNumericId ? undefined : trimmed,
    filters: isNumericId ? { [cfg.pk]: Number(trimmed) } : undefined,
    limit: 20,
  });

  return rows.map(cfg.format);
}

// 2. Resolve a single ID into a SelectOption — for initial edit values & DynamicInfo
export async function resolveEntityOption(
  entity: SearchableEntity,
  id?: number | null,
): Promise<SelectOption[]> {
  if (!id) return [];
  const cfg = ENTITY_CONFIG[entity];
  const rows = await searchTable<any>(entity, {
    filters: { [cfg.pk]: id },
    limit: 1,
  });
  return rows[0] ? [cfg.format(rows[0])] : [];
}
