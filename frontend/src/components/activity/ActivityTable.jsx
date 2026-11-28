import { Bot, ClipboardList, Inbox, RotateCcw, User } from "lucide-react";
import { wikiLabels } from "../../data/activityMockData";

const editTypeLabels = {
  edit: "Edit",
  new: "New page",
  categorize: "Categorize",
  log: "Log",
};

const timeFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
  timeZoneName: "short",
});

function formatTimestamp(timestamp) {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "Unknown time";
  return timeFormatter.format(date);
}

function EditorTypeBadge({ isBot }) {
  const Icon = isBot ? Bot : User;
  const colorClass = isBot
    ? "bg-violet-50 text-violet-700 ring-violet-200"
    : "bg-emerald-50 text-emerald-700 ring-emerald-200";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${colorClass}`}
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      {isBot ? "Bot" : "Human"}
    </span>
  );
}

function EmptyState({ isFiltered, onReset }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
        <Inbox className="h-6 w-6" aria-hidden="true" />
      </div>

      <p className="text-sm font-medium text-slate-900">
        {isFiltered
          ? "No records match the selected filters"
          : "No activity records yet"}
      </p>
      <p className="mt-1 text-sm text-slate-500">
        {isFiltered
          ? "Try a different Wiki or Editor Type, or reset the filters."
          : "Edit records will appear here once activity is recorded."}
      </p>

      {isFiltered && (
        <button
          type="button"
          onClick={onReset}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset filters
        </button>
      )}
    </div>
  );
}

export default function ActivityTable({
  records = [],
  totalCount = 0,
  hasActiveFilters = false,
  onReset,
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <header className="flex flex-col gap-3 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <ClipboardList className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Activity Records
            </h2>
            <p className="text-sm text-slate-500">
              Detailed editing events, newest first.
            </p>
          </div>
        </div>

        <p className="text-sm text-slate-500">
          Showing{" "}
          <span className="font-semibold text-slate-900">{records.length}</span>{" "}
          of {totalCount} records
        </p>
      </header>

      {records.length === 0 ? (
        <EmptyState isFiltered={hasActiveFilters} onReset={onReset} />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[48rem] text-left text-sm">
            <caption className="sr-only">Detailed Wikipedia edit records</caption>

            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-6 py-3">
                  Page Title
                </th>
                <th scope="col" className="whitespace-nowrap px-6 py-3">
                  Editor
                </th>
                <th scope="col" className="whitespace-nowrap px-6 py-3">
                  Wiki
                </th>
                <th scope="col" className="whitespace-nowrap px-6 py-3">
                  Edit Type
                </th>
                <th scope="col" className="whitespace-nowrap px-6 py-3">
                  Editor Type
                </th>
                <th scope="col" className="whitespace-nowrap px-6 py-3">
                  Timestamp
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {records.map((edit) => (
                <tr
                  key={edit.id}
                  className="transition-colors hover:bg-slate-50"
                >
                  <td className="px-6 py-4">
                    <span
                      className="block max-w-[14rem] truncate font-medium text-slate-900"
                      title={edit.pageTitle}
                      dir="auto"
                    >
                      {edit.pageTitle}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className="block max-w-[10rem] truncate text-slate-700"
                      title={edit.editorName}
                    >
                      {edit.editorName}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-6 py-4">
                    <span
                      className="inline-flex rounded-md bg-slate-100 px-2 py-1 font-mono text-xs text-slate-700"
                      title={wikiLabels[edit.wiki] ?? edit.wiki}
                    >
                      {edit.wiki}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-6 py-4 text-slate-700">
                    {editTypeLabels[edit.editType] ?? edit.editType}
                  </td>

                  <td className="whitespace-nowrap px-6 py-4">
                    <EditorTypeBadge isBot={edit.isBot} />
                  </td>

                  <td className="whitespace-nowrap px-6 py-4">
                    <time
                      dateTime={edit.timestamp}
                      className="tabular-nums text-slate-600"
                    >
                      {formatTimestamp(edit.timestamp)}
                    </time>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}