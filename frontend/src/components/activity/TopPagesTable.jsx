import { useMemo } from "react";
import { Bot, Inbox, Trophy, User } from "lucide-react";
import { wikiLabels } from "../../data/activityMockData";

const numberFormatter = new Intl.NumberFormat("en-US");

const topRankStyles = {
  1: "bg-amber-100 text-amber-700 ring-amber-300",
  2: "bg-slate-200 text-slate-700 ring-slate-300",
  3: "bg-orange-100 text-orange-700 ring-orange-300",
};

function formatNumber(value) {
  return numberFormatter.format(value ?? 0);
}

function getPercent(part, total) {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}

function RankBadge({ rank }) {
  const isTopThree = rank <= 3;
  const styles = isTopThree
    ? topRankStyles[rank]
    : "bg-white text-slate-500 ring-slate-200";

  return (
    <span
      className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ring-1 ${styles}`}
    >
      {rank}
    </span>
  );
}

function EditorCount({ value, total, variant }) {
  const isBot = variant === "bot";
  const Icon = isBot ? Bot : User;
  const colorClass = isBot ? "text-violet-700" : "text-emerald-700";

  return (
    <div className="flex flex-col items-end gap-0.5">
      <span
        className={`inline-flex items-center gap-1.5 font-medium tabular-nums ${colorClass}`}
      >
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        {formatNumber(value)}
      </span>
      <span className="text-xs text-slate-400">
        {getPercent(value, total)}%
      </span>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
        <Inbox className="h-6 w-6" aria-hidden="true" />
      </div>
      <p className="text-sm font-medium text-slate-900">
        No edited pages to show yet
      </p>
      <p className="mt-1 text-sm text-slate-500">
        Edited pages will appear here once activity is recorded.
      </p>
    </div>
  );
}

export default function TopPagesTable({ pages = [], limit = 10 }) {
  const rankedPages = useMemo(
    () =>
      [...pages]
        .sort((a, b) => b.totalEdits - a.totalEdits)
        .slice(0, limit),
    [pages, limit]
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <header className="flex items-center gap-3 border-b border-slate-200 px-6 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
          <Trophy className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Top 10 Edited Pages
          </h2>
          <p className="text-sm text-slate-500">
            Pages with the most edits, ranked by total activity.
          </p>
        </div>
      </header>

      {rankedPages.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[46rem] text-left text-sm">
            <caption className="sr-only">Top 10 edited Wikipedia pages</caption>
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="whitespace-nowrap px-6 py-3 text-left">
                  Rank
                </th>
                <th scope="col" className="px-6 py-3 text-left">
                  Page Title
                </th>
                <th scope="col" className="whitespace-nowrap px-6 py-3 text-left">
                  Wiki
                </th>
                <th scope="col" className="whitespace-nowrap px-6 py-3 text-right">
                  Total Edits
                </th>
                <th scope="col" className="whitespace-nowrap px-6 py-3 text-right">
                  Human Edits
                </th>
                <th scope="col" className="whitespace-nowrap px-6 py-3 text-right">
                  Bot Edits
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {rankedPages.map((page, index) => {
                const rank = index + 1;

                return (
                  <tr
                    key={page.id}
                    className="transition-colors hover:bg-slate-50"
                  >
                    <td className="whitespace-nowrap px-6 py-4">
                      <RankBadge rank={rank} />
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className="block max-w-[14rem] truncate font-medium text-slate-900 sm:max-w-xs"
                        title={page.pageTitle}
                        dir="auto"
                      >
                        {page.pageTitle}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className="inline-flex rounded-md bg-slate-100 px-2 py-1 font-mono text-xs text-slate-700"
                        title={wikiLabels[page.wiki] ?? page.wiki}
                      >
                        {page.wiki}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-right font-semibold tabular-nums text-slate-900">
                      {formatNumber(page.totalEdits)}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-right">
                      <EditorCount
                        value={page.humanEdits}
                        total={page.totalEdits}
                        variant="human"
                      />
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-right">
                      <EditorCount
                        value={page.botEdits}
                        total={page.totalEdits}
                        variant="bot"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}