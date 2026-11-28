import { useMemo, useState } from "react";
import { Activity, Bot, FileText, Users } from "lucide-react";
import DashboardLayout from "../components/layout/DashboardLayout";
import ActivityStatCard from "../components/activity/ActivityStatCard";
import TopPagesTable from "../components/activity/TopPagesTable";
import RecentEdits from "../components/activity/RecentEdits";
import ActivityFilters from "../components/activity/ActivityFilters";
import ActivityTable from "../components/activity/ActivityTable";
import {
  activityStats,
  topEditedPages,
  recentEdits,
} from "../data/activityMockData";

const ALL_VALUE = "all";

const availableWikis = [...new Set(recentEdits.map((edit) => edit.wiki))].sort();

function matchesEditorType(edit, editorType) {
  if (editorType === "human") return edit.isBot === false;
  if (editorType === "bot") return edit.isBot === true;
  return true;
}

const statCards = [
  {
    id: "total-edits",
    title: "Total Edits",
    value: activityStats.totalEdits,
    description: "All recorded Wikipedia edits in the current demo data.",
    icon: Activity,
    accent: "blue",
  },
  {
    id: "human-edits",
    title: "Human Edits",
    value: activityStats.humanEdits,
    description: "Edits made by human editors.",
    icon: Users,
    accent: "emerald",
  },
  {
    id: "bot-edits",
    title: "Bot Edits",
    value: activityStats.botEdits,
    description: "Edits made by automated bot accounts.",
    icon: Bot,
    accent: "violet",
  },
  {
    id: "affected-pages",
    title: "Affected Pages",
    value: activityStats.affectedPages,
    description: "Unique Wikipedia pages changed.",
    icon: FileText,
    accent: "amber",
  },
];

export default function LiveActivity() {
  const [selectedWiki, setSelectedWiki] = useState(ALL_VALUE);
  const [selectedEditorType, setSelectedEditorType] = useState(ALL_VALUE);

  const hasActiveFilters =
    selectedWiki !== ALL_VALUE || selectedEditorType !== ALL_VALUE;

  const filteredEdits = useMemo(
    () =>
      recentEdits
        .filter(
          (edit) => selectedWiki === ALL_VALUE || edit.wiki === selectedWiki
        )
        .filter((edit) => matchesEditorType(edit, selectedEditorType))
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)),
    [selectedWiki, selectedEditorType]
  );

  function resetFilters() {
    setSelectedWiki(ALL_VALUE);
    setSelectedEditorType(ALL_VALUE);
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Live Activity
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-500 sm:text-base">
              Monitor Wikipedia editing activity, track recent changes, and
              identify unusual editing spikes.
            </p>
          </div>

          <div className="flex flex-col items-start gap-1 sm:items-end">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
              </span>
              Live Monitoring
            </span>
            <span className="text-xs text-slate-400">
              Demo mode: displayed values are mock data
            </span>
          </div>
        </header>

        <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((card) => (
            <ActivityStatCard
              key={card.id}
              title={card.title}
              value={card.value}
              description={card.description}
              icon={card.icon}
              accent={card.accent}
            />
          ))}
        </section>

        <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="min-w-0 xl:col-span-2">
            <TopPagesTable pages={topEditedPages} limit={10} />
          </div>

          <div className="min-w-0">
            <RecentEdits edits={recentEdits} limit={8} />
          </div>
        </section>

        <section className="space-y-4">
          <ActivityFilters
            availableWikis={availableWikis}
            selectedWiki={selectedWiki}
            onWikiChange={setSelectedWiki}
            selectedEditorType={selectedEditorType}
            onEditorTypeChange={setSelectedEditorType}
            onReset={resetFilters}
            hasActiveFilters={hasActiveFilters}
          />

          <ActivityTable
            records={filteredEdits}
            totalCount={recentEdits.length}
            hasActiveFilters={hasActiveFilters}
            onReset={resetFilters}
          />
        </section>
      </div>
    </DashboardLayout>
  );
}