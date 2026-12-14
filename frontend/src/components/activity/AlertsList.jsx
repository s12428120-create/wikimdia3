import { useMemo, useState } from "react";
import {
  Bell,
  Clock,
  Inbox,
  Pencil,
  Timer,
  TrendingUp,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import {
  formatCount,
  formatDateTime
} from "../../utils/formatters";

const spikeStyle = {
  label: "Activity Spike",
  icon: TrendingUp,
  badge: "bg-amber-50 text-amber-700 ring-amber-200",
  bar: "bg-amber-400",
};

function AlertCard({ alert }) {

  const severity = spikeStyle;
  const SeverityIcon = severity.icon;

  return (
    <article className="relative flex flex-col gap-3 overflow-hidden rounded-xl border border-slate-200 bg-white p-4 pl-5 shadow-sm transition-shadow duration-200 hover:shadow-md">

      <div
        className={`absolute inset-y-0 left-0 w-1 ${severity.bar}`}
        aria-hidden="true"
      />

      <div className="flex items-start justify-between gap-3">

        <div className="flex min-w-0 items-start gap-3">

          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ring-1 ${severity.badge}`}
          >

            <SeverityIcon
              className="h-4 w-4"
              aria-hidden="true"
            />

          </div>

          <div className="min-w-0">

            <h3
              className="truncate text-sm font-semibold text-slate-900"
              title={`${alert.wiki} editing spike`}
              dir="auto"
            >
              Editing spike
            </h3>

            <span className="mt-1 inline-flex rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-600">

              {alert.wiki}

            </span>

          </div>

        </div>

        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${severity.badge}`}
        >

          {severity.label}

        </span>

      </div>

      <p className="text-sm leading-relaxed text-slate-600">

        {formatCount(alert.totalEdits)} edits in this window,
        compared with a previous average of{" "}
        {alert.averageEdits ?? "N/A"}.
        Alert threshold: {alert.threshold ?? "N/A"}.

      </p>

      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-3 text-xs text-slate-500">

        <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">

          <Pencil
            className="h-3.5 w-3.5"
            aria-hidden="true"
          />

          {formatCount(alert.totalEdits)} edits

        </span>

        <span className="inline-flex items-center gap-1.5">

          <Timer
            className="h-3.5 w-3.5"
            aria-hidden="true"
          />

          {alert.timeWindow ?? "5 minutes"}

        </span>

        <time
          dateTime={alert.windowEnd}
          className="inline-flex items-center gap-1.5 tabular-nums"
        >

          <Clock
            className="h-3.5 w-3.5"
            aria-hidden="true"
          />

          {formatDateTime(alert.windowEnd)}

        </time>

      </div>

    </article>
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
        No spike alerts to show
      </p>

      <p className="mt-1 text-sm text-slate-500">
        Alerts will appear here when a wiki shows unusual editing activity.
      </p>

    </div>
  );
}

export default function AlertsList({ alerts = [] }) {

  const [showAll, setShowAll] = useState(false);

  const sortedAlerts = useMemo(
    () =>
      [...alerts].sort(
        (a, b) =>
          new Date(b.windowEnd) - new Date(a.windowEnd)
      ),
    [alerts]
  );

  const visibleAlerts = showAll
    ? sortedAlerts
    : sortedAlerts.slice(0, 6);

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

      <header className="flex items-center gap-3 border-b border-slate-200 px-6 py-5">

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">

          <Bell
            className="h-5 w-5"
            aria-hidden="true"
          />

        </div>

        <div>

          <h2 className="text-base font-semibold text-slate-900">
            Editing Spike Alerts
          </h2>

          <p className="text-sm text-slate-500">
            Wikis with unusually high editing activity, newest first.
          </p>

        </div>

      </header>

      {sortedAlerts.length === 0 ? (

        <EmptyState />

      ) : (

        <>

          <div
            id="spike-alerts-grid"
            className="grid grid-cols-1 gap-4 p-6 md:grid-cols-2 2xl:grid-cols-3"
          >

            {visibleAlerts.map((alert) => (
              <AlertCard
                key={alert.id}
                alert={alert}
              />
            ))}

          </div>

          {sortedAlerts.length > 6 && (

            <div className="flex flex-col items-center gap-2 pb-6">

              <p className="text-xs text-slate-500">
                Showing {visibleAlerts.length} of {sortedAlerts.length} alerts
              </p>

              <button
                type="button"
                aria-expanded={showAll}
                aria-controls="spike-alerts-grid"
                onClick={() => setShowAll((prev) => !prev)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
              >

                {showAll ? (
                  <>
                    Show Less
                    <ChevronUp className="h-4 w-4" />
                  </>
                ) : (
                  <>
                    View All Alerts ({sortedAlerts.length})
                    <ChevronDown className="h-4 w-4" />
                  </>
                )}

              </button>

            </div>

          )}

        </>

      )}

      <footer className="border-t border-slate-200 bg-slate-50 px-6 py-3 text-xs text-slate-500">

        Alerts detected by Spark. A spike shows increased
        editing activity only and does not confirm vandalism.

      </footer>

    </section>
  );
}