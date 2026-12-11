import { useEffect, useState } from "react";
import {
  Activity,
  Bot,
  FileText,
  RefreshCw,
  Users,
  XCircle,
} from "lucide-react";

import ActivityStatCard from "../components/activity/ActivityStatCard";
import TopPagesTable from "../components/activity/TopPagesTable";
import RecentEdits from "../components/activity/RecentEdits";
import AlertsList from "../components/activity/AlertsList";
import ActivityFilters from "../components/activity/ActivityFilters";
import ActivityTable from "../components/activity/ActivityTable";

import {
  getLiveActivityData,
  getFilteredEdits,
} from "../services/activityService";

const ALL_VALUE = "all";
const EMPTY_EDITS = [];

function buildStatCards(stats) {
  return [
    {
      id: "total-edits",
      title: "Total Edits",
      value: stats.totalEdits,
      description: "All recorded Wikipedia edits stored in MongoDB.",
      icon: Activity,
      accent: "blue",
    },
    {
      id: "human-edits",
      title: "Human Edits",
      value: stats.humanEdits,
      description: "Edits made by human editors.",
      icon: Users,
      accent: "emerald",
    },
    {
      id: "bot-edits",
      title: "Bot Edits",
      value: stats.botEdits,
      description: "Edits made by automated bot accounts.",
      icon: Bot,
      accent: "violet",
    },
    {
      id: "affected-pages",
      title: "Affected Pages",
      value: stats.affectedPages,
      description: "Unique Wikipedia pages changed.",
      icon: FileText,
      accent: "amber",
    },
  ];
}

export default function LiveActivity() {

  const [liveData, setLiveData] = useState(null);
  const [loadError, setLoadError] = useState(null);

  const [selectedWiki, setSelectedWiki] = useState(ALL_VALUE);
  const [selectedEditorType, setSelectedEditorType] = useState(ALL_VALUE);

  const [filteredEdits, setFilteredEdits] = useState([]);
  const [isFiltering, setIsFiltering] = useState(false);
  const [filterError, setFilterError] = useState(null);

  useEffect(() => {
    let isCurrent = true;
    let timer;

    async function refresh() {
      try {
        const result = await getLiveActivityData();

        if (isCurrent) {
          setLiveData(result);
          setLoadError(null);
        }
      } catch (error) {
        if (isCurrent) {
          setLoadError(error);
        }
      } finally {
        if (isCurrent) {
          timer = setTimeout(refresh, 10000);
        }
      }
    }

    refresh();

    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    let isCurrent = true;
    let timer;

    setIsFiltering(true);
    setFilterError(null);

    async function refreshFiltered() {
      try {
        const result = await getFilteredEdits(
          selectedWiki,
          selectedEditorType
        );

        if (isCurrent) {
          setFilteredEdits(result);
          setFilterError(null);
        }
      } catch (error) {
        if (isCurrent) {
          setFilterError(error);
        }
      } finally {
        if (isCurrent) {
          setIsFiltering(false);
          timer = setTimeout(refreshFiltered, 10000);
        }
      }
    }

    refreshFiltered();

    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };

  }, [selectedWiki, selectedEditorType]);

  const isLoading =
    liveData === null && loadError === null;

  const edits = liveData?.edits ?? EMPTY_EDITS;

  const statCards = liveData
    ? buildStatCards(liveData.stats)
    : [];

  const availableWikis = Object.keys(
    liveData?.wikiLabels ?? {}
  ).sort();

  const hasActiveFilters =
    selectedWiki !== ALL_VALUE ||
    selectedEditorType !== ALL_VALUE;

  function resetFilters() {
    setSelectedWiki(ALL_VALUE);
    setSelectedEditorType(ALL_VALUE);
  }

  return (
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

          <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium ${
            loadError
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}>

            <span className="relative flex h-2.5 w-2.5">

              {!loadError && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              )}

              <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                loadError ? "bg-rose-500" : "bg-emerald-500"
              }`} />

            </span>

            {loadError
              ? "Connection error"
              : isLoading
                ? "Connecting"
                : "Live Monitoring"}

          </span>

          <span className="text-xs text-slate-400">
            {loadError
              ? "Live refresh unavailable; displayed data may be stale."
              : "Live data from Spark and MongoDB (refreshes every 10 seconds)"}
          </span>

        </div>

      </header>

      {isLoading && (
        <div
          role="status"
          className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-16 text-sm text-slate-500 shadow-sm"
        >

          <RefreshCw
            className="h-4 w-4 animate-spin"
            aria-hidden="true"
          />

          Loading activity data...

        </div>
      )}

      {loadError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-6 py-5 text-sm text-rose-700"
        >

          <XCircle
            className="mt-0.5 h-5 w-5 shrink-0"
            aria-hidden="true"
          />

          <div>

            <p className="font-semibold">
              Could not load activity data.
            </p>

            <p className="mt-1 text-rose-600">
              {loadError.message}
            </p>

          </div>

        </div>
      )}

      {liveData && (
        <>

          <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 2xl:grid-cols-4">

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

          <section className="grid grid-cols-1 gap-6 2xl:grid-cols-3">

            <div className="min-w-0 2xl:col-span-2">

              <TopPagesTable
                pages={liveData.topPages}
                limit={10}
              />

            </div>

            <div className="min-w-0">

              <RecentEdits
                edits={edits}
                limit={8}
              />

            </div>

          </section>

          <AlertsList alerts={liveData.alerts} />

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

            {isFiltering ? (

              <div
                role="status"
                className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-8 text-sm text-slate-500 shadow-sm"
              >

                <RefreshCw className="h-4 w-4 animate-spin" />

                Loading filtered edits...

              </div>

            ) : filterError ? (

              <div
                role="alert"
                className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-5 text-sm text-rose-700"
              >

                {filterError.message}

              </div>

            ) : (

              <ActivityTable
                records={filteredEdits}
                totalCount={edits.length}
                hasActiveFilters={hasActiveFilters}
                onReset={resetFilters}
              />

            )}

          </section>

        </>
      )}

    </div>
  );
}