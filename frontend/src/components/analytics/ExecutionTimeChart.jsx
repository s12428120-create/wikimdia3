import { useState } from "react";
import ChartCard from "./ChartCard";
import { formatCompact, formatDuration, formatNumber } from "../../utils/analyticsFormatters";

const EXACT_COLOR = "#3b82f6"; // blue-500
const HLL_COLOR = "#8b5cf6"; // violet-500
const W = 640, H = 300, PAD = { l: 64, r: 24, t: 20, b: 52 };

export default function ExecutionTimeChart({ rows }) {
  const [hovered, setHovered] = useState(null);

  const values = rows.flatMap((r) => [r.exactTimeMs, r.approxTimeMs]).filter((v) => v !== null);
  const maxValue = Math.max(...values, 1);
  const innerW = W - PAD.l - PAD.r;
  const innerH = H - PAD.t - PAD.b;

  const x = (i) => PAD.l + (rows.length === 1 ? innerW / 2 : (i / (rows.length - 1)) * innerW);
  const y = (v) => PAD.t + innerH - (v / maxValue) * innerH;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * maxValue);

  const buildPath = (key) =>
    rows
      .map((r, i) => (r[key] === null ? null : `${x(i)},${y(r[key])}`))
      .filter(Boolean)
      .map((pt, i) => `${i === 0 ? "M" : "L"}${pt}`)
      .join(" ");

  const hoveredRow = hovered !== null ? rows[hovered] : null;

  return (
    <ChartCard
      title="Execution Time Comparison"
      subtitle="Exact counting vs HyperLogLog++ across dataset sizes."
      legend={[
        { label: "Exact Counting", color: EXACT_COLOR },
        { label: "HyperLogLog++", color: HLL_COLOR },
      ]}
    >
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Execution time comparison chart">
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} stroke="#e2e8f0" strokeDasharray="4 4" />
              <text x={PAD.l - 8} y={y(t) + 4} textAnchor="end" className="fill-slate-400" fontSize="11">
                {formatDuration(t)}
              </text>
            </g>
          ))}

          <path d={buildPath("exactTimeMs")} fill="none" stroke={EXACT_COLOR} strokeWidth="2.5" strokeLinejoin="round" />
          <path d={buildPath("approxTimeMs")} fill="none" stroke={HLL_COLOR} strokeWidth="2.5" strokeDasharray="7 5" strokeLinejoin="round" />

          {rows.map((r, i) => (
            <g key={r.datasetSize}>
              {r.exactTimeMs !== null && <circle cx={x(i)} cy={y(r.exactTimeMs)} r="4.5" fill="#fff" stroke={EXACT_COLOR} strokeWidth="2.5" />}
              {r.approxTimeMs !== null && <rect x={x(i) - 4.5} y={y(r.approxTimeMs) - 4.5} width="9" height="9" rx="2" fill="#fff" stroke={HLL_COLOR} strokeWidth="2.5" />}
              <text x={x(i)} y={H - 28} textAnchor="middle" className="fill-slate-500" fontSize="11">
                {formatCompact(r.datasetSize)}
              </text>
              <rect
                x={x(i) - innerW / Math.max(rows.length, 1) / 2}
                y={PAD.t}
                width={innerW / Math.max(rows.length, 1)}
                height={innerH}
                fill="transparent"
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                onTouchStart={() => setHovered(i)}
              />
            </g>
          ))}

          <text x={W / 2} y={H - 6} textAnchor="middle" className="fill-slate-500" fontSize="12" fontWeight="500">
            Dataset size (records)
          </text>
          <text transform={`translate(14 ${H / 2}) rotate(-90)`} textAnchor="middle" className="fill-slate-500" fontSize="12" fontWeight="500">
            Execution time
          </text>
        </svg>

        {hoveredRow && (
          <div
            className="pointer-events-none absolute top-2 z-10 w-48 -translate-x-1/2 rounded-lg border border-slate-200 bg-white p-3 text-xs shadow-lg"
            style={{ left: `${Math.min(Math.max((x(hovered) / W) * 100, 18), 82)}%` }}
          >
            <p className="mb-1.5 font-semibold text-slate-900">{formatNumber(hoveredRow.datasetSize)} records</p>
            <p className="flex justify-between text-slate-600">
              <span className="text-blue-600">Exact</span>
              <span className="font-medium">{formatDuration(hoveredRow.exactTimeMs)}</span>
            </p>
            <p className="flex justify-between text-slate-600">
              <span className="text-violet-600">HyperLogLog++</span>
              <span className="font-medium">{formatDuration(hoveredRow.approxTimeMs)}</span>
            </p>
          </div>
        )}
      </div>
    </ChartCard>
  );
}