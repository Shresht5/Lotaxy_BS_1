import { useCallback, useEffect, useState } from "react";
import { Job } from "../../global/type/sql";
import { searchTable } from "../../utils/sql/select";
import { usePopup } from "../../store/PopupContext";
import { ScreenHeader } from "../../component/Screen/ScreenHeader";
import { PaginationFooter } from "../../component/PaginationFooter";
import { JobForm, JobInfo } from "../../screens/tabs/forms/JobForm";

const PAGE_SIZE = 20;

export function Jobs({
  onNavigate,
  activeScreen = "Operations",
  activeSubScreen = "Jobs",
}: {
  onNavigate?: (screenName: string, subScreenName?: string) => void;
  activeScreen?: string;
  activeSubScreen?: string;
}) {
  const { openPopup, closePopup, closeAllPopups } = usePopup();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [jobTypeFilter, setJobTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [maxKnownPage, setMaxKnownPage] = useState(1);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    try {
      const filters: Partial<Job> = {};
      if (jobTypeFilter) filters.job_type = jobTypeFilter;
      if (statusFilter) filters.status = statusFilter;

      const rows = await searchTable<Job>("jobs", {
        query: searchQuery,
        filters: Object.keys(filters).length > 0 ? filters : undefined,
        offset: (page - 1) * PAGE_SIZE,
        limit: PAGE_SIZE, // Strictly <= 20
      });

      setJobs(rows);

      if (rows.length === PAGE_SIZE) {
        setMaxKnownPage((prev) => Math.max(prev, page + 1));
      } else {
        setMaxKnownPage(page);
      }
    } finally {
      setLoading(false);
    }
  }, [searchQuery, jobTypeFilter, statusFilter, page]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  // Layer 1: Create Job
  const openAddPopup = () => {
    openPopup(
      "Create Job",
      <JobForm
        onSaved={() => {
          closePopup();
          setPage(1);
          setMaxKnownPage(1);
          loadJobs();
        }}
      />,
    );
  };

  // Layer 2: Edit Job (stacks over Info popup)
  const openEditPopup = (job: Job) => {
    openPopup(
      `Edit Job • ${job.job_number}`,
      <JobForm
        initialData={job}
        onSaved={() => {
          closeAllPopups();
          loadJobs();
        }}
      />,
    );
  };

  // Layer 1: View Job Info + Edit / Delete
  const openInfoPopup = async (jobId: number) => {
    const rows = await searchTable<Job>("jobs", {
      filters: { job_id: jobId },
      limit: 1,
    });
    const fresh = rows[0];
    if (!fresh) return;

    openPopup(
      `Job Info • ${fresh.job_number}`,
      <JobInfo
        data={fresh}
        onEdit={() => openEditPopup(fresh)}
        onDeleted={() => {
          closePopup();
          loadJobs();
        }}
      />,
    );
  };

  return (
    <div className="flex h-full flex-col gap-4 p-4 text-[var(--colour-front-1)]">
      {/* Screen Header with + Create Job action */}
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
          + Create Job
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
          placeholder="Search job number, title, type, or status..."
          className="min-w-[240px] flex-1 rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-sm outline-none focus:border-[var(--colour-purple)]"
        />

        <select
          value={jobTypeFilter}
          onChange={(e) => {
            setJobTypeFilter(e.target.value);
            setPage(1);
            setMaxKnownPage(1);
          }}
          className="rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-sm outline-none focus:border-[var(--colour-purple)]"
        >
          <option value="">All Job Types</option>
          <option value="Project">Project</option>
          <option value="Production">Production Run</option>
          <option value="Service">Service / Maintenance</option>
          <option value="Internal">Internal Task</option>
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
          <option value="Not_Started">Not Started</option>
          <option value="In_Progress">In Progress</option>
          <option value="On_Hold">On Hold</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {/* Jobs Table (Strictly <= 20 rows) */}
      <div className="flex-1 overflow-auto rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-1)]">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="sticky top-0 border-b border-[var(--colour-back-2)] bg-[var(--colour-back-1)] text-xs uppercase text-[var(--colour-front-2)]">
            <tr>
              <th className="px-4 py-2.5">Job No & Title</th>
              <th className="px-4 py-2.5">Type</th>
              <th className="px-4 py-2.5">Timeline</th>
              <th className="px-4 py-2.5">Progress</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5 text-right">Est / Actual Cost</th>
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
            ) : jobs.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-[var(--colour-front-2)]"
                >
                  No jobs found.
                </td>
              </tr>
            ) : (
              jobs.map((job) => (
                <tr
                  key={job.job_id}
                  onClick={() => openInfoPopup(job.job_id)}
                  className="cursor-pointer transition hover:bg-[var(--colour-purple)]/10"
                >
                  <td className="px-4 py-2.5">
                    <div className="font-medium">{job.job_title}</div>
                    <div className="font-mono text-xs text-[var(--colour-front-2)]">
                      {job.job_number}
                    </div>
                  </td>

                  <td className="px-4 py-2.5 text-xs">{job.job_type}</td>

                  <td className="px-4 py-2.5 text-xs">
                    <div>Start: {job.start_date}</div>
                    <div className="text-[var(--colour-front-2)]">
                      Target: {job.target_end_date}
                    </div>
                  </td>

                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[var(--colour-back-2)]">
                        <div
                          className="h-full bg-[var(--colour-purple)]"
                          style={{
                            width: `${Math.min(100, Math.max(0, job.done_percent ?? 0))}%`,
                          }}
                        />
                      </div>
                      <span className="text-xs text-[var(--colour-front-2)]">
                        {job.done_percent ?? 0}%
                      </span>
                    </div>
                  </td>

                  <td className="px-4 py-2.5">
                    <span className="rounded-full border border-[var(--colour-back-2)] px-2 py-0.5 text-xs font-medium text-[var(--colour-purple)]">
                      {job.status.replace("_", " ")}
                    </span>
                  </td>

                  <td className="px-4 py-2.5 text-right text-xs">
                    <div className="font-medium">
                      ₹{(job.actual_cost ?? 0).toFixed(2)}
                    </div>
                    <div className="text-[var(--colour-front-2)]">
                      Est: ₹{(job.estimated_cost ?? 0).toFixed(2)}
                    </div>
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
        itemCount={jobs.length}
        maxKnownPage={maxKnownPage}
        loading={loading}
        onPageChange={setPage}
      />
    </div>
  );
}
