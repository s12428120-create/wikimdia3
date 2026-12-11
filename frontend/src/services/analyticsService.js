
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export const IS_DEMO_MODE = false;

const toNumber = (value) => {
  const n = typeof value === "string" ? Number(value) : value;
  return Number.isFinite(n) ? n : null;
};

const pick = (row, keys) => {
  for (const key of keys) {
    if (row?.[key] !== undefined && row?.[key] !== null) {
      return row[key];
    }
  }

  return null;
};

const memoryToBytes = (row, byteKeys, mbKeys) => {
  const bytes = toNumber(pick(row, byteKeys));

  if (bytes !== null) {
    return bytes;
  }

  const megabytes = toNumber(pick(row, mbKeys));

  return megabytes === null
    ? null
    : megabytes * 1024 * 1024;
};

export function normalizeHllResponse(json) {
  const rawRows = Array.isArray(json)
    ? json
    : json?.data ?? json?.results ?? json?.experiments ?? [];

  if (!Array.isArray(rawRows)) {
    return [];
  }

  return rawRows
    .map((row) => ({
      datasetSize: toNumber(
        pick(row, [
          "datasetSize",
          "dataset_size",
          "records",
          "size"
        ])
      ),

      exactCount: toNumber(
        pick(row, [
          "exactCount",
          "exact_count",
          "exactUniqueEditors"
        ])
      ),

      approxCount: toNumber(
        pick(row, [
          "approxCount",
          "approx_count",
          "approximateCount",
          "approximateUniqueEditors"
        ])
      ),

      exactTimeMs: toNumber(
        pick(row, [
          "exactTimeMs",
          "exact_time_ms",
          "exactExecutionTime",
          "exactExecutionTimeMs",
          "exactTime"
        ])
      ),

      approxTimeMs: toNumber(
        pick(row, [
          "approxTimeMs",
          "approx_time_ms",
          "approxExecutionTime",
          "approximateExecutionTimeMs",
          "approximateTime"
        ])
      ),

      exactMemoryBytes: memoryToBytes(
        row,
        ["exactMemoryBytes", "exact_memory_bytes"],
        ["exactMemoryDelta"]
      ),

      approxMemoryBytes: memoryToBytes(
        row,
        ["approxMemoryBytes", "approx_memory_bytes"],
        ["approximateMemoryDelta"]
      ),

      error: toNumber(
        pick(row, ["error", "estimationError"])
      ),

      errorPercentage: toNumber(
        pick(row, [
          "errorPercentage",
          "estimationErrorPercentage"
        ])
      )
    }))
    .filter((row) => row.datasetSize !== null)
    .sort((a, b) => a.datasetSize - b.datasetSize);
}

export async function fetchHllAnalytics(signal) {
  const response = await fetch(
    `${API_BASE_URL}/api/analytics/hll`,
    {
      method: "GET",
      headers: {
        Accept: "application/json"
      },
      signal
    }
  );

  if (!response.ok) {
    throw new Error(
      `Failed to load analytics (HTTP ${response.status}).`
    );
  }

  const json = await response.json();

  return normalizeHllResponse(json);
}
