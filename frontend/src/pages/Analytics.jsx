import { useCallback, useEffect, useState } from "react";
import { fetchHllAnalytics, IS_DEMO_MODE } from "../services/analyticsService";
import { formatNumber, formatPercent, getEstimationError } from "../utils/analyticsFormatters";
import AnalyticsStatCard from "../components/analytics/AnalyticsStatCard";
import ExecutionTimeChart from "../components/analytics/ExecutionTimeChart";
import MemoryUsageChart from "../components/analytics/MemoryUsageChart";
import ComparisonTable from "../components/analytics/ComparisonTable";
import { EmptyState, ErrorState, LoadingState } from "../components/analytics/AnalyticsStates";
import Icon from "../components/analytics/Icon";

export default function Analytics() {
  const [state, setState] = useState({ status: "loading", rows: [], error: null });

  const load = useCallback(async (signal) => {
    setState((prev) => ({ ...prev, status: "loading", error: null }));
    try {
      const rows = await fetchHllAnalytics(signal);
      setState({ status: rows.length ? "success" : "empty", rows, error: null });
    } catch (err) {
      if (err.name === "AbortError") return;
      setState({ status: "error", rows: [], error: err.message });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const { status, rows, error } = state;
  const latest = rows.length ? rows[rows.length - 1] : null; // largest dataset
  const { diff, percent } = getEstimationError(latest?.exactCount, latest?.approxCount);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Analytics</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Compare exact distinct counting with HyperLogLog++ approximation on Wikimedia editing data.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {IS_DEMO_MODE && (
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-600">Demo data</span>
          )}
          <button
            onClick={() => load()}
            disabled={status === "loading"}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Icon name="refresh" className={`h-4 w-4 ${status === "loading" ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </header>

      {status === "loading" && <LoadingState />}
      {status === "error" && <ErrorState message={error} onRetry={() => load()} />}
      {status === "empty" && <EmptyState onRefresh={() => load()} />}

      {status === "success" && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <AnalyticsStatCard
              title="Exact Unique Editors"
              value={formatNumber(latest.exactCount)}
              description="Spark countDistinct(user)"
              icon="users"
              accent="blue"
            />
            <AnalyticsStatCard
              title="Approximate Unique Editors"
              value={formatNumber(latest.approxCount)}
              description="Spark approx_count_distinct(user, 0.05)"
              icon="activity"
              accent="green"
            />
            <AnalyticsStatCard
              title="Estimation Error"
              value={diff === null ? "—" : `± ${formatNumber(diff)}`}
              description={`${formatPercent(percent)} difference from the exact count`}
              icon="target"
              accent="purple"
            >
              <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-violet-500"
                  style={{ width: `${Math.min(percent ?? 0, 100)}%` }}
                />
              </div>
            </AnalyticsStatCard>
            <AnalyticsStatCard
              title="Dataset Size"
              value={formatNumber(latest.datasetSize)}
              description="Records used in the largest experiment"
              icon="database"
              accent="orange"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <ExecutionTimeChart rows={rows} />
            <MemoryUsageChart rows={rows} />
          </div>

          <ComparisonTable rows={rows} />
        </>
      )}
    </div>
  );
}