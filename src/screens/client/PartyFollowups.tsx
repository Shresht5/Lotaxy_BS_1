import { useCallback, useEffect, useState } from "react";
import { PartyFollowup } from "../../global/type/sql";
import { searchTable } from "../../utils/sql/select";
import { usePopup } from "../../store/PopupContext";
import { ScreenHeader } from "../../component/Screen/ScreenHeader";
import { PaginationFooter } from "../../component/PaginationFooter";
import {
  PartyFollowupForm,
  PartyFollowupInfo,
} from "../../screens/tabs/forms/PartyFUForm";

const PAGE_SIZE = 20;

export function PartyFollowups({
  onNavigate,
  activeScreen = "Client",
  activeSubScreen = "Pipeline",
}: {
  onNavigate?: (screenName: string, subScreenName?: string) => void;
  activeScreen?: string;
  activeSubScreen?: string;
}) {
  const { openPopup, closePopup, closeAllPopups } = usePopup();

  const [followups, setFollowups] = useState<PartyFollowup[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activityFilter, setActivityFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [maxKnownPage, setMaxKnownPage] = useState(1);

  const loadFollowups = useCallback(async () => {
    setLoading(true);
    try {
      const filters: Partial<PartyFollowup> = {};
      if (activityFilter) filters.activity_type = activityFilter;
      if (statusFilter) filters.status = statusFilter;

      const rows = await searchTable<PartyFollowup>("partiesfu", {
        query: searchQuery,
        filters: Object.keys(filters).length > 0 ? filters : undefined,
        offset: (page - 1) * PAGE_SIZE,
        limit: PAGE_SIZE, // Strictly <= 20
      });

      setFollowups(rows);

      if (rows.length === PAGE_SIZE) {
        setMaxKnownPage((prev) => Math.max(prev, page + 1));
      } else {
        setMaxKnownPage(page);
      }
    } finally {
      setLoading(false);
    }
  }, [searchQuery, activityFilter, statusFilter, page]);

  useEffect(() => {
    loadFollowups();
  }, [loadFollowups]);

  // Layer 1: Schedule Follow-up
  const openAddPopup = () => {
    openPopup(
      "Schedule Follow-up",
      <PartyFollowupForm
        onSaved={() => {
          closePopup();
          setPage(1);
          setMaxKnownPage(1);
          loadFollowups();
        }}
      />,
    );
  };

  // Layer 2: Edit Follow-up (stacks over Info popup)
  const openEditPopup = (item: PartyFollowup) => {
    openPopup(
      `Edit Follow-up • ${item.party_name}`,
      <PartyFollowupForm
        initialData={item}
        onSaved={() => {
          closeAllPopups();
          loadFollowups();
        }}
      />,
    );
  };

  // Layer 1: View Follow-up Info + Edit / Delete
  const openInfoPopup = async (followupId: number) => {
    const rows = await searchTable<PartyFollowup>("partiesfu", {
      filters: { followup_id: followupId },
      limit: 1,
    });
    const fresh = rows[0];
    if (!fresh) return;

    openPopup(
      `Follow-up Info • ${fresh.party_name}`,
      <PartyFollowupInfo
        data={fresh}
        onEdit={() => openEditPopup(fresh)}
        onDeleted={() => {
          closePopup();
          loadFollowups();
        }}
      />,
    );
  };

  return (
    <div className="flex h-full flex-col gap-4 p-4 text-[var(--colour-front-1)]">
      {/* Screen Header with + Schedule Follow-up action */}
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
          + Schedule Follow-up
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
          placeholder="Search party name, subject, activity type, or status..."
          className="min-w-[240px] flex-1 rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-sm outline-none focus:border-[var(--colour-purple)]"
        />

        <select
          value={activityFilter}
          onChange={(e) => {
            setActivityFilter(e.target.value);
            setPage(1);
            setMaxKnownPage(1);
          }}
          className="rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-1.5 text-sm outline-none focus:border-[var(--colour-purple)]"
        >
          <option value="">All Activities</option>
          <option value="Call">Call</option>
          <option value="Meeting">Meeting</option>
          <option value="Email">Email / WhatsApp</option>
          <option value="Reminder">Reminder</option>
          <option value="Site Visit">Site Visit</option>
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
          <option value="Scheduled">Scheduled</option>
          <option value="Completed">Completed</option>
          <option value="Rescheduled">Rescheduled</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {/* Follow-ups Table (Strictly <= 20 rows) */}
      <div className="flex-1 overflow-auto rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-1)]">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="sticky top-0 border-b border-[var(--colour-back-2)] bg-[var(--colour-back-1)] text-xs uppercase text-[var(--colour-front-2)]">
            <tr>
              <th className="px-4 py-2.5">Party / Lead</th>
              <th className="px-4 py-2.5">Activity</th>
              <th className="px-4 py-2.5">Subject</th>
              <th className="px-4 py-2.5">Scheduled At</th>
              <th className="px-4 py-2.5">Location / Link</th>
              <th className="px-4 py-2.5">Status</th>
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
            ) : followups.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-[var(--colour-front-2)]"
                >
                  No follow-ups or reminders found.
                </td>
              </tr>
            ) : (
              followups.map((item) => (
                <tr
                  key={item.followup_id}
                  onClick={() => openInfoPopup(item.followup_id)}
                  className="cursor-pointer transition hover:bg-[var(--colour-purple)]/10"
                >
                  <td className="px-4 py-2.5">
                    <div className="font-medium">{item.party_name}</div>
                    {item.party_id != null && (
                      <div className="font-mono text-xs text-[var(--colour-front-2)]">
                        Party #{item.party_id}
                      </div>
                    )}
                  </td>

                  <td className="px-4 py-2.5 text-xs">{item.activity_type}</td>

                  <td className="px-4 py-2.5 font-medium">{item.subject}</td>

                  <td className="px-4 py-2.5 font-mono text-xs text-[var(--colour-front-2)]">
                    {item.scheduled_at
                      ? item.scheduled_at.replace("T", " ").slice(0, 16)
                      : "—"}
                  </td>

                  <td className="px-4 py-2.5 text-xs text-[var(--colour-front-2)]">
                    {item.location_or_link || "—"}
                  </td>

                  <td className="px-4 py-2.5">
                    <span className="rounded-full border border-[var(--colour-back-2)] px-2 py-0.5 text-xs font-medium text-[var(--colour-purple)]">
                      {item.status}
                    </span>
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
        itemCount={followups.length}
        maxKnownPage={maxKnownPage}
        loading={loading}
        onPageChange={setPage}
      />
    </div>
  );
}
