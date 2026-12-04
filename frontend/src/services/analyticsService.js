const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export const IS_DEMO_MODE =
  import.meta.env.VITE_USE_DEMO_ANALYTICS === "true";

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

export function normalizeHllResponse(json) {
  const rawRows = Array.isArray(json)
    ? json
    : json?.data ?? json?.results ?? json?.experiments ?? [];

  if (!Array.isArray(rawRows)) return [];

  return rawRows
    .map((row) => ({
      datasetSize: toNumber(
        pick(row, ["datasetSize", "dataset_size", "records"])
      ),

      exactCount: toNumber(
        pick(row, ["exactCount", "exact_count", "exactUniqueEditors"])
      ),

      approxCount: toNumber(
        pick(row, ["approxCount", "approx_count", "approximateUniqueEditors"])
      ),

      exactTimeMs: toNumber(
        pick(row, ["exactTimeMs", "exact_time_ms", "exactExecutionTime", "exactExecutionTimeMs"])
      ),

      approxTimeMs: toNumber(
        pick(row, ["approxTimeMs", "approx_time_ms", "approxExecutionTime", "approximateExecutionTimeMs"])
      ),

      exactMemoryBytes: toNumber(
        pick(row, ["exactMemoryBytes", "exact_memory_bytes", "exactMemory"])
      ),

      approxMemoryBytes: toNumber(
        pick(row, ["approxMemoryBytes", "approx_memory_bytes", "approxMemory", "approximateMemoryBytes"])
      ),
    }))
    .filter((row) => row.datasetSize !== null)
    .sort((a, b) => a.datasetSize - b.datasetSize);
}

export async function fetchHllAnalytics(signal) {
  if (IS_DEMO_MODE) {
    const { DEMO_HLL_RESULTS } =
      await import("../data/analyticsMockData");

    return normalizeHllResponse(DEMO_HLL_RESULTS);
  }

  const response = await fetch(
    `${API_BASE_URL}/api/analytics/hll`,
    {
      method: "GET",
      headers: { Accept: "application/json" },
      signal,
    }
  );

  if (!response.ok) {
    throw new Error(
      `Failed to load analytics (HTTP ${response.status}).`
    );
  }

  return normalizeHllResponse(await response.json());
}