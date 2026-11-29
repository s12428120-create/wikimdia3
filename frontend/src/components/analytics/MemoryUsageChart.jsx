import ChartCard from "./ChartCard";
import { formatBytes, formatCompact } from "../../utils/analyticsFormatters";

const EXACT_COLOR = "#3b82f6";
const HLL_COLOR = "#8b5cf6";

function Bar({ value, max, color, label }) {
  const height = value === null ? 0 : Math.max((value / max) * 100, 1.5);
  return (
    <div className="flex h-full w-8 flex-col items-center justify-end sm:w-12" title={`${label}: ${formatBytes(value)}`}>
      <span className="mb-1 whitespace-nowrap text-[10px] font-medium text-slate-600 sm:text-xs">{formatBytes(value)}</span>
      <div className="w-full rounded-t-md transition-all" style={{ height: `${height}%`, backgroundColor: color }} />
    </div>
  );
}

export default function MemoryUsageChart({ rows }) {
  const max = Math.max(...rows.flatMap((r) => [r.exactMemoryBytes ?? 0, r.approxMemoryBytes ?? 0]), 1);

  return (
    <ChartCard
      title="Memory Usage Comparison"
      subtitle="Memory consumed by each method per dataset size."
      legend={[
        { label: "Exact Counting", color: EXACT_COLOR },
        { label: "HyperLogLog++", color: HLL_COLOR },
      ]}
    >
      <div className="overflow-x-auto">
        <div className="flex min-w-[320px] items-end justify-around gap-4 border-b border-l border-slate-200 px-2 pt-6" style={{ height: 280 }}>
          {rows.map((r) => {
            const saved =
              r.exactMemoryBytes && r.approxMemoryBytes !== null
                ? ((1 - r.approxMemoryBytes / r.exactMemoryBytes) * 100).toFixed(1)
                : null;
            return (
              <div key={r.datasetSize} className="flex h-full flex-1 flex-col items-center justify-end">
                <div className="flex h-[calc(100%-2rem)] items-end justify-center gap-1.5 sm:gap-2">
                  <Bar value={r.exactMemoryBytes} max={max} color={EXACT_COLOR} label="Exact" />
                  <Bar value={r.approxMemoryBytes} max={max} color={HLL_COLOR} label="HyperLogLog++" />
                </div>
                <div className="h-8 pt-1.5 text-center">
                  <p className="text-xs font-medium text-slate-500">{formatCompact(r.datasetSize)}</p>
                </div>
                {saved !== null && (
                  <span className="mb-2 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-600">
                    -{saved}%
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <p className="mt-3 text-center text-xs font-medium text-slate-400">Dataset size (records) · Memory in B / KB / MB</p>
    </ChartCard>
  );
}