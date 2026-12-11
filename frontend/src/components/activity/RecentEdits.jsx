import { useMemo } from "react";
import {
  Bot,
  Clock,
  FilePlus,
  History,
  Inbox,
  Pencil,
  ScrollText,
  Tags,
  User,
} from "lucide-react";

import { wikiLabels } from "../../data/activityMockData";

const DEFAULT_LIMIT = 8;

const editTypeStyles = {
  edit: {
    label: "Edit",
    icon: Pencil,
    className: "bg-blue-50 text-blue-700 ring-blue-200",
  },
  new: {
    label: "New page",
    icon: FilePlus,
    className: "bg-amber-50 text-amber-700 ring-amber-200",
  },
  categorize: {
    label: "Categorize",
    icon: Tags,
    className: "bg-cyan-50 text-cyan-700 ring-cyan-200",
  },
  log: {
    label: "Log",
    icon: ScrollText,
    className: "bg-slate-100 text-slate-700 ring-slate-200",
  },
};

const fallbackEditType = {
  label: "Other",
  icon: Pencil,
  className: "bg-slate-100 text-slate-700 ring-slate-200",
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

  if (timestamp == null) return "Unknown time";

  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) {
    return "Unknown time";
  }

  return timeFormatter.format(date);
}

function formatSize(bytes) {

  if (bytes == null) {
    return "N/A";
  }

  const value = Number(bytes);

  if (!Number.isFinite(value)) {
    return "N/A";
  }

  const sign = value > 0 ? "+" : "";

  return `${sign}${value.toLocaleString("en-US")} B`;
}

function getSizeClass(bytes) {

  if (bytes > 0) return "text-emerald-600";

  if (bytes < 0) return "text-rose-600";

  return "text-slate-500";
}

function RecentEditItem({ edit }) {

  const typeStyle =
    editTypeStyles[edit.editType] ?? {
      ...fallbackEditType,
      label: edit.editType,
    };

  const TypeIcon = typeStyle.icon;

  const actorStyle = edit.isBot
    ? {
        label: "Bot",
        icon: Bot,
        className: "bg-violet-50 text-violet-700 ring-violet-200",
      }
    : {
        label: "Human",
        icon: User,
        className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
      };

  const ActorIcon = actorStyle.icon;

  return (
    <li className="flex items-start gap-4 py-4">

      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${typeStyle.className}`}
      >

        <TypeIcon
          className="h-5 w-5"
          aria-hidden="true"
        />

      </div>

      <div className="min-w-0 flex-1">

        <p
          className="truncate text-sm font-semibold text-slate-900"
          title={edit.pageTitle}
          dir="auto"
        >

          {edit.pageTitle}

        </p>

        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">

          <span className="font-medium text-slate-700">

            {edit.editorName}

          </span>

          <span
            className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-600"
            title={wikiLabels[edit.wiki] ?? edit.wiki}
          >

            {edit.wiki}

          </span>

          <span className="inline-flex items-center gap-1">

            <Clock
              className="h-3.5 w-3.5"
              aria-hidden="true"
            />

            <time dateTime={edit.timestamp}>

              {formatTimestamp(edit.timestamp)}

            </time>

          </span>

        </div>

        <div className="mt-2 flex flex-wrap items-center gap-2">

          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${typeStyle.className}`}
          >

            {typeStyle.label}

          </span>

          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${actorStyle.className}`}
          >

            <ActorIcon
              className="h-3 w-3"
              aria-hidden="true"
            />

            {actorStyle.label}

          </span>

          <span
            className={`text-xs font-medium tabular-nums ${getSizeClass(
              edit.editSize
            )}`}
          >

            {formatSize(edit.editSize)}

          </span>

        </div>

      </div>

    </li>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">

      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">

        <Inbox
          className="h-6 w-6"
          aria-hidden="true"
        />

      </div>

      <p className="text-sm font-medium text-slate-900">
        No recent edits yet
      </p>

      <p className="mt-1 text-sm text-slate-500">
        Edit events will appear here as they are recorded.
      </p>

    </div>
  );
}

export default function RecentEdits({
  edits = [],
  limit = DEFAULT_LIMIT
}) {

  const sortedEdits = useMemo(
    () =>
      [...edits].sort(
        (a, b) =>
          new Date(b.timestamp) - new Date(a.timestamp)
      ),
    [edits]
  );

  const visibleEdits = sortedEdits.slice(0, limit);

  return (
    <section className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

      <header className="flex items-center gap-3 border-b border-slate-200 px-6 py-5">

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">

          <History
            className="h-5 w-5"
            aria-hidden="true"
          />

        </div>

        <div>

          <h2 className="text-base font-semibold text-slate-900">
            Recent Edits
          </h2>

          <p className="text-sm text-slate-500">
            Latest Wikipedia edit events, newest first.
          </p>

        </div>

      </header>

      {visibleEdits.length === 0 ? (

        <EmptyState />

      ) : (

        <>

          <ul className="flex-1 divide-y divide-slate-100 px-6">

            {visibleEdits.map((edit) => (

              <RecentEditItem
                key={edit.id}
                edit={edit}
              />

            ))}

          </ul>

          {sortedEdits.length > visibleEdits.length && (

            <footer className="border-t border-slate-200 bg-slate-50 px-6 py-3 text-xs text-slate-500">

              Showing {visibleEdits.length} of {sortedEdits.length} events.

            </footer>

          )}

        </>

      )}

    </section>
  );
}