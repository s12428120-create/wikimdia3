import {
  formatBytes,
  formatDuration,
  formatNumber,
  formatPercent,
  getEstimationError,
} from "../../utils/analyticsFormatters";

const HEADERS = [
  "Dataset Size",
  "Exact Unique Editors",
  "Approx. Unique Editors",
  "Estimation Error",
  "Exact Time",
  "Approx. Time",
  "Exact Memory",
  "Approx. Memory",
];

export default function ComparisonTable({ rows }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="p-5">
        <h2 className="text-base font-semibold text-slate-900">Dataset Comparison</h2>
        <p className="text-sm text-slate-500">Exact vs approximate results for every dataset size.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[960px] text-sm">
          <thead>
            <tr className="border-y border-slate-200 bg-slate-50">
              {HEADERS.map((h, i) => (
                <th
                  key={h}
                  className={`px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 ${i === 0 ? "text-left" : "text-right"}`}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r) => {
              const { diff, percent } = getEstimationError(r.exactCount, r.approxCount);
              const good = percent !== null && percent <= 5;
              return (
                <tr key={r.datasetSize} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4 font-semibold text-slate-900">{formatNumber(r.datasetSize)}</td>
                  <td className="px-5 py-4 text-right text-slate-700">{formatNumber(r.exactCount)}</td>
                  <td className="px-5 py-4 text-right text-slate-700">{formatNumber(r.approxCount)}</td>
                  <td className="px-5 py-4 text-right">
                    <span className="mr-2 text-slate-700">{formatNumber(diff)}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        percent === null ? "bg-slate-100 text-slate-500" : good ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
                      }`}
                    >
                      {formatPercent(percent)}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right text-blue-600">{formatDuration(r.exactTimeMs)}</td>
                  <td className="px-5 py-4 text-right text-violet-600">{formatDuration(r.approxTimeMs)}</td>
                  <td className="px-5 py-4 text-right text-blue-600">{formatBytes(r.exactMemoryBytes)}</td>
                  <td className="px-5 py-4 text-right text-violet-600">{formatBytes(r.approxMemoryBytes)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}