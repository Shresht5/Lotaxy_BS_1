import { useCallback, useEffect, useState } from "react";
import { Attendance } from "../../global/type/sql";
import { searchTable } from "../../utils/sql/select";
import { usePopup } from "../../store/PopupContext";
import { ScreenHeader } from "../../component/Screen/ScreenHeader";
import {
  AttendanceForm,
  AttendanceInfo,
} from "../../screens/tabs/forms/AttendanceForm";
import { PaginationFooter } from "../../component/PaginationFooter";

const PAGE_SIZE = 20;

export function Attendances({
  onNavigate,
  activeScreen = "HRMS",
  activeSubScreen = "Attendance",
}: {
  onNavigate?: (screenName: string, subScreenName?: string) => void;
  activeScreen?: string;
  activeSubScreen?: string;
}) {
  const { openPopup, closePopup, closeAllPopups } = usePopup();

  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [employeeIdFilter, setEmployeeIdFilter] = useState("");
  const [page, setPage] = useState(1);
  const [maxKnownPage, setMaxKnownPage] = useState(1);

  const loadAttendances = useCallback(async () => {
    setLoading(true);
    try {
      const filters: Partial<Attendance> = {};
      if (statusFilter) filters.status = statusFilter;
      if (dateFilter) filters.attendance_date = dateFilter;
      if (employeeIdFilter.trim() && !Number.isNaN(Number(employeeIdFilter))) {
        filters.employee_id = Number(employeeIdFilter);
      }

      const rows = await searchTable<Attendance>("attendance", {
        query: searchQuery,
        filters: Object.keys(filters).length > 0 ? filters : undefined,
        offset: (page - 1) * PAGE_SIZE,
        limit: PAGE_SIZE, // Strictly <= 20
      });

      setAttendances(rows);

      if (rows.length === PAGE_SIZE) {
        setMaxKnownPage((prev) => Math.max(prev, page + 1));
      } else {
        setMaxKnownPage(page);
      }
    } finally {
      setLoading(false);
    }
  }, [searchQuery, statusFilter, dateFilter, employeeIdFilter, page]);

  useEffect(() => {
    loadAttendances();
  }, [loadAttendances]);

  // Layer 1: Mark Attendance
  const openAddPopup = () => {
    openPopup(
      "Mark Attendance",
      <AttendanceForm
        onSaved={() => {
          closePopup();
          setPage(1);
          setMaxKnownPage(1);
          loadAttendances();
        }}
      />,
    );
  };

  // Layer 2: Edit Attendance (stacks over Info popup)
  const openEditPopup = (record: Attendance) => {
    openPopup(
      `Edit Attendance • Emp #${record.employee_id} (${record.attendance_date})`,
      <AttendanceForm
        initialData={record}
        onSaved={() => {
          closeAllPopups();
          loadAttendances();
        }}
      />,
    );
  };

  // Layer 1: View Attendance Info + Edit / Delete
  const openInfoPopup = async (attendanceId: number) => {
    const rows = await searchTable<Attendance>("attendance", {
      filters: { attendance_id: attendanceId },
      limit: 1,
    });
    const fresh = rows[0];
    if (!fresh) return;

    openPopup(
      `Attendance Info • Emp #${fresh.employee_id} (${fresh.attendance_date})`,
      <AttendanceInfo
        data={fresh}
        onEdit={() => openEditPopup(fresh)}
        onDeleted={() => {
          closePopup();
          loadAttendances();
        }}
      />,
    );
  };

  return (
    <div className="flex h-full flex-col gap-4 p-4 text-[var(--colour-front-1)]">
      {/* Screen Header with + Mark Attendance action */}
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
          + Mark Attendance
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
          placeholder="Search date (YYYY-MM-DD) or status..."
          className="min-w-[200px] flex-1 rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-sm outline-none focus:border-[var(--colour-purple)]"
        />

        <input
          type="number"
          value={employeeIdFilter}
          onChange={(e) => {
            setEmployeeIdFilter(e.target.value);
            setPage(1);
            setMaxKnownPage(1);
          }}
          placeholder="Employee ID"
          className="w-32 rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-sm outline-none focus:border-[var(--colour-purple)]"
        />

        <input
          type="date"
          value={dateFilter}
          onChange={(e) => {
            setDateFilter(e.target.value);
            setPage(1);
            setMaxKnownPage(1);
          }}
          className="rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-sm outline-none focus:border-[var(--colour-purple)]"
        />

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
          <option value="Present">Present</option>
          <option value="Absent">Absent</option>
          <option value="Half-Day">Half-Day</option>
          <option value="Leave">Leave</option>
          <option value="Holiday">Holiday / Week-Off</option>
        </select>
      </div>

      {/* Attendance Table (Strictly <= 20 rows) */}
      <div className="flex-1 overflow-auto rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-1)]">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="sticky top-0 border-b border-[var(--colour-back-2)] bg-[var(--colour-back-1)] text-xs uppercase text-[var(--colour-front-2)]">
            <tr>
              <th className="px-4 py-2.5">Date</th>
              <th className="px-4 py-2.5">Employee ID</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5">Check-In / Out</th>
              <th className="px-4 py-2.5">Late</th>
              <th className="px-4 py-2.5 text-right">Overtime</th>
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
            ) : attendances.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-[var(--colour-front-2)]"
                >
                  No attendance records found.
                </td>
              </tr>
            ) : (
              attendances.map((record) => {
                const isLate = Boolean(record.is_late);
                return (
                  <tr
                    key={record.attendance_id}
                    onClick={() => openInfoPopup(record.attendance_id)}
                    className="cursor-pointer transition hover:bg-[var(--colour-purple)]/10"
                  >
                    <td className="px-4 py-2.5 font-medium">
                      {record.attendance_date}
                    </td>

                    <td className="px-4 py-2.5 font-mono text-xs">
                      EMP-{record.employee_id}
                    </td>

                    <td className="px-4 py-2.5">
                      <span className="rounded-full border border-[var(--colour-back-2)] px-2 py-0.5 text-xs font-medium text-[var(--colour-purple)]">
                        {record.status}
                      </span>
                    </td>

                    <td className="px-4 py-2.5 text-[var(--colour-front-2)]">
                      {record.check_in || "—"} → {record.check_out || "—"}
                    </td>

                    <td className="px-4 py-2.5">
                      {isLate ? (
                        <span className="rounded-full border border-[var(--colour-back-2)] px-2 py-0.5 text-xs font-medium text-amber-400">
                          Late
                        </span>
                      ) : (
                        <span className="text-xs text-[var(--colour-front-2)]">
                          On Time
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-2.5 text-right font-medium">
                      {(record.overtime_hours ?? 0).toFixed(1)} hrs
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Selectable Multi-Page Footer */}
      <PaginationFooter
        page={page}
        pageSize={PAGE_SIZE}
        itemCount={attendances.length}
        maxKnownPage={maxKnownPage}
        loading={loading}
        onPageChange={setPage}
      />
    </div>
  );
}
