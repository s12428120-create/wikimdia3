const EMPTY = "—";
const isNum = (v) => typeof v === "number" && Number.isFinite(v);

export const formatNumber = (v) => (isNum(v) ? v.toLocaleString("en-US") : EMPTY);

export const formatPercent = (v, digits = 2) => (isNum(v) ? `${v.toFixed(digits)}%` : EMPTY);

export const formatDuration = (ms) => {
  if (!isNum(ms)) return EMPTY;
  return ms >= 1000 ? `${(ms / 1000).toFixed(2)} s` : `${Math.round(ms)} ms`;
};

export const formatBytes = (bytes) => {
  if (!isNum(bytes)) return EMPTY;
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i += 1;
  }
  return `${value.toFixed(i === 0 ? 0 : 2)} ${units[i]}`;
};

export const formatCompact = (v) =>
  isNum(v) ? new Intl.NumberFormat("en-US", { notation: "compact" }).format(v) : EMPTY;

export function getEstimationError(exact, approx) {
  if (!isNum(exact) || !isNum(approx)) return { diff: null, percent: null };
  const diff = Math.abs(exact - approx);
  return { diff, percent: exact === 0 ? null : (diff / exact) * 100 };
}