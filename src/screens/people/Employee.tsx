import { useCallback, useEffect, useState } from "react";
import { Employee } from "../../global/type/sql";
import { searchTable } from "../../utils/sql/select";
import { usePopup } from "../../store/PopupContext";
import { ScreenHeader } from "../../component/Screen/ScreenHeader";
import { PaginationFooter } from "../../component/PaginationFooter";
import {
  EmployeeForm,
  EmployeeInfo,
} from "../../screens/tabs/forms/EmployForm";

const PAGE_SIZE = 20;

export function Employees({
  onNavigate,
  activeScreen = "HRMS",
  activeSubScreen = "Employees",
}: {
  onNavigate?: (screenName: string, subScreenName?: string) => void;
  activeScreen?: string;
  activeSubScreen?: string;
}) {
  const { openPopup, closePopup, closeAllPopups } = usePopup();

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [employmentTypeFilter, setEmploymentTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [maxKnownPage, setMaxKnownPage] = useState(1);

  const loadEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const filters: Partial<Employee> = {};
      if (employmentTypeFilter) filters.employment_type = employmentTypeFilter;
      if (statusFilter) filters.status = statusFilter;

      const rows = await searchTable<Employee>("employees", {
        query: searchQuery,
        filters: Object.keys(filters).length > 0 ? filters : undefined,
        offset: (page - 1) * PAGE_SIZE,
        limit: PAGE_SIZE, // Strictly <= 20
      });

      setEmployees(rows);

      if (rows.length === PAGE_SIZE) {
        setMaxKnownPage((prev) => Math.max(prev, page + 1));
      } else {
        setMaxKnownPage(page);
      }
    } finally {
      setLoading(false);
    }
  }, [searchQuery, employmentTypeFilter, statusFilter, page]);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  // Layer 1: Add Employee
  const openAddPopup = () => {
    openPopup(
      "Add Employee",
      <EmployeeForm
        onSaved={() => {
          closePopup();
          setPage(1);
          setMaxKnownPage(1);
          loadEmployees();
        }}
      />,
    );
  };

  // Layer 2: Edit Employee (stacks over Info popup)
  const openEditPopup = (emp: Employee) => {
    openPopup(
      `Edit Employee • ${emp.first_name} ${emp.last_name}`,
      <EmployeeForm
        initialData={emp}
        onSaved={() => {
          closeAllPopups();
          loadEmployees();
        }}
      />,
    );
  };

  // Layer 1: View Employee Info + Edit / Delete
  const openInfoPopup = async (employeeId: number) => {
    const rows = await searchTable<Employee>("employees", {
      filters: { employee_id: employeeId },
      limit: 1,
    });
    const fresh = rows[0];
    if (!fresh) return;

    openPopup(
      `Employee Info • ${fresh.first_name} ${fresh.last_name}`,
      <EmployeeInfo
        data={fresh}
        onEdit={() => openEditPopup(fresh)}
        onDeleted={() => {
          closePopup();
          loadEmployees();
        }}
      />,
    );
  };

  return (
    <div className="flex h-full flex-col gap-4 p-4 text-[var(--colour-front-1)]">
      {/* Screen Header with + Add Employee action */}
      <ScreenHeader
        onNavigate={onNavigate}
        activeScreen={activeScreen}
        activeSubScreen={activeSubScreen}
      >
        <button
          type="button"
          onClick={openAddPopup}
          className="cursor-pointer rounded-md bg-[var(--colour-purple)] px-4 py-1.5 text-sm font-medium text-white transition hover:opacity-90"
        >
          + Add Employee
        </button>
      </ScreenHeader>

      {/* Search & Filters Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setPage(1);
            setMaxKnownPage(1);
          }}
          placeholder="Search name, email, phone, department, or designation..."
          className="min-w-[240px] flex-1 rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-sm outline-none focus:border-[var(--colour-purple)]"
        />

        <select
          value={employmentTypeFilter}
          onChange={(e) => {
            setEmploymentTypeFilter(e.target.value);
            setPage(1);
            setMaxKnownPage(1);
          }}
          className="rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-sm outline-none focus:border-[var(--colour-purple)]"
        >
          <option value="">All Types</option>
          <option value="Full-Time">Full-Time</option>
          <option value="Part-Time">Part-Time</option>
          <option value="Contract">Contract</option>
          <option value="Intern">Intern</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
            setMaxKnownPage(1);
          }}
          className="rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-sm outline-none focus:border-[var(--colour-purple)]"
        >
          <option value="">All Status</option>
          <option value="Active">Active</option>
          <option value="On Leave">On Leave</option>
          <option value="Inactive">Inactive</option>
          <option value="Terminated">Terminated</option>
        </select>
      </div>

      {/* Employees Table (Strictly <= 20 rows) */}
      <div className="flex-1 overflow-auto rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-1)]">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="sticky top-0 border-b border-[var(--colour-back-2)] bg-[var(--colour-back-1)] text-xs uppercase text-[var(--colour-front-2)]">
            <tr>
              <th className="px-4 py-2.5">Employee</th>
              <th className="px-4 py-2.5">Department / Role</th>
              <th className="px-4 py-2.5">Contact</th>
              <th className="px-4 py-2.5">Type & Mode</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5 text-right">Base Salary</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--colour-back-2)]">
            {loading ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-[var(--colour-front-2)]"
                >
                  Loading...
                </td>
              </tr>
            ) : employees.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-[var(--colour-front-2)]"
                >
                  No employees found.
                </td>
              </tr>
            ) : (
              employees.map((emp) => (
                <tr
                  key={emp.employee_id}
                  onClick={() => openInfoPopup(emp.employee_id)}
                  className="cursor-pointer transition hover:bg-[var(--colour-purple)]/10"
                >
                  <td className="px-4 py-2.5">
                    <div className="font-medium">
                      {emp.first_name} {emp.last_name}
                    </div>
                    <div className="font-mono text-xs text-[var(--colour-front-2)]">
                      EMP-{emp.employee_id}
                    </div>
                  </td>

                  <td className="px-4 py-2.5">
                    <div>{emp.department || "—"}</div>
                    <div className="text-xs text-[var(--colour-front-2)]">
                      {emp.designation || "—"}
                    </div>
                  </td>

                  <td className="px-4 py-2.5">
                    <div>{emp.phone_number || "—"}</div>
                    <div className="text-xs text-[var(--colour-front-2)]">
                      {emp.email}
                    </div>
                  </td>

                  <td className="px-4 py-2.5 text-xs">
                    <div>{emp.employment_type}</div>
                    <div className="text-[var(--colour-front-2)]">
                      {emp.work_mode}
                    </div>
                  </td>

                  <td className="px-4 py-2.5">
                    <span className="rounded-full border border-[var(--colour-back-2)] px-2 py-0.5 text-xs font-medium text-[var(--colour-purple)]">
                      {emp.status}
                    </span>
                  </td>

                  <td className="px-4 py-2.5 text-right font-medium">
                    {emp.base_salary != null
                      ? `₹${emp.base_salary.toFixed(2)}`
                      : "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Selectable Multi-Page Footer */}
      <PaginationFooter
        page={page}
        pageSize={PAGE_SIZE}
        itemCount={employees.length}
        maxKnownPage={maxKnownPage}
        loading={loading}
        onPageChange={setPage}
      />
    </div>
  );
}
